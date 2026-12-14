"""Waste logging. Display/tracking only: inventory quantities are never changed.

wasterecords requires a batch_id, so each entry is linked to the product's
current batch (earliest-expiring batch with stock left, else the newest batch).
quantity_wasted is stored in the product's own unit; if the user typed ounces it
is converted and the original entry is kept in notes ("Entered as 8 oz").
waste_cost = quantity (product unit) x that batch's unit_cost.
"""
from datetime import date, datetime, time, timedelta
from decimal import ROUND_HALF_UP, Decimal

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import DBAPIError
from sqlalchemy.orm import Session

from models.inventory_batch import InventoryBatch
from models.product import Product
from models.user import User
from models.waste_record import WasteRecord
from schemas.waste import (
    WasteLogCreate,
    WasteLogResult,
    WastePage,
    WasteProductOption,
    WasteRecordOut,
    WasteReporter,
)

CENT = Decimal("0.01")

# How many (fluid) ounces are in one of the product's units.
WEIGHT_OUNCES = {"oz": 1, "ounce": 1, "ounces": 1, "lb": 16, "lbs": 16, "pound": 16,
                 "pounds": 16, "kg": 35.274, "g": 0.035274}
VOLUME_OUNCES = {"fl oz": 1, "floz": 1, "cup": 8, "cups": 8, "pint": 16, "pints": 16,
                 "quart": 32, "quarts": 32, "qt": 32, "gallon": 128, "gallons": 128,
                 "gal": 128, "liter": 33.814, "liters": 33.814, "l": 33.814}


def ounce_conversion(unit: str) -> tuple[Decimal | None, str | None]:
    key = unit.strip().lower()
    if key in WEIGHT_OUNCES:
        return Decimal(str(WEIGHT_OUNCES[key])), "oz"
    if key in VOLUME_OUNCES:
        return Decimal(str(VOLUME_OUNCES[key])), "fl oz"
    return None, None  # count units (each, head, cartons...)


def _fmt(value: Decimal) -> str:
    return f"{value.normalize():f}"


def search_products(db: Session, query: str, limit: int = 10) -> list[WasteProductOption]:
    query = query.strip()
    if not query:
        return []
    rows = db.execute(
        select(Product.product_id, Product.product_name, Product.sku, Product.unit)
        .where(Product.is_active.is_(True))
        .where(Product.product_name.icontains(query, autoescape=True)
               | Product.sku.icontains(query, autoescape=True))
        .order_by(Product.product_name)
        .limit(limit)
    ).all()
    options = []
    for pid, name, sku, unit in rows:
        per_unit, label = ounce_conversion(unit)
        options.append(WasteProductOption(
            id=pid, name=name, sku=sku, unit=unit,
            ounces_per_unit=float(per_unit) if per_unit else None, ounce_label=label))
    return options


def _reference_batch(db: Session, product_id: int) -> InventoryBatch | None:
    with_stock = db.execute(
        select(InventoryBatch)
        .where(InventoryBatch.product_id == product_id, InventoryBatch.quantity_remaining > 0)
        .order_by(InventoryBatch.expiration_date.is_(None), InventoryBatch.expiration_date,
                  InventoryBatch.received_date, InventoryBatch.batch_id)
        .limit(1)
    ).scalar_one_or_none()
    if with_stock is not None:
        return with_stock
    return db.execute(
        select(InventoryBatch).where(InventoryBatch.product_id == product_id)
        .order_by(InventoryBatch.received_date.desc(), InventoryBatch.batch_id.desc()).limit(1)
    ).scalar_one_or_none()


def _record_query():
    return (
        select(WasteRecord, Product.product_id, Product.product_name, Product.unit,
               User.first_name, User.last_name)
        .join(InventoryBatch, InventoryBatch.batch_id == WasteRecord.batch_id)
        .join(Product, Product.product_id == InventoryBatch.product_id)
        .join(User, User.user_id == WasteRecord.reported_by)
    )


def _to_out(row) -> WasteRecordOut:
    rec, pid, pname, unit, first, last = row
    return WasteRecordOut(
        waste_id=rec.waste_id, waste_date=rec.waste_date, product_id=pid,
        product_name=pname, unit=unit, quantity_wasted=float(rec.quantity_wasted),
        waste_cost=float(rec.waste_cost), waste_reason=rec.waste_reason, notes=rec.notes,
        reported_by=rec.reported_by, reported_by_name=f"{first} {last}".strip(),
    )


def log_waste(db: Session, data: WasteLogCreate, user_id: int) -> WasteLogResult:
    created: list[WasteRecord] = []
    try:
        for item in data.items:
            product = db.get(Product, item.product_id)
            if product is None or not product.is_active:
                raise HTTPException(status.HTTP_404_NOT_FOUND,
                                    f"Product {item.product_id} not found.")

            if item.entered_unit == "oz":
                per_unit, label = ounce_conversion(product.unit)
                if per_unit is None:
                    raise HTTPException(
                        status.HTTP_400_BAD_REQUEST,
                        f"{product.product_name} is counted in '{product.unit}', not ounces.")
                exact = item.quantity / per_unit
                note = f"Entered as {_fmt(item.quantity)} {label}"
            else:
                exact = item.quantity
                note = None

            stored = exact.quantize(CENT, rounding=ROUND_HALF_UP)
            if stored <= 0:
                stored = CENT  # tiny amounts (e.g. 0.3 fl oz of a gallon) still get logged

            batch = _reference_batch(db, product.product_id)
            if batch is None:
                raise HTTPException(
                    status.HTTP_400_BAD_REQUEST,
                    f"{product.product_name} has never been stocked, so waste can't be linked to it.")

            record = WasteRecord(
                batch_id=batch.batch_id,
                reported_by=user_id,
                quantity_wasted=stored,
                waste_reason=item.reason,
                waste_date=datetime.now(),
                waste_cost=(exact * batch.unit_cost).quantize(CENT, rounding=ROUND_HALF_UP),
                notes=note,
            )
            db.add(record)
            created.append(record)
        db.flush()
        ids = [r.waste_id for r in created]
        db.commit()
    except HTTPException:
        db.rollback()
        raise
    except DBAPIError as exc:
        db.rollback()
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            f"Waste could not be saved: {getattr(exc, 'orig', exc)}")

    rows = db.execute(_record_query().where(WasteRecord.waste_id.in_(ids))
                      .order_by(WasteRecord.waste_id)).all()
    return WasteLogResult(records=[_to_out(r) for r in rows])


def list_waste(
    db: Session,
    start: date | None = None,
    end: date | None = None,
    reported_by: int | None = None,
    product_id: int | None = None,
    limit: int = 50,
    offset: int = 0,
) -> WastePage:
    conditions = []
    if start is not None:
        conditions.append(WasteRecord.waste_date >= datetime.combine(start, time.min))
    if end is not None:
        conditions.append(WasteRecord.waste_date < datetime.combine(end + timedelta(days=1), time.min))
    if reported_by is not None:
        conditions.append(WasteRecord.reported_by == reported_by)
    if product_id is not None:
        conditions.append(InventoryBatch.product_id == product_id)

    rows = db.execute(
        _record_query().where(*conditions)
        .order_by(WasteRecord.waste_date.desc(), WasteRecord.waste_id.desc())  # most recent first
        .limit(limit).offset(offset)
    ).all()
    count, cost = db.execute(
        select(func.count(WasteRecord.waste_id), func.coalesce(func.sum(WasteRecord.waste_cost), 0))
        .join(InventoryBatch, InventoryBatch.batch_id == WasteRecord.batch_id)
        .where(*conditions)
    ).one()
    return WastePage(records=[_to_out(r) for r in rows], total_count=count, total_cost=float(cost))


def list_reporters(db: Session) -> list[WasteReporter]:
    rows = db.execute(
        select(User.user_id, User.first_name, User.last_name, User.user_role)
        .where(User.account_status == "Active")
        .order_by(User.first_name, User.last_name)
    ).all()
    return [WasteReporter(id=r[0], name=f"{r[1]} {r[2]}".strip(), role=r[3].lower()) for r in rows]

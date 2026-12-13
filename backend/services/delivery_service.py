"""Logging a received delivery.

This follows the same pattern as the existing data in the database:

    purchaseorders      one row per delivery (supplier, date, status 'Received')
    purchaseorderitems  one row per product in that delivery (qty, unit price)
    inventorybatches    one batch per item, linked back via order_item_id,
                        so on-hand stock (SUM(quantity_remaining)) goes up
    stockmovement       a 'Received' movement (+qty) per batch, recording who logged it

Everything happens in one transaction: either the whole delivery is logged or
nothing is.
"""
from datetime import date, datetime

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import DBAPIError
from sqlalchemy.orm import Session

from models.inventory_batch import InventoryBatch
from models.product import Product
from models.purchase_order import PurchaseOrder, PurchaseOrderItem
from models.stock_movement import StockMovement
from models.supplier import ProductSupplier, Supplier
from schemas.delivery import (
    DeliveryCreate,
    DeliveryItemLogged,
    DeliveryLogged,
    DeliveryProductOption,
    SupplierOption,
)

RECEIVED_STATUS = "Received"


def list_suppliers(db: Session) -> list[SupplierOption]:
    rows = db.execute(
        select(Supplier.supplier_id, Supplier.supplier_name).order_by(Supplier.supplier_name)
    ).all()
    return [SupplierOption(id=row[0], name=row[1]) for row in rows]


def search_products(
    db: Session, query: str, supplier_id: int | None = None, limit: int = 10
) -> list[DeliveryProductOption]:
    query = query.strip()
    if not query:
        return []

    on_hand = (
        select(
            InventoryBatch.product_id,
            func.sum(InventoryBatch.quantity_remaining).label("on_hand"),
        )
        .group_by(InventoryBatch.product_id)
        .subquery()
    )

    stmt = (
        select(
            Product.product_id,
            Product.product_name,
            Product.sku,
            Product.unit,
            func.coalesce(on_hand.c.on_hand, 0),
            Product.expected_shelf_life_days,
            ProductSupplier.unit_cost,
        )
        .outerjoin(on_hand, on_hand.c.product_id == Product.product_id)
        .outerjoin(
            ProductSupplier,
            (ProductSupplier.product_id == Product.product_id)
            & (ProductSupplier.supplier_id == supplier_id),
        )
        .where(Product.is_active.is_(True))
        .where(
            Product.product_name.icontains(query, autoescape=True)
            | Product.sku.icontains(query, autoescape=True)
        )
        .order_by(Product.product_name)
        .limit(limit)
    )

    return [
        DeliveryProductOption(
            id=row[0],
            name=row[1],
            sku=row[2],
            unit=row[3],
            quantity=float(row[4]),
            expected_shelf_life_days=row[5],
            supplier_unit_cost=float(row[6]) if row[6] is not None else None,
        )
        for row in db.execute(stmt).all()
    ]


def _on_hand(db: Session, product_id: int) -> float:
    total = db.execute(
        select(func.coalesce(func.sum(InventoryBatch.quantity_remaining), 0))
        .where(InventoryBatch.product_id == product_id)
    ).scalar_one()
    return float(total)


def log_delivery(db: Session, data: DeliveryCreate, user_id: int) -> DeliveryLogged:
    supplier = db.get(Supplier, data.supplier_id)
    if supplier is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Supplier not found.")

    product_ids = {item.product_id for item in data.items}
    products = {
        p.product_id: p
        for p in db.execute(select(Product).where(Product.product_id.in_(product_ids))).scalars()
    }
    missing = product_ids - products.keys()
    if missing:
        raise HTTPException(status.HTTP_404_NOT_FOUND,
                            f"Product(s) not found: {sorted(missing)}")
    inactive = [products[pid].product_name for pid in product_ids if not products[pid].is_active]
    if inactive:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            f"Inactive product(s) cannot be received: {', '.join(inactive)}")

    received_date = data.received_date or date.today()
    now = datetime.now()
    # Keep the purchase timestamp on the received day (time = now if today).
    purchase_date = now if received_date == now.date() else datetime.combine(received_date, now.time())

    order = PurchaseOrder(
        supplier_id=supplier.supplier_id,
        purchase_date=purchase_date,
        ord_status=RECEIVED_STATUS,
    )
    try:
        db.add(order)
        db.flush()  # assigns order.ord_id

        created: list[tuple[PurchaseOrderItem, InventoryBatch]] = []
        for item in data.items:
            order_item = PurchaseOrderItem(
                ord_id=order.ord_id,
                product_id=item.product_id,
                quantity=item.quantity,
                unit_price=item.unit_cost,
            )
            db.add(order_item)
            db.flush()

            batch = InventoryBatch(
                product_id=item.product_id,
                quantity_received=item.quantity,
                quantity_remaining=item.quantity,
                received_date=received_date,
                expiration_date=item.expiration_date,
                unit_cost=item.unit_cost,
                order_item_id=order_item.order_item_id,
                storage_location=item.storage_location,
            )
            db.add(batch)
            db.flush()

            db.add(StockMovement(
                batch_id=batch.batch_id,
                user_id=user_id,
                movement_type="Received",
                quantity_change=item.quantity,
                notes=f"Delivery received for purchase order #{order.ord_id}",
            ))
            created.append((order_item, batch))

        db.flush()
        logged_items = [
            DeliveryItemLogged(
                order_item_id=order_item.order_item_id,
                batch_id=batch.batch_id,
                product_id=batch.product_id,
                product_name=products[batch.product_id].product_name,
                unit=products[batch.product_id].unit,
                quantity=float(batch.quantity_received),
                unit_cost=float(batch.unit_cost),
                expiration_date=batch.expiration_date,
                storage_location=batch.storage_location,
                new_quantity_on_hand=_on_hand(db, batch.product_id),
            )
            for order_item, batch in created
        ]
        db.commit()
    except DBAPIError as exc:
        # CHECK constraints / triggers (e.g. trg_validate_batch_insert) end up here.
        db.rollback()
        message = str(getattr(exc, "orig", exc))
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            f"Delivery could not be saved: {message}")

    return DeliveryLogged(
        ord_id=order.ord_id,
        supplier_id=supplier.supplier_id,
        supplier_name=supplier.supplier_name,
        purchase_date=purchase_date,
        received_date=received_date,
        ord_status=RECEIVED_STATUS,
        items=logged_items,
    )

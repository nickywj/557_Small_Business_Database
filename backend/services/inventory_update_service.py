"""Inventory updates (stock counts) and their approval flow.

Stock on hand for a product is SUM(inventorybatches.quantity_remaining), so
"set the quantity to N" means adjusting batches by the difference:

  * going down: take from the batches that expire first (FIFO), never below 0
  * going up:   refill recent batches up to their quantity_received, then put
                any extra in a new batch (inventorybatches has a CHECK that
                remaining <= received)

Every batch change gets an 'Adjustment' row in stockmovement recording who did it.

Employees' updates become rows in the `reorderrequest` table (status Pending)
until a manager approves (applied as above) or denies (row deleted, stock untouched).
A product is low stock when its quantity is under products.minimum_quantity.
"""
from datetime import date, datetime, timedelta
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import DBAPIError
from sqlalchemy.orm import Session

from models.inventory_batch import InventoryBatch
from models.inventory_update_request import InventoryUpdateRequest
from models.product import Product
from models.stock_movement import StockMovement
from models.supplier import ProductSupplier
from models.user import User
from schemas.auth import UserPublic
from schemas.inventory_update import (
    AppliedUpdate,
    InventoryUpdateRequestDetails,
    InventoryUpdateResult,
    InventoryUpdateSubmit,
    LowStockItem,
)

MANAGER_ROLES = {"manager", "owner"}
ZERO = Decimal("0")


def _is_low(quantity: Decimal | float, minimum: Decimal | float) -> bool:
    return Decimal(str(quantity)) < Decimal(str(minimum))


def _on_hand(db: Session, product_id: int) -> Decimal:
    return Decimal(db.execute(
        select(func.coalesce(func.sum(InventoryBatch.quantity_remaining), 0))
        .where(InventoryBatch.product_id == product_id)
    ).scalar_one())


def _get_active_product(db: Session, product_id: int) -> Product:
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Product {product_id} not found.")
    if not product.is_active:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            f"{product.product_name} is inactive and cannot be updated.")
    return product


def _movement(db: Session, batch: InventoryBatch, user_id: int, change: Decimal, note: str):
    db.add(StockMovement(batch_id=batch.batch_id, user_id=user_id,
                         movement_type="Adjustment", quantity_change=change, notes=note[:255]))


def set_product_quantity(
    db: Session, product: Product, new_quantity: Decimal, user_id: int, note: str
) -> AppliedUpdate:
    """Adjust batches so the product's on-hand total equals new_quantity. Does not commit."""
    batches = list(db.execute(
        select(InventoryBatch)
        .where(InventoryBatch.product_id == product.product_id)
        .with_for_update()  # stop two updates to the same product interleaving
    ).scalars())
    previous = sum((b.quantity_remaining for b in batches), ZERO)
    diff = new_quantity - previous

    if diff < 0:
        to_remove = -diff
        # Earliest expiration first (no expiration last), then oldest received.
        for batch in sorted(batches, key=lambda b: (b.expiration_date is None,
                                                    b.expiration_date or date.max,
                                                    b.received_date, b.batch_id)):
            if to_remove <= 0:
                break
            take = min(batch.quantity_remaining, to_remove)
            if take > 0:
                batch.quantity_remaining -= take
                to_remove -= take
                db.flush()
                _movement(db, batch, user_id, -take, note)

    elif diff > 0:
        to_add = diff
        newest_first = sorted(batches, key=lambda b: (b.received_date, b.batch_id), reverse=True)
        for batch in newest_first:
            if to_add <= 0:
                break
            room = batch.quantity_received - batch.quantity_remaining
            add = min(room, to_add)
            if add > 0:
                batch.quantity_remaining += add
                to_add -= add
                db.flush()
                _movement(db, batch, user_id, add, note)

        if to_add > 0:
            latest = newest_first[0] if newest_first else None
            if latest is not None:
                unit_cost = latest.unit_cost
            else:
                unit_cost = db.execute(
                    select(func.min(ProductSupplier.unit_cost))
                    .where(ProductSupplier.product_id == product.product_id)
                ).scalar() or ZERO
            today = date.today()
            batch = InventoryBatch(
                product_id=product.product_id,
                quantity_received=to_add,
                quantity_remaining=to_add,
                received_date=today,
                expiration_date=(today + timedelta(days=product.expected_shelf_life_days)
                                 if product.expected_shelf_life_days else None),
                unit_cost=unit_cost,
                order_item_id=None,  # not from a delivery
                storage_location=latest.storage_location if latest else None,
            )
            db.add(batch)
            db.flush()
            _movement(db, batch, user_id, to_add, note)

    db.flush()
    return AppliedUpdate(
        product_id=product.product_id,
        product_name=product.product_name,
        unit=product.unit,
        previous_quantity=float(previous),
        new_quantity=float(new_quantity),
        minimum_quantity=float(product.minimum_quantity),
        is_low_stock=_is_low(new_quantity, product.minimum_quantity),
    )


def _raise_db_error(db: Session, exc: DBAPIError):
    """Roll back and turn a CHECK/trigger failure into a readable 400."""
    db.rollback()
    message = str(getattr(exc, "orig", exc))
    if "reorderrequest_chk_1" in message:
        message = ("your local database still blocks a quantity of 0 (out of stock). "
                   "Run database/migrations/001_allow_zero_update_requests.sql once in MySQL Workbench.")
    raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Update could not be saved: {message}")


def _commit(db: Session):
    try:
        db.commit()
    except DBAPIError as exc:
        _raise_db_error(db, exc)


def submit_updates(db: Session, data: InventoryUpdateSubmit, user: UserPublic) -> InventoryUpdateResult:
    user_id = int(user.id)
    products = [_get_active_product(db, item.product_id) for item in data.items]

    if user.role in MANAGER_ROLES:
        try:
            applied = [
                set_product_quantity(db, product, item.new_quantity, user_id,
                                     f"Inventory update by {user.name} (manager)")
                for product, item in zip(products, data.items)
            ]
        except DBAPIError as exc:
            _raise_db_error(db, exc)
        _commit(db)
        return InventoryUpdateResult(status="applied", applied=applied)

    if len(data.items) != 1:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Employees can update one item at a time.")
    item = data.items[0]
    request = InventoryUpdateRequest(
        product_id=item.product_id,
        requested_by=user_id,
        quantity_requested=item.new_quantity,
        needed_by_date=datetime.now(),
        request_status="Pending",
    )
    try:
        db.add(request)
        db.flush()
    except DBAPIError as exc:
        _raise_db_error(db, exc)
    _commit(db)
    return InventoryUpdateResult(status="pending", requests=[get_request_details(db, request.request_id)])


def _request_query():
    return (
        select(
            InventoryUpdateRequest,
            Product.product_name,
            Product.unit,
            Product.minimum_quantity,
            User.first_name,
            User.last_name,
        )
        .join(Product, Product.product_id == InventoryUpdateRequest.product_id)
        .join(User, User.user_id == InventoryUpdateRequest.requested_by)
    )


def _to_details(db: Session, row) -> InventoryUpdateRequestDetails:
    req, name, unit, minimum, first, last = row
    return InventoryUpdateRequestDetails(
        request_id=req.request_id,
        product_id=req.product_id,
        product_name=name,
        unit=unit,
        current_quantity=float(_on_hand(db, req.product_id)),
        requested_quantity=float(req.quantity_requested),
        minimum_quantity=float(minimum),
        would_be_low_stock=_is_low(req.quantity_requested, minimum),
        requested_by=req.requested_by,
        requested_by_name=f"{first} {last}".strip(),
        request_date=req.request_date,
        request_status=req.request_status,
    )


def get_request_details(db: Session, request_id: int) -> InventoryUpdateRequestDetails:
    row = db.execute(_request_query().where(InventoryUpdateRequest.request_id == request_id)).first()
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Update request not found.")
    return _to_details(db, row)


def list_pending_requests(db: Session) -> list[InventoryUpdateRequestDetails]:
    rows = db.execute(
        _request_query()
        .where(InventoryUpdateRequest.request_status == "Pending")
        .order_by(InventoryUpdateRequest.request_date, InventoryUpdateRequest.request_id)
    ).all()
    return [_to_details(db, row) for row in rows]


def _locked_pending_request(db: Session, request_id: int) -> InventoryUpdateRequest:
    req = db.execute(
        select(InventoryUpdateRequest)
        .where(InventoryUpdateRequest.request_id == request_id)
        .with_for_update()
    ).scalar_one_or_none()
    if req is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Update request not found.")
    if req.request_status != "Pending":
        raise HTTPException(status.HTTP_409_CONFLICT,
                            f"This request was already {req.request_status.lower()}.")
    return req


def approve_request(db: Session, request_id: int, manager: UserPublic) -> AppliedUpdate:
    req = _locked_pending_request(db, request_id)
    product = _get_active_product(db, req.product_id)
    requester = db.get(User, req.requested_by)
    requester_name = f"{requester.first_name} {requester.last_name}".strip() if requester else "employee"
    try:
        applied = set_product_quantity(
            db, product, Decimal(req.quantity_requested), int(manager.id),
            f"Update request #{req.request_id} by {requester_name}, approved by {manager.name}",
        )
        req.request_status = "Approved"
        req.approved_by = int(manager.id)
        req.reviewed_at = datetime.now()
        db.flush()
    except DBAPIError as exc:
        _raise_db_error(db, exc)
    _commit(db)
    return applied


def deny_request(db: Session, request_id: int) -> None:
    req = _locked_pending_request(db, request_id)
    db.delete(req)  # denied requests are removed; stock is not touched
    _commit(db)


def list_low_stock(db: Session) -> list[LowStockItem]:
    on_hand = func.coalesce(func.sum(InventoryBatch.quantity_remaining), 0)
    rows = db.execute(
        select(Product.product_id, Product.product_name, Product.sku, Product.unit,
               on_hand, Product.minimum_quantity)
        .outerjoin(InventoryBatch, InventoryBatch.product_id == Product.product_id)
        .where(Product.is_active.is_(True))
        .group_by(Product.product_id, Product.product_name, Product.sku,
                  Product.unit, Product.minimum_quantity)
        .having(on_hand < Product.minimum_quantity)
        .order_by((on_hand / func.nullif(Product.minimum_quantity, 0)), Product.product_name)
    ).all()
    return [
        LowStockItem(product_id=r[0], product_name=r[1], sku=r[2], unit=r[3],
                     quantity=float(r[4]), minimum_quantity=float(r[5]),
                     shortfall=float(r[5] - r[4]))
        for r in rows
    ]

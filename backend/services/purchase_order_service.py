from datetime import datetime, timedelta
from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from models.product import Product
from models.purchase_order import PurchaseOrder
from models.purchase_order_item import PurchaseOrderItem
from models.inventory_batch import InventoryBatch
from models.stock_movement import StockMovement
from schemas.purchase_order import PurchaseOrderReceive


def get_purchase_orders(db: Session):
    return (db.query(
                PurchaseOrder.ord_id,
                PurchaseOrder.supplier_id,
                PurchaseOrder.purchase_date,
                PurchaseOrder.ord_status,
                PurchaseOrderItem.order_item_id,
                PurchaseOrderItem.product_id,
                Product.product_name,
                PurchaseOrderItem.quantity,
                PurchaseOrderItem.unit_price,
            )
            .join(PurchaseOrderItem, PurchaseOrder.ord_id == PurchaseOrderItem.ord_id)
            .join(Product, PurchaseOrderItem.product_id == Product.product_id)
            .order_by(PurchaseOrder.purchase_date.desc())
            .all()
        )

def receive_purchase_order(db: Session, ord_id: int, data: PurchaseOrderReceive, user_id: int):
    try:
        order = db.query(PurchaseOrder).filter(PurchaseOrder.ord_id == ord_id).with_for_update().first()

        if order is None:
            raise HTTPException(status_code=404, detail="Purchase order not found")
        if order.ord_status == "Received":
            raise HTTPException(status_code=409, detail="Purchase order already fully received")


        batches_created = 0
        received_date = datetime.now().date()
        for received_item in data.items:
            order_item = (db.query(PurchaseOrderItem)
                            .filter(PurchaseOrderItem.order_item_id == received_item.order_item_id, PurchaseOrderItem.ord_id == ord_id)
                            .first()
                        )

            if order_item is None:
                raise HTTPException(status_code=404, detail=(f"Order item {received_item.order_item_id} does not belong to this purchase order"))

            previously_received = db.query(func.coalesce(func.sum(InventoryBatch.quantity_received), 0)).filter(InventoryBatch.order_item_id == order_item.order_item_id).scalar()
            remaining = (order_item.quantity - previously_received)

            if received_item.quantity_received > remaining:
                raise HTTPException(status_code=400, detail=(f"Received quantity for order item {order_item.order_item_id} is larger than remaining ordered quantity"))

            expiration_date = None
            product = db.query(Product).filter(Product.product_id == order_item.product_id).first()
            if product.expected_shelf_life_days is not None:
                expiration_date = received_date + timedelta(days=product.expected_shelf_life_days)

            batch = InventoryBatch(
                product_id=order_item.product_id,
                quantity_received=received_item.quantity_received,
                quantity_remaining=received_item.quantity_received,
                received_date=received_date,
                expiration_date=expiration_date,
                unit_cost=order_item.unit_price,
                order_item_id=order_item.order_item_id,
                storage_location=received_item.storage_location,
            )

            db.add(batch)
            db.flush()

            movement = StockMovement(
                batch_id=batch.batch_id,
                user_id=user_id,
                movement_type="Received",
                quantity_change=received_item.quantity_received,
                notes=f"Received from purchase order {ord_id}",
            )

            db.add(movement)
            batches_created += 1

        db.flush()

        order_items = db.query(PurchaseOrderItem).filter(PurchaseOrderItem.ord_id == ord_id).all()

        fully_received = True
        for order_item in order_items:
            total_received = (db.query(
                func.coalesce(func.sum(InventoryBatch.quantity_received),0))
                .filter(InventoryBatch.order_item_id == order_item.order_item_id)
                .scalar()
            )

            if total_received < order_item.quantity:
                fully_received = False
                break

        if fully_received:
            order.ord_status = "Received"

        db.commit()

    except Exception as e:
        db.rollback()
        raise e

    return {
        "ord_id": order.ord_id,
        "ord_status": order.ord_status,
        "batches_created": batches_created,
    }
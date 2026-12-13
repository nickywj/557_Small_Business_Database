from sqlalchemy import func
from sqlalchemy.orm import Session
from models.inventory_batch import InventoryBatch
from models.product import Product


def get_inventory(db: Session, sku: str | None = None):
    query = (
        db.query(Product.product_id, Product.sku, Product.product_name, Product.unit,
            func.coalesce(func.sum(InventoryBatch.quantity_remaining), 0).label("quantity"),
            Product.minimum_quantity)
        .outerjoin(InventoryBatch, Product.product_id == InventoryBatch.product_id)
        .filter(Product.is_active.is_(True))
    )

    if sku is not None:
        query = query.filter(Product.sku == sku)

    return (query.group_by(Product.product_id, Product.sku, Product.product_name, Product.unit, Product.minimum_quantity,).order_by(Product.product_name).all())
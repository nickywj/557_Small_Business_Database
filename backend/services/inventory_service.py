from sqlalchemy import func, select
from sqlalchemy.orm import Session

from models.inventory_batch import InventoryBatch
from models.product import Product
from schemas.inventory import InventorySearchResult, OutOfStockItem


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


def search_inventory(db: Session, query: str, limit: int = 10) -> list[InventorySearchResult]:
    """Find active products whose name contains `query` (case-insensitive)
    and return each with its total recorded quantity (sum of batches)."""
    query = query.strip()
    if not query:
        return []

    total = func.coalesce(func.sum(InventoryBatch.quantity_remaining), 0)

    stmt = (
        select(Product.product_id, Product.product_name, Product.unit, total)
        .outerjoin(InventoryBatch, InventoryBatch.product_id == Product.product_id)
        .where(Product.is_active.is_(True))
        # autoescape makes % and _ in the user's text literal
        .where(Product.product_name.icontains(query, autoescape=True))
        .group_by(Product.product_id, Product.product_name, Product.unit)
        .order_by(Product.product_name)
        .limit(limit)
    )

    return [
        InventorySearchResult(id=row[0], name=row[1], unit=row[2], quantity=float(row[3]))
        for row in db.execute(stmt).all()
    ]


def list_out_of_stock(db: Session) -> list[OutOfStockItem]:
    """Active products with nothing left (on-hand total of 0, or no batches at all)."""
    total = func.coalesce(func.sum(InventoryBatch.quantity_remaining), 0)
    stmt = (
        select(Product.product_id, Product.product_name, Product.sku, Product.unit,
               func.max(InventoryBatch.received_date))
        .outerjoin(InventoryBatch, InventoryBatch.product_id == Product.product_id)
        .where(Product.is_active.is_(True))
        .group_by(Product.product_id, Product.product_name, Product.sku, Product.unit)
        .having(total <= 0)
        .order_by(Product.product_name)
    )
    return [
        OutOfStockItem(id=r[0], name=r[1], sku=r[2], unit=r[3], last_received_date=r[4])
        for r in db.execute(stmt).all()
    ]

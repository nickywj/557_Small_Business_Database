from sqlalchemy import func, select
from sqlalchemy.orm import Session

from models.inventory import InventoryBatch, Product
from schemas.inventory import InventorySearchResult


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
        .where(Product.is_active == 1)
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

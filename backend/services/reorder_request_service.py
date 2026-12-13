from fastapi import HTTPException
from sqlalchemy.orm import Session
from models.product import Product
from models.reorder_request import ReorderRequest
from schemas.reorder_request import ReorderRequestCreate


def create_reorder_request(db: Session, data: ReorderRequestCreate, requested_by: int):
    product = db.query(Product).filter(Product.product_id == data.product_id).first()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    request = ReorderRequest(
        product_id=data.product_id,
        requested_by=requested_by,
        quantity_requested=data.quantity_requested,
        needed_by_date=data.needed_by_date,
        request_status="Pending",
    )
    db.add(request)
    db.commit()
    db.refresh(request)
    return get_reorder_request_by_id(db, request.request_id)

def get_reorder_request_by_id(db: Session, request_id: int):
    return (db.query(
                ReorderRequest.request_id,
                ReorderRequest.product_id,
                Product.product_name,
                ReorderRequest.requested_by,
                ReorderRequest.quantity_requested,
                ReorderRequest.request_date,
                ReorderRequest.needed_by_date,
                ReorderRequest.request_status,
                ReorderRequest.approved_by,
                ReorderRequest.reviewed_at)
                .join(Product, ReorderRequest.product_id == Product.product_id)
                .filter(ReorderRequest.request_id == request_id)
                .first()
            )

def get_reorder_requests(db: Session):
    return (db.query(
                ReorderRequest.request_id,
                ReorderRequest.product_id,
                Product.product_name,
                ReorderRequest.requested_by,
                ReorderRequest.quantity_requested,
                ReorderRequest.request_date,
                ReorderRequest.needed_by_date,
                ReorderRequest.request_status,
                ReorderRequest.approved_by,
                ReorderRequest.reviewed_at)
                .join(Product, ReorderRequest.product_id == Product.product_id)
                .order_by(ReorderRequest.request_date.desc())
                .all()
            )
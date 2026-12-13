from datetime import datetime
from fastapi import HTTPException
from sqlalchemy.orm import Session
from models.product import Product
from models.reorder_request import ReorderRequest
from schemas.reorder_request import ReorderRequestCreate

from models.purchase_order import PurchaseOrder
from models.purchase_order_item import PurchaseOrderItem
from models.product_supplier import ProductSupplier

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

def _get_pending_reorder_request(db: Session, request_id: int):
    request = (db.query(ReorderRequest)
                .filter(ReorderRequest.request_id == request_id)
                .with_for_update()
                .first()
            )

    if request is None:
        raise HTTPException(status_code=404, detail="Reorder request not found")

    if request.request_status != "Pending":
        raise HTTPException(status_code=409, detail="Reorder request already reviewed")

    return request

def approve_reorder_request(db: Session, request_id: int, supplier_id: int, manager_id: int):
    try:
        request = _get_pending_reorder_request(db, request_id)

        product_supplier = (db.query(ProductSupplier)
                            .filter(ProductSupplier.product_id == request.product_id, ProductSupplier.supplier_id == supplier_id)
                            .first()
                        )

        if product_supplier is None:
            raise HTTPException(status_code=400, detail="Product not in this supplier's list of products")
        if product_supplier.unit_cost is None:
            raise HTTPException(status_code=400, detail="Supplier unit cost is not set for this product")

        purchase_order = PurchaseOrder(supplier_id=supplier_id, purchase_date=datetime.now(), ord_status="Pending")
        db.add(purchase_order)
        db.flush()
        purchase_order_item = PurchaseOrderItem(
            ord_id=purchase_order.ord_id,
            product_id=request.product_id,
            quantity=request.quantity_requested,
            unit_price=product_supplier.unit_cost,
        )

        db.add(purchase_order_item)
        request.request_status = "Approved"
        request.approved_by = manager_id
        request.reviewed_at = datetime.now()

        db.commit()

    except Exception as e:
        db.rollback()
        raise e

    return get_reorder_request_by_id(db, request_id)

def reject_reorder_request(db: Session, request_id: int, manager_id: int):
    try:
        request = _get_pending_reorder_request(db, request_id)
        request.request_status = "Rejected"
        request.approved_by = manager_id
        request.reviewed_at = datetime.now()

        db.commit()

    except Exception as e:
        db.rollback()
        raise e

    return get_reorder_request_by_id(db, request_id)
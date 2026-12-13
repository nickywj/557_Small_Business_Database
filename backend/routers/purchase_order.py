from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from routers.auth import get_current_user, manager_check
from schemas.auth import UserPublic
from schemas.purchase_order import PurchaseOrderDetails, PurchaseOrderReceive, PurchaseOrderReceiveResult
from services import purchase_order_service as svc


router = APIRouter(prefix="/purchase-orders", tags=["purchase orders"])


@router.get("", response_model=list[PurchaseOrderDetails])
def get_purchase_orders(
    db: Session = Depends(get_db),
    _current_user: UserPublic = Depends(get_current_user),
):
    return svc.get_purchase_orders(db)

@router.post("/{ord_id}/receive", response_model=PurchaseOrderReceiveResult)
def receive_purchase_order(
    ord_id: int,
    data: PurchaseOrderReceive,
    db: Session = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    manager_check(current_user)
    return svc.receive_purchase_order(db, ord_id, data, int(current_user.id))
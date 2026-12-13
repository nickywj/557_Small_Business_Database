from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from core.dependencies import require_manager
from database import get_db
from schemas.auth import UserPublic
from schemas.delivery import (
    DeliveryCreate,
    DeliveryLogged,
    DeliveryProductOption,
    SupplierOption,
)
from services import delivery_service as svc

# Every route here is manager/owner only.
router = APIRouter(
    prefix="/deliveries",
    tags=["deliveries"],
    dependencies=[Depends(require_manager)],
)


@router.get("/suppliers", response_model=list[SupplierOption])
def list_suppliers(db: Session = Depends(get_db)):
    return svc.list_suppliers(db)


@router.get("/products/search", response_model=list[DeliveryProductOption])
def search_products(
    q: str = Query(min_length=1, max_length=100),
    supplier_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return svc.search_products(db, q, supplier_id)


@router.post("", response_model=DeliveryLogged, status_code=status.HTTP_201_CREATED)
def log_delivery(
    data: DeliveryCreate,
    db: Session = Depends(get_db),
    user: UserPublic = Depends(require_manager),
):
    return svc.log_delivery(db, data, int(user.id))

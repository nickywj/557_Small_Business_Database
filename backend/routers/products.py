from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.orm import Session

from core.dependencies import require_manager
from database import get_db
from routers.auth import get_current_user
from schemas.auth import UserPublic
from schemas.product import ProductCreate, ProductDetails, ProductUpdate
from services import product_service as svc


router = APIRouter(prefix="/products", tags=["products"])


@router.get("/search", response_model=list[ProductDetails])
def search_products(
    q: str = Query(min_length=1),
    db: Session = Depends(get_db),
    _current_user: UserPublic = Depends(get_current_user),
):
    return svc.search_products(db, q)

@router.post("", response_model=ProductDetails, status_code=status.HTTP_201_CREATED)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    _manager: UserPublic = Depends(require_manager),
):
    return svc.create_product(db, data)

@router.patch("/{product_id}", response_model=ProductDetails)
def update_product(
    product_id: int,
    data: ProductUpdate,
    db: Session = Depends(get_db),
    _manager: UserPublic = Depends(require_manager),
):
    return svc.update_product(db, product_id, data)

@router.patch("/{product_id}/deactivate", response_model=ProductDetails)
def deactivate_product(
    product_id: int,
    db: Session = Depends(get_db),
    _manager: UserPublic = Depends(require_manager),
):
    return svc.deactivate_product(db, product_id)

@router.patch("/{product_id}/reactivate", response_model=ProductDetails)
def reactivate_product(
    product_id: int,
    db: Session = Depends(get_db),
    _manager: UserPublic = Depends(require_manager),
):
    return svc.reactivate_product(db, product_id)
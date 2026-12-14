from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from database import get_db
from routers.auth import get_current_user  # move to core/dependencies.py later
from schemas.auth import UserPublic
from core.dependencies import require_manager
from schemas.inventory import InventoryItem, InventorySearchResult, OutOfStockItem
from schemas.inventory_update import InventoryUpdateResult, InventoryUpdateSubmit, LowStockItem
from services import inventory_service as svc
from services import inventory_update_service as update_svc

router = APIRouter(prefix="/inventory", tags=["inventory"])


@router.get("", response_model=list[InventoryItem])
def get_inventory(
    sku: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _current_user: UserPublic = Depends(get_current_user),
):
    return svc.get_inventory(db, sku)


@router.get("/search", response_model=list[InventorySearchResult])
def search_inventory(
    q: str = Query(min_length=1, max_length=100),
    db: Session = Depends(get_db),
    _user: UserPublic = Depends(get_current_user),  # any logged-in role
):
    return svc.search_inventory(db, q)


@router.get("/out-of-stock", response_model=list[OutOfStockItem])
def out_of_stock(
    db: Session = Depends(get_db),
    _user: UserPublic = Depends(get_current_user),  # any logged-in role
):
    return svc.list_out_of_stock(db)


@router.post("/updates", response_model=InventoryUpdateResult)
def submit_inventory_updates(
    data: InventoryUpdateSubmit,
    db: Session = Depends(get_db),
    user: UserPublic = Depends(get_current_user),
):
    """Managers/owners: applied immediately. Employees: one item, sent for approval."""
    return update_svc.submit_updates(db, data, user)


@router.get("/low-stock", response_model=list[LowStockItem])
def low_stock(
    db: Session = Depends(get_db),
    _manager: UserPublic = Depends(require_manager),
):
    return update_svc.list_low_stock(db)

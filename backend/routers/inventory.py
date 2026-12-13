from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from database import get_db
from routers.auth import get_current_user
from schemas.auth import UserPublic
from schemas.inventory import InventoryItem
from routers.auth import get_current_user  # move to core/dependencies.py later
from schemas.auth import UserPublic
from schemas.inventory import InventorySearchResult
from services import inventory_service as svc

router = APIRouter(prefix="/inventory", tags=["inventory"])


@router.get("", response_model=list[InventoryItem])
def get_inventory(
    product_id: int | None = Query(default=None),
    sku: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _current_user: UserPublic = Depends(get_current_user),
):
    return svc.get_inventory(db, product_id, sku)

@router.get("/search", response_model=list[InventorySearchResult])
def search_inventory(
    q: str = Query(min_length=1, max_length=100),
    db: Session = Depends(get_db),
    _user: UserPublic = Depends(get_current_user),  # any logged-in role
):
    return svc.search_inventory(db, q)

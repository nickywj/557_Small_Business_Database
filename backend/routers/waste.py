from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from core.dependencies import require_manager
from database import get_db
from routers.auth import get_current_user
from schemas.auth import UserPublic
from schemas.waste import (
    WASTE_REASONS,
    WasteLogCreate,
    WasteLogResult,
    WastePage,
    WasteProductOption,
    WasteReporter,
)
from services import waste_service as svc

router = APIRouter(prefix="/waste", tags=["waste"])


# ---- Any logged-in role: logging waste ----

@router.get("/reasons", response_model=list[str])
def reasons(_user: UserPublic = Depends(get_current_user)):
    return WASTE_REASONS


@router.get("/products/search", response_model=list[WasteProductOption])
def search_products(
    q: str = Query(min_length=1, max_length=100),
    db: Session = Depends(get_db),
    _user: UserPublic = Depends(get_current_user),
):
    return svc.search_products(db, q)


@router.post("", response_model=WasteLogResult, status_code=status.HTTP_201_CREATED)
def log_waste(
    data: WasteLogCreate,
    db: Session = Depends(get_db),
    user: UserPublic = Depends(get_current_user),
):
    return svc.log_waste(db, data, int(user.id))


# ---- Managers/owners: Waste Manager ----

@router.get("", response_model=WastePage)
def list_waste(
    start: date | None = Query(default=None),
    end: date | None = Query(default=None),
    reported_by: int | None = Query(default=None),
    product_id: int | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    _manager: UserPublic = Depends(require_manager),
):
    if start and end and end < start:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "End date is before start date.")
    return svc.list_waste(db, start, end, reported_by, product_id, limit, offset)


@router.get("/reporters", response_model=list[WasteReporter])
def reporters(db: Session = Depends(get_db), _manager: UserPublic = Depends(require_manager)):
    return svc.list_reporters(db)

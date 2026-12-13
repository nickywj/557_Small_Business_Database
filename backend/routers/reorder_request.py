from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from database import get_db
from routers.auth import get_current_user
from schemas.auth import UserPublic
from schemas.reorder_request import ReorderRequestCreate, ReorderRequestDetails
from services import reorder_request_service as svc

router = APIRouter(prefix="/reorder-requests", tags=["reorder requests"])


@router.get("", response_model=list[ReorderRequestDetails])
def get_reorder_requests(
    db: Session = Depends(get_db),
    _current_user: UserPublic = Depends(get_current_user),
):
    return svc.get_reorder_requests(db)

@router.post("", response_model=ReorderRequestDetails, status_code=status.HTTP_201_CREATED)
def create_reorder_request(
    data: ReorderRequestCreate,
    db: Session = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    return svc.create_reorder_request(db, data, int(current_user.id))
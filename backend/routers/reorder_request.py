from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from routers.auth import get_current_user
from schemas.auth import UserPublic
from schemas.reorder_request import ReorderRequestCreate, ReorderRequestDetails, ReorderRequestApprove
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

def manager_check(current_user: UserPublic):
    if current_user.role != "manager":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User does not have manager permissions")

@router.patch("/{request_id}/approve", response_model=ReorderRequestDetails)
def approve_reorder_request(
    request_id: int,
    data: ReorderRequestApprove,
    db: Session = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    manager_check(current_user)
    return svc.approve_reorder_request(db, request_id, data.supplier_id, int(current_user.id))

@router.patch("/{request_id}/reject", response_model=ReorderRequestDetails)
def reject_reorder_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    manager_check(current_user)
    return svc.reject_reorder_request(db, request_id, int(current_user.id))
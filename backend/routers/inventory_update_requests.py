from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from core.dependencies import require_manager
from database import get_db
from schemas.auth import UserPublic
from schemas.inventory_update import AppliedUpdate, InventoryUpdateRequestDetails
from services import inventory_update_service as svc

# Reviewing employees' inventory update requests: managers/owners only.
router = APIRouter(
    prefix="/inventory-update-requests",
    tags=["inventory update requests"],
    dependencies=[Depends(require_manager)],
)


@router.get("", response_model=list[InventoryUpdateRequestDetails])
def list_pending(db: Session = Depends(get_db)):
    return svc.list_pending_requests(db)


@router.post("/{request_id}/approve", response_model=AppliedUpdate)
def approve(request_id: int, db: Session = Depends(get_db),
            manager: UserPublic = Depends(require_manager)):
    return svc.approve_request(db, request_id, manager)


@router.post("/{request_id}/deny", status_code=status.HTTP_204_NO_CONTENT)
def deny(request_id: int, db: Session = Depends(get_db)):
    svc.deny_request(db, request_id)

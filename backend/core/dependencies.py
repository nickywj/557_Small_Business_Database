from fastapi import Depends, HTTPException, status

from routers.auth import get_current_user
from schemas.auth import UserPublic

MANAGER_ROLES = {"manager", "owner"}  # owners and managers have the same access


def require_manager(user: UserPublic = Depends(get_current_user)) -> UserPublic:
    """Allow only managers/owners through; employees get 403."""
    if user.role not in MANAGER_ROLES:
        raise HTTPException(status.HTTP_403_FORBIDDEN,
                            "Only managers and owners can do this.")
    return user

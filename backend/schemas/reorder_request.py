from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class ReorderRequestCreate(BaseModel):
    product_id: int
    quantity_requested: float = Field(gt=0)
    needed_by_date: datetime

class ReorderRequestDetails(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    request_id: int
    product_id: int
    product_name: str
    requested_by: int
    quantity_requested: float
    request_date: datetime
    needed_by_date: datetime
    request_status: str
    approved_by: int | None
    reviewed_at: datetime | None

class ReorderRequestApprove(BaseModel):
    supplier_id: int = Field(gt=0)
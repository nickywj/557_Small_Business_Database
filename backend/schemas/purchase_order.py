from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class PurchaseOrderDetails(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    ord_id: int
    supplier_id: int
    purchase_date: datetime
    ord_status: str
    order_item_id: int
    product_id: int
    product_name: str
    quantity: float
    unit_price: float

class PurchaseOrderReceiveItem(BaseModel):
    order_item_id: int
    quantity_received: float = Field(gt=0)
    storage_location: str | None = None


class PurchaseOrderReceive(BaseModel):
    items: list[PurchaseOrderReceiveItem] = Field(min_length=1)


class PurchaseOrderReceiveResult(BaseModel):
    ord_id: int
    ord_status: str
    batches_created: int
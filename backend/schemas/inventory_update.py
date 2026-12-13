from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, model_validator


class InventoryUpdateItemIn(BaseModel):
    product_id: int
    new_quantity: Decimal = Field(ge=0, max_digits=10, decimal_places=2)


class InventoryUpdateSubmit(BaseModel):
    items: list[InventoryUpdateItemIn] = Field(min_length=1, max_length=100)

    @model_validator(mode="after")
    def no_duplicates(self):
        ids = [i.product_id for i in self.items]
        if len(ids) != len(set(ids)):
            raise ValueError("Each item can only appear once per update.")
        return self


class AppliedUpdate(BaseModel):
    product_id: int
    product_name: str
    unit: str
    previous_quantity: float
    new_quantity: float
    minimum_quantity: float
    is_low_stock: bool


class InventoryUpdateRequestDetails(BaseModel):
    request_id: int
    product_id: int
    product_name: str
    unit: str
    current_quantity: float
    requested_quantity: float
    minimum_quantity: float
    would_be_low_stock: bool
    requested_by: int
    requested_by_name: str
    request_date: datetime
    request_status: str


class InventoryUpdateResult(BaseModel):
    # applied = manager update, saved immediately; pending = employee request awaiting approval
    status: Literal["applied", "pending"]
    applied: list[AppliedUpdate] = []
    requests: list[InventoryUpdateRequestDetails] = []


class LowStockItem(BaseModel):
    product_id: int
    product_name: str
    sku: str
    unit: str
    quantity: float
    minimum_quantity: float
    shortfall: float

from datetime import date

from pydantic import BaseModel, ConfigDict


class InventoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    product_id: int
    sku: str
    product_name: str
    unit: str
    quantity: float
    minimum_quantity: float


class OutOfStockItem(BaseModel):
    id: int
    name: str
    sku: str
    unit: str
    last_received_date: date | None  # most recent batch, if any


class InventorySearchResult(BaseModel):
    id: int
    name: str
    unit: str
    quantity: float  # total recorded quantity across all batches

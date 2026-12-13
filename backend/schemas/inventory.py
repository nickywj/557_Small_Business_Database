from pydantic import BaseModel, ConfigDict


class InventoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    product_id: int
    sku: str
    product_name: str
    unit: str
    quantity: float
    minimum_quantity: float
from pydantic import BaseModel


class InventorySearchResult(BaseModel):
    id: int
    name: str
    unit: str
    quantity: float  # total recorded quantity across all batches

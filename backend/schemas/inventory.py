from pydantic import BaseModel, ConfigDict


class InventoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    product_id: int
    sku: str
    product_name: str
    unit: str
    quantity: float
    minimum_quantity: float
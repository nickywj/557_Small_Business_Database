from pydantic import BaseModel


class InventorySearchResult(BaseModel):
    id: int
    name: str
    unit: str
    quantity: float  # total recorded quantity across all batches

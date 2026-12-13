from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, Field, field_validator, model_validator


class SupplierOption(BaseModel):
    id: int
    name: str


class DeliveryProductOption(BaseModel):
    """A search result for the 'add item' dropdown."""
    id: int
    name: str
    sku: str
    unit: str
    quantity: float                      # currently on hand (all batches)
    expected_shelf_life_days: int | None
    supplier_unit_cost: float | None     # usual price from this supplier, if known


class DeliveryItemCreate(BaseModel):
    product_id: int
    quantity: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    unit_cost: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    expiration_date: date | None = None
    storage_location: str | None = Field(default=None, max_length=100)

    @field_validator("storage_location")
    @classmethod
    def blank_to_none(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        return value or None


class DeliveryCreate(BaseModel):
    supplier_id: int
    received_date: date | None = None    # defaults to today on the server
    items: list[DeliveryItemCreate] = Field(min_length=1, max_length=200)

    @model_validator(mode="after")
    def check_dates(self):
        received = self.received_date or date.today()
        if received > date.today():
            raise ValueError("Received date cannot be in the future.")
        for item in self.items:
            if item.expiration_date and item.expiration_date < received:
                raise ValueError("Expiration date cannot be before the received date.")
        return self


class DeliveryItemLogged(BaseModel):
    order_item_id: int
    batch_id: int
    product_id: int
    product_name: str
    unit: str
    quantity: float
    unit_cost: float
    expiration_date: date | None
    storage_location: str | None
    new_quantity_on_hand: float


class DeliveryLogged(BaseModel):
    ord_id: int
    supplier_id: int
    supplier_name: str
    purchase_date: datetime
    received_date: date
    ord_status: str
    items: list[DeliveryItemLogged]

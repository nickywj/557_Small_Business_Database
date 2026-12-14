from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, field_validator

WASTE_REASONS = [
    "Not specified",
    "Spoiled",
    "Expired",
    "Dropped / Spilled",
    "Prep Error",
    "Customer Return",
    "Other",
]


class WasteProductOption(BaseModel):
    id: int
    name: str
    sku: str
    unit: str                      # the product's own unit, e.g. "lb", "gallon", "head"
    ounces_per_unit: float | None  # None = cannot be entered in ounces (count units)
    ounce_label: str | None        # "oz" (weight) or "fl oz" (volume)


class WasteItemIn(BaseModel):
    product_id: int
    quantity: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    # "oz" = the amount is in (fluid) ounces; "unit" = in the product's own unit
    entered_unit: Literal["oz", "unit"] = "oz"
    reason: str = Field(default="Not specified", max_length=100)

    @field_validator("reason")
    @classmethod
    def known_reason(cls, value: str) -> str:
        value = value.strip() or "Not specified"
        if value not in WASTE_REASONS:
            raise ValueError(f"Reason must be one of: {', '.join(WASTE_REASONS)}")
        return value


class WasteLogCreate(BaseModel):
    items: list[WasteItemIn] = Field(min_length=1, max_length=100)


class WasteRecordOut(BaseModel):
    waste_id: int
    waste_date: datetime
    product_id: int
    product_name: str
    unit: str
    quantity_wasted: float  # in the product's unit
    waste_cost: float
    waste_reason: str
    notes: str | None       # e.g. "Entered as 8 oz"
    reported_by: int
    reported_by_name: str


class WasteLogResult(BaseModel):
    records: list[WasteRecordOut]


class WastePage(BaseModel):
    records: list[WasteRecordOut]
    total_count: int     # matching the filters (all pages)
    total_cost: float    # matching the filters (all pages)


class WasteReporter(BaseModel):
    id: int
    name: str
    role: str

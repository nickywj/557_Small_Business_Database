from pydantic import BaseModel, ConfigDict, Field


class ProductCreate(BaseModel):
    category_id: int
    sku: str = Field(min_length=1, max_length=50)
    product_name: str = Field(min_length=1, max_length=150)
    unit: str = Field(min_length=1, max_length=30)
    minimum_quantity: float = Field(default=0, ge=0)
    expected_shelf_life_days: int | None = Field(default=None, gt=0)

class ProductUpdate(BaseModel):
    category_id: int | None = None
    sku: str | None = Field(default=None, min_length=1, max_length=50)
    product_name: str | None = Field(default=None, min_length=1, max_length=150)
    unit: str | None = Field(default=None, min_length=1, max_length=30)
    minimum_quantity: float | None = Field(default=None, ge=0)
    expected_shelf_life_days: int | None = Field(default=None, gt=0)

class ProductDetails(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    product_id: int
    category_id: int
    sku: str
    product_name: str
    unit: str
    minimum_quantity: float
    expected_shelf_life_days: int | None
    is_active: bool

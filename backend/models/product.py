from sqlalchemy import Boolean, Column, Integer, Numeric, String
from database import Base


class Product(Base):
    __tablename__ = "products"
    product_id = Column(Integer, primary_key=True, autoincrement=True)
    category_id = Column(Integer, nullable=False)
    sku = Column(String(50), unique=True, nullable=False)
    product_name = Column(String(150), nullable=False)
    unit = Column(String(30), nullable=False)
    minimum_quantity = Column(Numeric(10, 2), nullable=False, default=0)
    expected_shelf_life_days = Column(Integer, nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)
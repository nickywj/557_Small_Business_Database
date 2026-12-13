from sqlalchemy import Column, Date, ForeignKey, Integer, Numeric, String
from database import Base


class Product(Base):
    __tablename__ = "products"
    product_id = Column(Integer, primary_key=True, autoincrement=True)
    category_id = Column(Integer, nullable=False)
    sku = Column(String(50), unique=True, nullable=False)
    product_name = Column(String(150), nullable=False)
    unit = Column(String(30), nullable=False)
    minimum_quantity = Column(Numeric(10, 2), nullable=False, default=0)
    is_active = Column(Integer, nullable=False, default=1)


class InventoryBatch(Base):
    __tablename__ = "inventorybatches"
    batch_id = Column(Integer, primary_key=True, autoincrement=True)
    product_id = Column(Integer, ForeignKey("products.product_id"), nullable=False)
    quantity_received = Column(Numeric(10, 2), nullable=False)
    quantity_remaining = Column(Numeric(10, 2), nullable=False)
    received_date = Column(Date, nullable=False)
    expiration_date = Column(Date)

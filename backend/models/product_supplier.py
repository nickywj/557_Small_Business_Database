from sqlalchemy import Column, Integer, Numeric
from database import Base


class ProductSupplier(Base):
    __tablename__ = "productsuppliers"
    product_id = Column(Integer, primary_key=True)
    supplier_id = Column(Integer, primary_key=True)
    unit_cost = Column(Numeric(10, 2), nullable=True)
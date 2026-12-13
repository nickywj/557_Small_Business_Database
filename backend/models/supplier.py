from sqlalchemy import Column, ForeignKey, Integer, Numeric, String
from database import Base


class Supplier(Base):
    __tablename__ = "suppliers"
    supplier_id = Column(Integer, primary_key=True, autoincrement=True)
    supplier_name = Column(String(150), nullable=False)
    phone = Column(String(30), nullable=True)
    email = Column(String(150), nullable=True)


class ProductSupplier(Base):
    """Which suppliers carry which products, and the usual price."""
    __tablename__ = "productsuppliers"
    product_id = Column(Integer, ForeignKey("products.product_id"), primary_key=True)
    supplier_id = Column(Integer, ForeignKey("suppliers.supplier_id"), primary_key=True)
    unit_cost = Column(Numeric(10, 2), nullable=True)

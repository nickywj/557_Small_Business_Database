from sqlalchemy import Column, DateTime, ForeignKey, Integer, Numeric, String
from database import Base


class PurchaseOrder(Base):
    """One order/delivery from a supplier. Items delivered together share an ord_id."""
    __tablename__ = "purchaseorders"
    ord_id = Column(Integer, primary_key=True, autoincrement=True)
    supplier_id = Column(Integer, ForeignKey("suppliers.supplier_id"), nullable=False)
    purchase_date = Column(DateTime, nullable=False)
    # DB check constraint: Ordered, In-Transit, Delivered, Pending, Received
    ord_status = Column(String(45), nullable=False, default="Pending")


class PurchaseOrderItem(Base):
    __tablename__ = "purchaseorderitems"
    order_item_id = Column(Integer, primary_key=True, autoincrement=True)
    ord_id = Column(Integer, ForeignKey("purchaseorders.ord_id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.product_id"), nullable=False)
    quantity = Column(Numeric(10, 2), nullable=False)
    unit_price = Column(Numeric(10, 2), nullable=False)

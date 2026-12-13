from sqlalchemy import Column, Integer, Numeric
from database import Base


class PurchaseOrderItem(Base):
    __tablename__ = "purchaseorderitems"
    order_item_id = Column(Integer, primary_key=True, autoincrement=True)
    ord_id = Column(Integer, nullable=False)
    product_id = Column(Integer, nullable=False)
    quantity = Column(Numeric(10, 2), nullable=False)
    unit_price = Column(Numeric(10, 2), nullable=False)
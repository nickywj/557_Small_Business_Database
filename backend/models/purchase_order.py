from sqlalchemy import Column, DateTime, Integer, String
from database import Base


class PurchaseOrder(Base):
    __tablename__ = "purchaseorders"
    ord_id = Column(Integer, primary_key=True, autoincrement=True)
    supplier_id = Column(Integer, nullable=False)
    purchase_date = Column(DateTime, nullable=False)
    ord_status = Column(String(45), nullable=False, default="Pending")
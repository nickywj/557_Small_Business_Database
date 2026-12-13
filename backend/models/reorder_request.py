from sqlalchemy import Column, DateTime, Integer, Numeric, String
from sqlalchemy.sql import func
from database import Base


class ReorderRequest(Base):
    __tablename__ = "reorderrequest"
    request_id = Column(Integer, primary_key=True, autoincrement=True)
    product_id = Column(Integer, nullable=False)
    requested_by = Column(Integer, nullable=False)
    quantity_requested = Column(Numeric(10, 2), nullable=False)
    request_date = Column(DateTime, nullable=False, server_default=func.now())
    needed_by_date = Column(DateTime, nullable=False)
    request_status = Column(String(45), nullable=False, default="Pending")
    approved_by = Column(Integer, nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
from sqlalchemy import Column, DateTime, ForeignKey, Integer, Numeric, String
from sqlalchemy.sql import func
from database import Base


class WasteRecord(Base):
    """Logged waste. For tracking only: it does NOT change inventory quantities."""
    __tablename__ = "wasterecords"
    waste_id = Column(Integer, primary_key=True, autoincrement=True)
    batch_id = Column(Integer, ForeignKey("inventorybatches.batch_id"), nullable=False)
    reported_by = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    quantity_wasted = Column(Numeric(10, 2), nullable=False)  # in the product's own unit
    waste_reason = Column(String(100), nullable=False)
    waste_date = Column(DateTime, nullable=False, server_default=func.now())
    waste_cost = Column(Numeric(10, 2), nullable=False)
    notes = Column(String(255), nullable=True)

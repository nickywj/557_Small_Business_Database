from sqlalchemy import Column, DateTime, Integer, Numeric, String
from sqlalchemy.sql import func

from database import Base


class StockMovement(Base):
    __tablename__ = "stockmovement"
    movement_id = Column(Integer, primary_key=True, autoincrement=True)
    batch_id = Column(Integer, nullable=False)
    user_id = Column(Integer, nullable=False)
    movement_type = Column(String(30), nullable=False)
    quantity_change = Column(Numeric(10, 2), nullable=False)
    movement_date = Column(DateTime, nullable=False, server_default=func.now())
    notes = Column(String(255), nullable=True)
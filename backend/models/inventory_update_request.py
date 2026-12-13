from sqlalchemy import Column, DateTime, ForeignKey, Integer, Numeric, String
from sqlalchemy.sql import func
from database import Base


class InventoryUpdateRequest(Base):
    """An employee's stock count waiting for manager approval.

    Stored in the existing `reorderrequest` table (formerly reorder requests):
      quantity_requested -> the new on-hand quantity the employee counted
      needed_by_date     -> NOT NULL in the schema; set to the submit time
      request_status     -> 'Pending' until approved ('Approved'); denied rows are deleted
    """
    __tablename__ = "reorderrequest"
    request_id = Column(Integer, primary_key=True, autoincrement=True)
    product_id = Column(Integer, ForeignKey("products.product_id"), nullable=False)
    requested_by = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    quantity_requested = Column(Numeric(10, 2), nullable=False)
    request_date = Column(DateTime, nullable=False, server_default=func.now())
    needed_by_date = Column(DateTime, nullable=False)
    request_status = Column(String(45), nullable=False, default="Pending")
    approved_by = Column(Integer, ForeignKey("users.user_id"), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)

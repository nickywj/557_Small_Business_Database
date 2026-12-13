from sqlalchemy import Column, Date, ForeignKey, Integer, Numeric, String
from database import Base


class InventoryBatch(Base):
    __tablename__ = "inventorybatches"
    batch_id = Column(Integer, primary_key=True, autoincrement=True)
    product_id = Column(Integer, ForeignKey("products.product_id"), nullable=False)
    quantity_received = Column(Numeric(10, 2), nullable=False)
    quantity_remaining = Column(Numeric(10, 2), nullable=False)
    received_date = Column(Date, nullable=False)
    expiration_date = Column(Date, nullable=True)
    unit_cost = Column(Numeric(10, 2), nullable=False)
    order_item_id = Column(Integer, ForeignKey("purchaseorderitems.order_item_id"), nullable=True)
    storage_location = Column(String(100), nullable=True)

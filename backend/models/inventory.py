# Product and InventoryBatch each have exactly one definition, in
# models/product.py and models/inventory_batch.py. Defining them a second time
# on the same Base makes SQLAlchemy refuse to start ("Table 'products' is
# already defined"). This module only re-exports them so older imports such as
# `from models.inventory import Product` keep working.
from models.inventory_batch import InventoryBatch
from models.product import Product

__all__ = ["InventoryBatch", "Product"]

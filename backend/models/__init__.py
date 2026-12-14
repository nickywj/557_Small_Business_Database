# Import every model once so SQLAlchemy can resolve the string ForeignKeys
# (e.g. "purchaseorderitems.order_item_id") no matter which module loads first.
from models.user import User  # noqa: F401
from models.product import Product  # noqa: F401
from models.inventory_batch import InventoryBatch  # noqa: F401
from models.supplier import ProductSupplier, Supplier  # noqa: F401
from models.purchase_order import PurchaseOrder, PurchaseOrderItem  # noqa: F401
from models.stock_movement import StockMovement  # noqa: F401
from models.inventory_update_request import InventoryUpdateRequest  # noqa: F401
from models.waste_record import WasteRecord  # noqa: F401

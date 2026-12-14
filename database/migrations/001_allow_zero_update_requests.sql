-- Reorder requests are now inventory update requests: quantity_requested holds
-- the new on-hand count, and an employee must be able to report 0 (ran out).
-- The original CHECK required > 0. Run once on each teammate's local database.
USE restaurant_inventory;

ALTER TABLE reorderrequest DROP CHECK reorderrequest_chk_1;
ALTER TABLE reorderrequest
  ADD CONSTRAINT reorderrequest_chk_1 CHECK (quantity_requested >= 0);

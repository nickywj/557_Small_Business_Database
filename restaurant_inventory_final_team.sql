CREATE DATABASE  IF NOT EXISTS `restaurant_inventory` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `restaurant_inventory`;
-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: restaurant_inventory
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `category_id` int NOT NULL AUTO_INCREMENT,
  `category_name` varchar(100) NOT NULL,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `category_name` (`category_name`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (13,'Beverages'),(1,'Dairy'),(12,'Dry Goods'),(14,'Frozen Foods'),(3,'Meat'),(2,'Produce'),(11,'Seafood');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inventorybatches`
--

DROP TABLE IF EXISTS `inventorybatches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inventorybatches` (
  `batch_id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `quantity_received` decimal(10,2) NOT NULL,
  `quantity_remaining` decimal(10,2) NOT NULL,
  `received_date` date NOT NULL,
  `expiration_date` date DEFAULT NULL,
  `unit_cost` decimal(10,2) NOT NULL,
  `order_item_id` int DEFAULT NULL,
  `storage_location` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`batch_id`),
  KEY `product_id` (`product_id`),
  KEY `fk_batch_order_item` (`order_item_id`),
  KEY `idx_expiration_date` (`expiration_date`),
  CONSTRAINT `fk_batch_order_item` FOREIGN KEY (`order_item_id`) REFERENCES `purchaseorderitems` (`order_item_id`),
  CONSTRAINT `inventorybatches_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`product_id`),
  CONSTRAINT `inventorybatches_chk_1` CHECK ((`quantity_received` > 0)),
  CONSTRAINT `inventorybatches_chk_2` CHECK ((`quantity_remaining` >= 0)),
  CONSTRAINT `inventorybatches_chk_3` CHECK ((`quantity_remaining` <= `quantity_received`)),
  CONSTRAINT `inventorybatches_chk_4` CHECK ((`unit_cost` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inventorybatches`
--

LOCK TABLES `inventorybatches` WRITE;
/*!40000 ALTER TABLE `inventorybatches` DISABLE KEYS */;
INSERT INTO `inventorybatches` VALUES (1,1,30.00,30.00,'2026-10-27','2026-11-03',2.50,NULL,NULL),(2,2,50.00,45.00,'2026-10-27','2026-11-01',1.20,NULL,NULL),(3,3,40.00,40.00,'2026-10-27','2026-10-30',4.75,NULL,NULL),(4,1,40.00,40.00,'2026-11-09','2026-11-16',4.25,1,'Refrigerator'),(5,4,20.00,20.00,'2026-11-09','2026-11-19',3.10,2,'Refrigerator'),(6,2,50.00,50.00,'2026-11-09','2026-11-14',1.40,3,'Produce Storage'),(7,6,30.00,30.00,'2026-11-09','2026-11-16',1.85,4,'Produce Storage'),(8,7,40.00,40.00,'2026-11-09','2026-12-09',0.85,5,'Produce Storage'),(9,3,35.00,35.00,'2026-11-09','2026-11-12',4.80,6,'Refrigerator'),(10,8,30.00,30.00,'2026-11-09','2026-11-11',5.25,7,'Refrigerator'),(11,9,25.00,25.00,'2026-11-09','2026-11-11',9.75,8,'Refrigerator'),(12,5,20.00,20.00,'2026-11-09','2026-11-30',3.75,9,'Refrigerator'),(13,10,50.00,50.00,'2026-11-09','2027-11-09',1.25,10,'Dry Storage'),(14,11,40.00,40.00,'2026-11-09','2027-05-08',0.65,11,'Dry Storage'),(15,13,30.00,30.00,'2026-11-09','2027-05-08',1.80,12,'Freezer'),(16,12,20.00,20.00,'2026-11-09','2026-11-19',5.50,13,'Beverage Storage'),(17,1,30.00,30.00,'2026-11-09','2026-11-16',4.25,14,'Refrigerator');
/*!40000 ALTER TABLE `inventorybatches` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `trg_validate_batch_insert` BEFORE INSERT ON `inventorybatches` FOR EACH ROW BEGIN
    IF NEW.expiration_date IS NOT NULL
       AND NEW.expiration_date < NEW.received_date THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 
            'Expiration date cannot be before received date';
    END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `trg_validate_batch_update` BEFORE UPDATE ON `inventorybatches` FOR EACH ROW BEGIN
    IF NEW.expiration_date IS NOT NULL
       AND NEW.expiration_date < NEW.received_date THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT =
            'Expiration date cannot be before received date';
    END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `product_id` int NOT NULL AUTO_INCREMENT,
  `category_id` int NOT NULL,
  `sku` varchar(50) NOT NULL,
  `product_name` varchar(150) NOT NULL,
  `unit` varchar(30) NOT NULL,
  `minimum_quantity` decimal(10,2) NOT NULL DEFAULT '0.00',
  `expected_shelf_life_days` int DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`product_id`),
  UNIQUE KEY `sku` (`sku`),
  KEY `category_id` (`category_id`),
  KEY `idx_product_name` (`product_name`),
  CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`),
  CONSTRAINT `products_chk_1` CHECK ((`minimum_quantity` >= 0)),
  CONSTRAINT `products_chk_2` CHECK (((`expected_shelf_life_days` is null) or (`expected_shelf_life_days` > 0)))
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,1,'DAI001','Whole Milk','cartons',10.00,7,1),(2,2,'PRO001','Tomatoes','lbs',15.00,5,1),(3,3,'MEA001','Chicken Breast','lbs',20.00,3,1),(4,1,'DAI002','Heavy Cream','quart',6.00,10,1),(5,1,'DAI003','Mozzarella Cheese','lb',10.00,21,1),(6,2,'PRO002','Romaine Lettuce','head',12.00,7,1),(7,2,'PRO003','Yellow Onions','lb',15.00,30,1),(8,3,'MEA002','Ground Beef','lb',15.00,2,1),(9,11,'SEA001','Atlantic Salmon','lb',10.00,2,1),(10,12,'DRY001','Penne Pasta','lb',20.00,365,1),(11,12,'DRY002','All-Purpose Flour','lb',25.00,180,1),(12,13,'BEV001','Orange Juice','gallon',6.00,10,1),(13,14,'FRO001','Frozen French Fries','lb',20.00,180,1);
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `productsuppliers`
--

DROP TABLE IF EXISTS `productsuppliers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `productsuppliers` (
  `product_id` int NOT NULL,
  `supplier_id` int NOT NULL,
  `unit_cost` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`product_id`,`supplier_id`),
  KEY `supplier_id` (`supplier_id`),
  CONSTRAINT `productsuppliers_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`product_id`),
  CONSTRAINT `productsuppliers_ibfk_2` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`supplier_id`),
  CONSTRAINT `productsuppliers_chk_1` CHECK ((`unit_cost` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `productsuppliers`
--

LOCK TABLES `productsuppliers` WRITE;
/*!40000 ALTER TABLE `productsuppliers` DISABLE KEYS */;
INSERT INTO `productsuppliers` VALUES (1,2,4.25),(2,3,1.40),(2,6,1.55),(3,4,4.80),(3,6,5.10),(4,2,3.10),(5,6,3.75),(6,3,1.85),(7,3,0.85),(8,4,5.25),(9,5,9.75),(10,6,1.25),(11,6,0.65),(12,2,5.50),(13,6,1.80);
/*!40000 ALTER TABLE `productsuppliers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchaseorderitems`
--

DROP TABLE IF EXISTS `purchaseorderitems`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchaseorderitems` (
  `order_item_id` int NOT NULL AUTO_INCREMENT,
  `ord_id` int NOT NULL,
  `product_id` int NOT NULL,
  `quantity` decimal(10,2) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`order_item_id`),
  KEY `ord_id` (`ord_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `purchaseorderitems_ibfk_1` FOREIGN KEY (`ord_id`) REFERENCES `purchaseorders` (`ord_id`),
  CONSTRAINT `purchaseorderitems_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`product_id`),
  CONSTRAINT `purchaseorderitems_chk_1` CHECK ((`quantity` > 0)),
  CONSTRAINT `purchaseorderitems_chk_2` CHECK ((`unit_price` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchaseorderitems`
--

LOCK TABLES `purchaseorderitems` WRITE;
/*!40000 ALTER TABLE `purchaseorderitems` DISABLE KEYS */;
INSERT INTO `purchaseorderitems` VALUES (1,1,1,40.00,4.25),(2,1,4,20.00,3.10),(3,2,2,50.00,1.40),(4,2,6,30.00,1.85),(5,2,7,40.00,0.85),(6,3,3,35.00,4.80),(7,3,8,30.00,5.25),(8,4,9,25.00,9.75),(9,5,5,20.00,3.75),(10,5,10,50.00,1.25),(11,5,11,40.00,0.65),(12,5,13,30.00,1.80),(13,6,12,20.00,5.50),(14,6,1,30.00,4.25);
/*!40000 ALTER TABLE `purchaseorderitems` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchaseorders`
--

DROP TABLE IF EXISTS `purchaseorders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchaseorders` (
  `ord_id` int NOT NULL AUTO_INCREMENT,
  `supplier_id` int NOT NULL,
  `purchase_date` datetime NOT NULL,
  `ord_status` varchar(45) NOT NULL DEFAULT 'Pending',
  PRIMARY KEY (`ord_id`),
  KEY `supplier_id` (`supplier_id`),
  CONSTRAINT `purchaseorders_ibfk_1` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`supplier_id`),
  CONSTRAINT `chk_order_status` CHECK ((`ord_status` in (_utf8mb4'Ordered',_utf8mb4'In-Transit',_utf8mb4'Delivered',_utf8mb4'Pending',_utf8mb4'Received')))
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchaseorders`
--

LOCK TABLES `purchaseorders` WRITE;
/*!40000 ALTER TABLE `purchaseorders` DISABLE KEYS */;
INSERT INTO `purchaseorders` VALUES (1,2,'2026-11-01 09:00:00','Received'),(2,3,'2026-11-02 10:30:00','Received'),(3,4,'2026-11-03 08:45:00','Received'),(4,5,'2026-11-04 11:00:00','Received'),(5,6,'2026-11-05 14:15:00','Received'),(6,2,'2026-11-06 09:30:00','Received'),(7,2,'2026-11-01 09:00:00','Pending'),(8,3,'2026-11-02 10:30:00','Pending'),(9,4,'2026-11-03 08:45:00','Pending'),(10,5,'2026-11-04 11:00:00','Pending'),(11,6,'2026-11-05 14:15:00','Pending'),(12,2,'2026-11-06 09:30:00','Pending');
/*!40000 ALTER TABLE `purchaseorders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reorderrequest`
--

DROP TABLE IF EXISTS `reorderrequest`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reorderrequest` (
  `request_id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `requested_by` int NOT NULL,
  `quantity_requested` decimal(10,2) NOT NULL,
  `request_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `needed_by_date` datetime NOT NULL,
  `request_status` varchar(45) NOT NULL DEFAULT 'Pending',
  `approved_by` int DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`request_id`),
  KEY `reorderrequest_ibfk_1` (`product_id`),
  KEY `reorderrequest_ibfk_2` (`requested_by`),
  KEY `reorderrequest_ibfk_3` (`approved_by`),
  KEY `idx_reorder_status_date` (`request_status`,`needed_by_date`),
  CONSTRAINT `reorderrequest_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`product_id`) ON UPDATE CASCADE,
  CONSTRAINT `reorderrequest_ibfk_2` FOREIGN KEY (`requested_by`) REFERENCES `users` (`user_id`) ON UPDATE CASCADE,
  CONSTRAINT `reorderrequest_ibfk_3` FOREIGN KEY (`approved_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_request_status` CHECK ((`request_status` in (_utf8mb4'Pending',_utf8mb4'Approved',_utf8mb4'Rejected'))),
  CONSTRAINT `reorderrequest_chk_1` CHECK ((`quantity_requested` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reorderrequest`
--

LOCK TABLES `reorderrequest` WRITE;
/*!40000 ALTER TABLE `reorderrequest` DISABLE KEYS */;
INSERT INTO `reorderrequest` VALUES (1,3,4,25.00,'2026-11-09 08:00:00','2026-11-11 08:00:00','Approved',2,'2026-11-09 17:14:22'),(2,2,5,30.00,'2026-11-09 08:30:00','2026-11-11 08:00:00','Rejected',1,'2026-11-09 17:15:18'),(3,1,6,20.00,'2026-11-09 09:00:00','2026-11-12 08:00:00','Pending',NULL,NULL),(4,9,4,15.00,'2026-11-09 09:30:00','2026-11-12 08:00:00','Pending',NULL,NULL),(5,6,5,25.00,'2026-11-07 10:00:00','2026-11-10 08:00:00','Approved',2,'2026-11-07 11:00:00'),(6,8,4,20.00,'2026-11-07 11:00:00','2026-11-11 08:00:00','Approved',3,'2026-11-07 12:00:00'),(7,4,6,15.00,'2026-11-08 09:00:00','2026-11-12 08:00:00','Approved',1,'2026-11-08 10:00:00'),(8,13,5,50.00,'2026-11-08 10:00:00','2026-11-13 08:00:00','Rejected',2,'2026-11-08 11:00:00');
/*!40000 ALTER TABLE `reorderrequest` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stockmovement`
--

DROP TABLE IF EXISTS `stockmovement`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stockmovement` (
  `movement_id` int NOT NULL AUTO_INCREMENT,
  `batch_id` int NOT NULL,
  `user_id` int NOT NULL,
  `movement_type` varchar(30) NOT NULL,
  `quantity_change` decimal(10,2) NOT NULL,
  `movement_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `notes` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`movement_id`),
  KEY `batch_id` (`batch_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `stockmovement_ibfk_1` FOREIGN KEY (`batch_id`) REFERENCES `inventorybatches` (`batch_id`),
  CONSTRAINT `stockmovement_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `chk_movement_direction` CHECK ((((`movement_type` = _utf8mb4'Waste') and (`quantity_change` < 0)) or ((`movement_type` = _utf8mb4'Received') and (`quantity_change` > 0)) or ((`movement_type` in (_utf8mb4'Adjustment',_utf8mb4'Transfer')) and (`quantity_change` <> 0)))),
  CONSTRAINT `chk_movement_type` CHECK ((`movement_type` in (_utf8mb4'Received',_utf8mb4'Waste',_utf8mb4'Adjustment',_utf8mb4'Transfer'))),
  CONSTRAINT `chk_quantity_change` CHECK ((`quantity_change` <> 0))
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stockmovement`
--

LOCK TABLES `stockmovement` WRITE;
/*!40000 ALTER TABLE `stockmovement` DISABLE KEYS */;
INSERT INTO `stockmovement` VALUES (1,4,2,'Received',40.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(2,5,2,'Received',20.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(3,6,2,'Received',50.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(4,7,2,'Received',30.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(5,8,2,'Received',40.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(6,9,2,'Received',35.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(7,10,2,'Received',30.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(8,11,2,'Received',25.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(9,12,2,'Received',20.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(10,13,2,'Received',50.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(11,14,2,'Received',40.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(12,15,2,'Received',30.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(13,16,2,'Received',20.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(14,17,2,'Received',30.00,'2026-11-09 10:00:00','Initial receipt from purchase order'),(16,2,4,'Waste',-5.00,'2026-11-09 17:00:21','Waste recorded: Expired');
/*!40000 ALTER TABLE `stockmovement` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `suppliers`
--

DROP TABLE IF EXISTS `suppliers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `suppliers` (
  `supplier_id` int NOT NULL AUTO_INCREMENT,
  `supplier_name` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`supplier_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `suppliers`
--

LOCK TABLES `suppliers` WRITE;
/*!40000 ALTER TABLE `suppliers` DISABLE KEYS */;
INSERT INTO `suppliers` VALUES (1,'Fresh Foods Distributor','414-555-0101','ffdistr@gmail.com'),(2,'Lakefront Food Distributors','414-555-0101','orders@lakefront.example'),(3,'Fresh Valley Produce','414-555-0102','sales@freshvalley.example'),(4,'Midwest Meat Supply','414-555-0103','orders@midwestmeat.example'),(5,'Great Lakes Seafood Co.','414-555-0104','sales@greatlakesseafood.example'),(6,'Metro Restaurant Wholesale','414-555-0105','orders@metrowholesale.example');
/*!40000 ALTER TABLE `suppliers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `user_role` varchar(45) NOT NULL DEFAULT 'Employee',
  `account_status` varchar(45) NOT NULL DEFAULT 'Pending',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`),
  CONSTRAINT `chk_account_status` CHECK ((`account_status` in (_utf8mb4'Pending',_utf8mb4'Active',_utf8mb4'Inactive'))),
  CONSTRAINT `chk_user_role` CHECK ((`user_role` in (_utf8mb4'Owner',_utf8mb4'Manager',_utf8mb4'Employee')))
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Robert','Mitchell','robert.mitchell@restaurant.example','$2b$12$E1T3AGGmbZoeAASkyJaL5OH8sPwtMHykiVZjx/o2Pq4ODUHXL1xeC','Owner','Active'),(2,'Michael','Anderson','michael.anderson@restaurant.example','$2b$12$zy1LLpKyHzAsNk5CocZq7eMh/PGS0LIKkqUcNwGz0HbiGxJq.FGEy','Manager','Active'),(3,'Jessica','Martinez','jessica.martinez@restaurant.example','$2b$12$Qq9ADft6srjsCDVE5EOuuukKjRDhTnnTYW5PMX1eNI01EKRIU0IKC','Manager','Active'),(4,'Emily','Thompson','emily.thompson@restaurant.example','$2b$12$NVl7prsG0EGm7rX5SzE7we9MZjCb/SQpHKMl8hcL9KK8EvRom65K2','Employee','Active'),(5,'Daniel','Rodriguez','daniel.rodriguez@restaurant.example','$2b$12$lEnZ9BcYTDcju5vAnjs1u.rzR2LPm4g2atTOP0Alonu/15a5OnxyK','Employee','Active'),(6,'Samantha','Wilson','samantha.wilson@restaurant.example','$2b$12$FZffHiOQtjEvyepModnime7DGlpFBgVnAPB/HLO4oyGMuKDAxMyoe','Employee','Active');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_current_inventory`
--

DROP TABLE IF EXISTS `vw_current_inventory`;
/*!50001 DROP VIEW IF EXISTS `vw_current_inventory`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_current_inventory` AS SELECT 
 1 AS `product_id`,
 1 AS `sku`,
 1 AS `product_name`,
 1 AS `unit`,
 1 AS `minimum_quantity`,
 1 AS `current_quantity`,
 1 AS `stock_status`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_expiring_inventory`
--

DROP TABLE IF EXISTS `vw_expiring_inventory`;
/*!50001 DROP VIEW IF EXISTS `vw_expiring_inventory`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_expiring_inventory` AS SELECT 
 1 AS `batch_id`,
 1 AS `product_id`,
 1 AS `product_name`,
 1 AS `quantity_remaining`,
 1 AS `unit`,
 1 AS `expiration_date`,
 1 AS `storage_location`,
 1 AS `days_until_expiration`,
 1 AS `expiration_status`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_pending_reorders`
--

DROP TABLE IF EXISTS `vw_pending_reorders`;
/*!50001 DROP VIEW IF EXISTS `vw_pending_reorders`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_pending_reorders` AS SELECT 
 1 AS `request_id`,
 1 AS `product_id`,
 1 AS `product_name`,
 1 AS `quantity_requested`,
 1 AS `unit`,
 1 AS `requested_by`,
 1 AS `request_date`,
 1 AS `needed_by_date`,
 1 AS `request_status`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_waste_summary`
--

DROP TABLE IF EXISTS `vw_waste_summary`;
/*!50001 DROP VIEW IF EXISTS `vw_waste_summary`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_waste_summary` AS SELECT 
 1 AS `product_id`,
 1 AS `product_name`,
 1 AS `unit`,
 1 AS `total_waste_incidents`,
 1 AS `total_quantity_wasted`,
 1 AS `total_waste_cost`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `wasterecords`
--

DROP TABLE IF EXISTS `wasterecords`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wasterecords` (
  `waste_id` int NOT NULL AUTO_INCREMENT,
  `batch_id` int NOT NULL,
  `reported_by` int NOT NULL,
  `quantity_wasted` decimal(10,2) NOT NULL,
  `waste_reason` varchar(100) NOT NULL,
  `waste_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `waste_cost` decimal(10,2) NOT NULL,
  `notes` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`waste_id`),
  KEY `batch_id` (`batch_id`),
  KEY `reported_by` (`reported_by`),
  KEY `idx_waste_date` (`waste_date`),
  CONSTRAINT `wasterecords_ibfk_1` FOREIGN KEY (`batch_id`) REFERENCES `inventorybatches` (`batch_id`),
  CONSTRAINT `wasterecords_ibfk_2` FOREIGN KEY (`reported_by`) REFERENCES `users` (`user_id`),
  CONSTRAINT `chk_waste_cost` CHECK ((`waste_cost` >= 0)),
  CONSTRAINT `chk_waste_quantity` CHECK ((`quantity_wasted` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wasterecords`
--

LOCK TABLES `wasterecords` WRITE;
/*!40000 ALTER TABLE `wasterecords` DISABLE KEYS */;
INSERT INTO `wasterecords` VALUES (1,2,4,5.00,'Expired','2026-11-09 17:00:21',6.00,'Tomatoes discarded after expiration date');
/*!40000 ALTER TABLE `wasterecords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'restaurant_inventory'
--
/*!50003 DROP FUNCTION IF EXISTS `GetInventoryValue` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE  FUNCTION `GetInventoryValue`(p_product_id INT) RETURNS decimal(20,2)
    READS SQL DATA
BEGIN
    DECLARE total_value DECIMAL(20,2);

    SELECT COALESCE(SUM(quantity_remaining * unit_cost), 0)
    INTO total_value
    FROM inventorybatches
    WHERE product_id = p_product_id;

    RETURN total_value;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `GenerateReorderRecommendations` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE  PROCEDURE `GenerateReorderRecommendations`()
BEGIN
    DECLARE done INT DEFAULT 0;
    DECLARE v_product_id INT;
    DECLARE v_product_name VARCHAR(150);
    DECLARE v_current_quantity DECIMAL(20,2);
    DECLARE v_minimum_quantity DECIMAL(10,2);

    DECLARE inventory_cursor CURSOR FOR
        SELECT product_id, product_name,
               current_quantity, minimum_quantity
        FROM vw_current_inventory
        WHERE current_quantity <= minimum_quantity;

    DECLARE CONTINUE HANDLER FOR NOT FOUND
        SET done = 1;

    DROP TEMPORARY TABLE IF EXISTS reorder_recommendations;

    CREATE TEMPORARY TABLE reorder_recommendations (
        product_id INT,
        product_name VARCHAR(150),
        current_quantity DECIMAL(20,2),
        minimum_quantity DECIMAL(10,2),
        recommended_quantity DECIMAL(20,2)
    );

    OPEN inventory_cursor;

    read_loop: LOOP

        FETCH inventory_cursor INTO
            v_product_id,
            v_product_name,
            v_current_quantity,
            v_minimum_quantity;

        IF done = 1 THEN
            LEAVE read_loop;
        END IF;

        INSERT INTO reorder_recommendations
        VALUES (
            v_product_id,
            v_product_name,
            v_current_quantity,
            v_minimum_quantity,
            (v_minimum_quantity * 2) - v_current_quantity
        );

    END LOOP;

    CLOSE inventory_cursor;

    SELECT * FROM reorder_recommendations;

    DROP TEMPORARY TABLE reorder_recommendations;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `RecordWaste` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE  PROCEDURE `RecordWaste`(
    IN p_batch_id INT,
    IN p_user_id INT,
    IN p_quantity DECIMAL(10,2),
    IN p_reason VARCHAR(100),
    IN p_notes VARCHAR(255)
)
BEGIN
    DECLARE v_remaining DECIMAL(10,2);
    DECLARE v_unit_cost DECIMAL(10,2);
    DECLARE v_waste_cost DECIMAL(10,2);
    DECLARE v_user_count INT DEFAULT 0;
    DECLARE v_batch_count INT DEFAULT 0;
    DECLARE v_recorded_at DATETIME;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    IF p_quantity IS NULL OR p_quantity <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Waste quantity must be positive';
    END IF;

    IF p_reason IS NULL
       OR TRIM(p_reason) = '' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Waste reason is required';
    END IF;

    START TRANSACTION;

    SELECT COUNT(*)
    INTO v_user_count
    FROM users
    WHERE user_id = p_user_id
      AND account_status = 'Active';

    IF v_user_count = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'User does not exist or is inactive';
    END IF;

    SELECT COUNT(*)
    INTO v_batch_count
    FROM inventorybatches
    WHERE batch_id = p_batch_id;

    IF v_batch_count = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Inventory batch not found';
    END IF;

    SELECT quantity_remaining, unit_cost
    INTO v_remaining, v_unit_cost
    FROM inventorybatches
    WHERE batch_id = p_batch_id
    FOR UPDATE;

    IF p_quantity > v_remaining THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Insufficient inventory in batch';
    END IF;

    SET v_waste_cost = ROUND(p_quantity * v_unit_cost, 2);
    SET v_recorded_at = NOW();

    UPDATE inventorybatches
    SET quantity_remaining =
        quantity_remaining - p_quantity
    WHERE batch_id = p_batch_id;

    INSERT INTO wasterecords
    (
        batch_id,
        reported_by,
        quantity_wasted,
        waste_reason,
        waste_date,
        waste_cost,
        notes
    )
    VALUES
    (
        p_batch_id,
        p_user_id,
        p_quantity,
        p_reason,
        v_recorded_at,
        v_waste_cost,
        p_notes
    );

    INSERT INTO stockmovement
    (
        batch_id,
        user_id,
        movement_type,
        quantity_change,
        movement_date,
        notes
    )
    VALUES
    (
        p_batch_id,
        p_user_id,
        'Waste',
        -p_quantity,
        v_recorded_at,
        CONCAT('Waste recorded: ', p_reason)
    );

    COMMIT;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `ReviewReorder` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE  PROCEDURE `ReviewReorder`(
    IN p_request_id INT,
    IN p_reviewer_id INT,
    IN p_decision VARCHAR(45)
)
BEGIN
    DECLARE v_role VARCHAR(45);
    DECLARE v_status VARCHAR(45);
    DECLARE v_request_status VARCHAR(45);
    DECLARE v_request_found BOOLEAN DEFAULT TRUE;

    DECLARE CONTINUE HANDLER FOR NOT FOUND
        SET v_request_found = FALSE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    IF p_decision IS NULL
       OR p_decision NOT IN ('Approved', 'Rejected') THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Invalid decision';
    END IF;

    START TRANSACTION;

    -- Check reviewer account and permissions
    SET v_request_found = TRUE;

    SELECT user_role, account_status
    INTO v_role, v_status
    FROM users
    WHERE user_id = p_reviewer_id
    FOR UPDATE;

    IF NOT v_request_found THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Reviewer not found';
    END IF;

    IF v_status <> 'Active'
       OR v_role NOT IN ('Owner', 'Manager') THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Only active Owners or Managers can review requests';
    END IF;

    -- Lock the request and check its status
    SET v_request_found = TRUE;

    SELECT request_status
    INTO v_request_status
    FROM reorderrequest
    WHERE request_id = p_request_id
    FOR UPDATE;

    IF NOT v_request_found THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Reorder request not found';
    END IF;

    IF v_request_status <> 'Pending' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Request has already been reviewed';
    END IF;

    -- Save the decision
    UPDATE reorderrequest
    SET request_status = p_decision,
        approved_by = p_reviewer_id,
        reviewed_at = NOW()
    WHERE request_id = p_request_id;

    COMMIT;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Final view structure for view `vw_current_inventory`
--

/*!50001 DROP VIEW IF EXISTS `vw_current_inventory`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013  SQL SECURITY DEFINER */
/*!50001 VIEW `vw_current_inventory` AS select `p`.`product_id` AS `product_id`,`p`.`sku` AS `sku`,`p`.`product_name` AS `product_name`,`p`.`unit` AS `unit`,`p`.`minimum_quantity` AS `minimum_quantity`,coalesce(sum(`b`.`quantity_remaining`),0) AS `current_quantity`,(case when (coalesce(sum(`b`.`quantity_remaining`),0) <= `p`.`minimum_quantity`) then 'Low Stock' else 'In Stock' end) AS `stock_status` from (`products` `p` left join `inventorybatches` `b` on((`p`.`product_id` = `b`.`product_id`))) where (`p`.`is_active` = 1) group by `p`.`product_id`,`p`.`sku`,`p`.`product_name`,`p`.`unit`,`p`.`minimum_quantity` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_expiring_inventory`
--

/*!50001 DROP VIEW IF EXISTS `vw_expiring_inventory`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013  SQL SECURITY DEFINER */
/*!50001 VIEW `vw_expiring_inventory` AS select `b`.`batch_id` AS `batch_id`,`p`.`product_id` AS `product_id`,`p`.`product_name` AS `product_name`,`b`.`quantity_remaining` AS `quantity_remaining`,`p`.`unit` AS `unit`,`b`.`expiration_date` AS `expiration_date`,`b`.`storage_location` AS `storage_location`,(to_days(`b`.`expiration_date`) - to_days(curdate())) AS `days_until_expiration`,(case when (`b`.`expiration_date` < curdate()) then 'Expired' when (`b`.`expiration_date` = curdate()) then 'Expires Today' else 'Expiring Soon' end) AS `expiration_status` from (`inventorybatches` `b` join `products` `p` on((`b`.`product_id` = `p`.`product_id`))) where ((`b`.`quantity_remaining` > 0) and (`b`.`expiration_date` is not null) and (`b`.`expiration_date` <= (curdate() + interval 7 day)) and (`p`.`is_active` = 1)) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_pending_reorders`
--

/*!50001 DROP VIEW IF EXISTS `vw_pending_reorders`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013  SQL SECURITY DEFINER */
/*!50001 VIEW `vw_pending_reorders` AS select `r`.`request_id` AS `request_id`,`p`.`product_id` AS `product_id`,`p`.`product_name` AS `product_name`,`r`.`quantity_requested` AS `quantity_requested`,`p`.`unit` AS `unit`,concat(`u`.`first_name`,' ',`u`.`last_name`) AS `requested_by`,`r`.`request_date` AS `request_date`,`r`.`needed_by_date` AS `needed_by_date`,`r`.`request_status` AS `request_status` from ((`reorderrequest` `r` join `products` `p` on((`r`.`product_id` = `p`.`product_id`))) join `users` `u` on((`r`.`requested_by` = `u`.`user_id`))) where (`r`.`request_status` = 'Pending') */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_waste_summary`
--

/*!50001 DROP VIEW IF EXISTS `vw_waste_summary`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013  SQL SECURITY DEFINER */
/*!50001 VIEW `vw_waste_summary` AS select `p`.`product_id` AS `product_id`,`p`.`product_name` AS `product_name`,`p`.`unit` AS `unit`,count(`w`.`waste_id`) AS `total_waste_incidents`,sum(`w`.`quantity_wasted`) AS `total_quantity_wasted`,sum(`w`.`waste_cost`) AS `total_waste_cost` from ((`wasterecords` `w` join `inventorybatches` `b` on((`w`.`batch_id` = `b`.`batch_id`))) join `products` `p` on((`b`.`product_id` = `p`.`product_id`))) group by `p`.`product_id`,`p`.`product_name`,`p`.`unit` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-27 21:30:17

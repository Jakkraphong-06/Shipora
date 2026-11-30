// Shop Routes
import express from "express";
// Controllers
import {createShop,getMyShops,getShopById,updateShop,deleteShop,} from "../controllers/shops.controller.js";
// Middleware
import {createCustomer,getCustomers,getCustomerById,updateCustomer,deleteCustomer,} from "../controllers/customers.controller.js";
// Order Controllers
import {createOrder,getOrders,getOrderById,updateOrder,deleteOrder,} from "../controllers/orders.controller.js";
// Shipment Controllers
import {createShipment,getShipments,getShopShipments,getShipmentById,updateShipment,deleteShipment,}from "../controllers/shipments.controller.js";
// Tracking Event Controllers
import {createTrackingEvent,getTrackingEvents,}from "../controllers/trackingEvents.controller.js";
// Middleware
import { authenticate } from "../middleware/auth.middleware.js";
// Create Router
const router = express.Router();

// ==========================================
// SHOP MANAGEMENT
// ==========================================

// Create Shop
router.post("/", authenticate, createShop);

// Get My Shops
router.get("/", authenticate, getMyShops);

// Get Shop By ID
router.get("/:id", authenticate, getShopById);

// Update Shop
router.put("/:id", authenticate, updateShop);

// Delete Shop
router.delete("/:id", authenticate, deleteShop);

// ==========================================
// CUSTOMER MANAGEMENT
// ==========================================

// Create Customer
router.post("/:shopId/customers", authenticate, createCustomer);

// Get Customers
router.get("/:shopId/customers", authenticate, getCustomers);

// Get Customer By ID
router.get("/:shopId/customers/:customerId", authenticate, getCustomerById);

// Update Customer
router.put("/:shopId/customers/:customerId", authenticate, updateCustomer);

// Delete Customer
router.delete("/:shopId/customers/:customerId", authenticate, deleteCustomer);

// ==========================================
// ORDER MANAGEMENT
// ==========================================

// Create Order
router.post("/:shopId/orders", authenticate, createOrder);

// Get Orders
router.get("/:shopId/orders", authenticate, getOrders);

// Get Order By ID
router.get("/:shopId/orders/:orderId", authenticate, getOrderById);

// Update Order
router.put("/:shopId/orders/:orderId", authenticate, updateOrder);

// Delete Order
router.delete("/:shopId/orders/:orderId", authenticate, deleteOrder);

// ==========================================
// SHIPMENT MANAGEMENT
// ==========================================

// Get all shipments for a shop
router.get("/:shopId/shipments", authenticate, getShopShipments);

// Create Shipment
router.post("/:shopId/orders/:orderId/shipments", authenticate, createShipment);

// Get Shipments
router.get("/:shopId/orders/:orderId/shipments", authenticate, getShipments);

// Get Shipment By ID
router.get("/:shopId/orders/:orderId/shipments/:shipmentId", authenticate, getShipmentById);

// Update Shipment
router.put("/:shopId/orders/:orderId/shipments/:shipmentId", authenticate, updateShipment);
    
// Delete Shipment
router.delete("/:shopId/orders/:orderId/shipments/:shipmentId", authenticate, deleteShipment);

// ==========================================
// TRACKING EVENT MANAGEMENT
// ==========================================

// Create Tracking Event
router.post("/:shopId/orders/:orderId/shipments/:shipmentId/tracking-events", authenticate, createTrackingEvent);

// Get Tracking Events
router.get("/:shopId/orders/:orderId/shipments/:shipmentId/tracking-events", authenticate, getTrackingEvents);
// Export Router
export default router;

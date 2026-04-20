var express = require("express");
var router = express.Router();

var ordersController = require("../controllers/orders.js");

router.get("/", ordersController.getAllOrders);
router.get("/:id", ordersController.getOrderById);
router.get("/user/:userId", ordersController.getOrdersByUser);
router.post("/", ordersController.createOrder);
router.put("/:id", ordersController.updateOrder);
router.delete("/:id", ordersController.deleteOrder);

module.exports = router;

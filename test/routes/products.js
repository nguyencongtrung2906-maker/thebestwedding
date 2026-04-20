var express = require("express");
var router = express.Router();

var productsController = require("../controllers/products.js");

router.get("/", productsController.getAllProducts);
router.get("/:id", productsController.getProductById);
router.get("/category/:categoryId", productsController.getProductsByCategory);
router.post("/", productsController.createProduct);
router.put("/:id", productsController.updateProduct);
router.delete("/:id", productsController.deleteProduct);

module.exports = router;

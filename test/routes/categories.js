var express = require("express");
var router = express.Router();

var categoriesController = require("../controllers/categories.js");

router.get("/", categoriesController.getAllCategories);
router.get("/:id", categoriesController.getCategoriesById);
router.get("/search/:name", categoriesController.getCategoriesByName);
router.post("/", categoriesController.createCategories);
router.put("/:id", categoriesController.updateCategories);
router.delete("/:id", categoriesController.deleteCategory);

module.exports = router;

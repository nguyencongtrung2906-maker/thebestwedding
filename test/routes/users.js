var express = require("express");
var router = express.Router();

var usersController = require("../controllers/users.js");

/* GET users listing. */
router.get("/", usersController.getAllUsers);
router.get("/:id", usersController.getUserById);
router.post("/", usersController.createUser);
router.put("/:id", usersController.updateUser);
router.delete("/:id", usersController.deleteUser);

module.exports = router;

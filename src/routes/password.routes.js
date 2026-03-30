const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const {
  storePassword,
  getPasswords,
  deletePassword
} = require("../controllers/password.controller");

router.post("/", auth, storePassword);
router.get("/", auth, getPasswords);
router.delete("/:id", auth, deletePassword);

module.exports = router;

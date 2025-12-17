const express = require("express");
const router = express.Router();
const { payForBooking } = require("../controllers/paymentController");
const { protect } = require("../middleware/authMiddleware");

router.post("/:id/pay", protect, payForBooking);

module.exports = router;

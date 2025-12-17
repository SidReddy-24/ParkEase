const express = require("express");
const router = express.Router();

const {
  getAllBookings,
  confirmBooking,
  cancelBooking,
  overrideBookingStatus
} = require("../controllers/adminController");


const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");

router.get("/bookings", protect, adminOnly, getAllBookings);
router.patch("/bookings/:id/confirm", protect, adminOnly, confirmBooking);
router.patch("/bookings/:id/cancel", protect, adminOnly, cancelBooking);
router.patch("/bookings/:id/override", protect, adminOnly, overrideBookingStatus);

module.exports = router;

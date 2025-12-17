const express = require("express");
const router = express.Router();

const {
  createBooking,
  getMyBookings,
  getLotBookings,
  getUserStats,
  extendBooking
} = require("../controllers/bookingController");

const { protect } = require("../middleware/authMiddleware");

console.log("extendBooking is:", extendBooking);

router.post("/", protect, createBooking);
// User Bookings (Drivers)
router.get("/mybookings", protect, getMyBookings);

// Host Bookings (Owners) - See who booked my lots
router.get("/my-lot-bookings", protect, getLotBookings);

// User Stats
router.get("/stats", protect, getUserStats);

router.patch("/:id/extend", protect, extendBooking);


module.exports = router;

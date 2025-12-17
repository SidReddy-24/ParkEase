const express = require("express");
const router = express.Router();
const {
  createParkingLot,
  getParkingLots,
  getMyParkingLots,
  updateParkingLot,
  deleteParkingLot
} = require("../controllers/parkingLotController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");

// Create parking lot (Any authenticated user)
router.post("/", protect, createParkingLot);

// Update/Delete (Admin or Owner - logic in controller)
router.put("/:id", protect, updateParkingLot);
router.delete("/:id", protect, deleteParkingLot);

// Public fetch
router.get("/", getParkingLots);

// Get User's Lots
router.get("/my-lots", protect, getMyParkingLots);

module.exports = router;

const express = require("express");
const router = express.Router();

const { createReview, getLotReviews } = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, createReview);
router.get("/lot/:lotId", getLotReviews);

module.exports = router;

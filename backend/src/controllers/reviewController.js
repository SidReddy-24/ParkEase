const Review = require("../models/Review");
const ParkingLot = require("../models/ParkingLot");

/**
 * @desc   Create a review
 */
exports.createReview = async (req, res) => {
    try {
        const { parkingLotId, rating, comment, isReport } = req.body;

        const lot = await ParkingLot.findById(parkingLotId);
        if (!lot) {
            return res.status(404).json({ message: "Parking lot not found" });
        }

        // Optional: Check if user already reviewed this lot?
        // For now, allow multiple reviews

        const review = await Review.create({
            user: req.user._id,
            parkingLot: parkingLotId,
            rating,
            comment,
            isReport: isReport || false
        });

        res.status(201).json(review);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc   Get reviews for a lot
 */
exports.getLotReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ parkingLot: req.params.lotId })
            .populate("user", "name")
            .sort({ createdAt: -1 });

        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

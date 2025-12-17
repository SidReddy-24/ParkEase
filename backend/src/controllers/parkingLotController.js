const ParkingLot = require("../models/ParkingLot");

/**
 * @desc   Create parking lot (Admin only)
 */
exports.createParkingLot = async (req, res) => {
  try {
    const parkingLot = await ParkingLot.create({
      ...req.body,
      owner: req.user._id
    });

    res.status(201).json(parkingLot);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/**
 * @desc   Get all parking lots (Public)
 */
exports.getParkingLots = async (req, res) => {
  try {
    const parkingLots = await ParkingLot.find();
    res.json(parkingLots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc   Get authenticated user's lots
 */
exports.getMyParkingLots = async (req, res) => {
  try {
    const myLots = await ParkingLot.find({ owner: req.user._id });
    res.json(myLots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc   Update Iot (Admin or Owner)
 */
exports.updateParkingLot = async (req, res) => {
  try {
    const lot = await ParkingLot.findById(req.params.id);

    if (!lot) {
      return res.status(404).json({ message: "Parking lot not found" });
    }

    // Check if user is admin or owner
    if (req.user.role !== "admin" && lot.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this lot" });
    }

    const updatedLot = await ParkingLot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json(updatedLot);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc   Delete Lot (Admin or Owner)
 */
exports.deleteParkingLot = async (req, res) => {
  try {
    const lot = await ParkingLot.findById(req.params.id);

    if (!lot) {
      return res.status(404).json({ message: "Parking lot not found" });
    }

    // Check if user is admin or owner
    if (req.user.role !== "admin" && lot.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this lot" });
    }

    await lot.deleteOne();

    res.json({ message: "Parking lot removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

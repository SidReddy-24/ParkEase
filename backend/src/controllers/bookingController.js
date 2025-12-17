const Booking = require("../models/Booking");
const ParkingLot = require("../models/ParkingLot");

/**
 * @desc   Create booking
 */
exports.createBooking = async (req, res) => {
  try {
    const { parkingLotId, startTime, hours } = req.body;

    const parkingLot = await ParkingLot.findById(parkingLotId);
    if (!parkingLot) {
      return res.status(404).json({ message: "Parking lot not found" });
    }

    if (parkingLot.availableSlots <= 0) {
      return res.status(400).json({ message: "No slots available" });
    }

    const start = new Date(startTime);
    const end = new Date(start.getTime() + hours * 60 * 60 * 1000);

    // Price calculation
    const totalPrice = hours * parkingLot.pricePerHour;

    // Create booking
    const booking = await Booking.create({
      user: req.user._id,
      parkingLot: parkingLotId,
      startTime: start,
      endTime: end,
      totalPrice
    });



    // Reduce slot count
    parkingLot.availableSlots -= 1;
    await parkingLot.save();

    // Socket.io Emit
    const io = req.app.get("socketio");
    if (io) {
      // Update slots for everyone
      io.emit("slot_update", {
        parkingLotId: parkingLotId,
        availableSlots: parkingLot.availableSlots
      });

      // Trigger stats update for specific user
      io.emit("stats_update", {
        userId: req.user._id
      });
    }

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc   Get bookings for user's owned lots
 */
exports.getLotBookings = async (req, res) => {
  try {
    // 1. Find all lots owned by the user
    const myLots = await ParkingLot.find({ owner: req.user._id });
    const lotIds = myLots.map(lot => lot._id);

    // 2. Find bookings for those lots
    const bookings = await Booking.find({ parkingLot: { $in: lotIds } })
      .populate("user", "name email")
      .populate("parkingLot", "name");

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc   Get user's bookings (as a driver)
 */
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("parkingLot", "name address pricePerHour");

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc   Get aggregated user stats
 */
exports.getUserStats = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id });

    const totalBookings = bookings.length;
    const activeBookings = bookings.filter(b => b.status === "active" || b.status === "paid").length;
    const totalSpent = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);

    res.json({
      totalBookings,
      activeBookings,
      totalSpent
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.extendBooking = async (req, res) => {
  try {
    const { extraHours } = req.body;

    if (!extraHours || extraHours <= 0) {
      return res.status(400).json({ message: "Invalid extraHours" });
    }

    const booking = await Booking.findById(req.params.id).populate("parkingLot");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Only owner can extend
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (!["active", "paid", "confirmed"].includes(booking.status)) {
      return res.status(400).json({ message: "Booking not active" });
    }

    // Extend booking time
    booking.endTime = new Date(
      booking.endTime.getTime() + extraHours * 60 * 60 * 1000
    );

    booking.totalPrice +=
      extraHours * booking.parkingLot.pricePerHour;

    await booking.save();

    // Socket.io Emit Stats Update
    const io = req.app.get("socketio");
    if (io) {
      io.emit("stats_update", {
        userId: req.user._id
      });
    }

    res.json({
      message: "Booking extended successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


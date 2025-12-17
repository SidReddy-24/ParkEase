const Booking = require("../models/Booking");

exports.getAllBookings = async (req, res) => {
  const bookings = await Booking.find()
    .populate("user", "name email")
    .populate("parkingLot", "name location");

  res.json(bookings);
};

exports.confirmBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return res.status(404).json({ message: "Booking not found" });
  }

  booking.status = "confirmed";
  await booking.save();

  res.json({
    message: "Booking confirmed successfully",
    booking
  });
};

exports.cancelBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return res.status(404).json({ message: "Booking not found" });
  }

  booking.status = "cancelled";
  booking.cancelReason = req.body.reason || "Cancelled by admin";
  booking.cancelledBy = "admin";

  await booking.save();

  res.json({
    message: "Booking cancelled by admin",
    booking
  });
};

exports.overrideBookingStatus = async (req, res) => {
  const { status } = req.body;

  const allowed = ["confirmed", "completed", "cancelled"];

  if (!allowed.includes(status)) {
    return res.status(400).json({
      message: "Invalid override status"
    });
  }

  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return res.status(404).json({ message: "Booking not found" });
  }

  booking.status = status;

  if (status === "cancelled") {
    booking.cancelledBy = "admin";
    booking.cancelReason = "Admin override";
  }

  await booking.save();

  res.json({
    message: `Booking status overridden to ${status}`,
    booking
  });
};


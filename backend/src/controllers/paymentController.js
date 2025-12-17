const Booking = require("../models/Booking");
const Payment = require("../models/Payment");

exports.payForBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (booking.isPaid) {
      return res.status(400).json({ message: "Already paid" });
    }

    const transactionId = "PAY_" + Date.now();

    // Create Payment Record
    const payment = await Payment.create({
      user: req.user._id,
      booking: booking._id,
      amount: booking.totalPrice,
      status: "completed",
      paymentMethod: "simulated",
      transactionId
    });

    // Update Booking
    booking.isPaid = true;
    booking.status = "paid";
    booking.paymentId = transactionId;

    await booking.save();

    res.json({
      message: "Payment successful",
      booking,
      payment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    parkingLot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ParkingLot",
      required: true
    },
    startTime: {
      type: Date,
      required: true
    },
    endTime: {
      type: Date,
      required: true
    },
    totalPrice: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ["created","pending_payment","paid","confirmed","active", "completed", "cancelled"],
      default: "created"
    },
    isPaid:{
        type: Boolean,
        default: false
    },

    paymentId: {
        type: String
    },
    cancelReason: {
        type: String
    },
    cancelledBy: {
      type: String, // "admin" | "user"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);

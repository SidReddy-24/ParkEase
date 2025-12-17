const mongoose = require("mongoose");

const parkingLotSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    address: {
      type: String,
      required: true
    },
    totalSlots: {
      type: Number,
      required: true
    },
    availableSlots: {
      type: Number,
      required: true
    },
    pricePerHour: {
      type: Number,
      required: true
    },
    features: {
      evCharging: { type: Boolean, default: false },
      valet: { type: Boolean, default: false }
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("ParkingLot", parkingLotSchema);

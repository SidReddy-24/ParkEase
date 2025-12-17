const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const { protect } = require("./middleware/authMiddleware");
const parkingLotRoutes = require("./routes/parkingLotRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const adminRoutes = require("./routes/adminRoutes");


dotenv.config();

const app = express();

/* MIDDLEWARE */
app.use(cors());
app.use(express.json());


/* TEST ROUTE */
app.post("/ping", (req, res) => {
  res.status(200).json({ message: "PING OK" });
});

app.get("/protected", protect, (req, res) => {
  res.json({
    message: "Protected route accessed",
    user: req.user
  });
});

/* AUTH ROUTES */
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

/* ROOT */
app.get("/", (req, res) => {
  res.json({ message: "ParkEase API running" });
});

/* DB */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error(err));

/* SERVER & SOCKET.IO */
const http = require("http");
const { Server } = require("socket.io");

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Adjust for production
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Make io accessible to controllers via app.set or just export it? 
// Easiest is to attach to app or req, but since we are in server.js, let's just use app.set
app.set("socketio", io);

const PORT = process.env.PORT || 5050;
server.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);

/* PARKING LOT ROUTES */
app.use("/api/parking", parkingLotRoutes);

/* BOOKING ROUTES */
app.use("/api/bookings", bookingRoutes);
// app.use("/api/bookings", require("./routes/bookingRoutes"));

/* PAYMENT ROUTES */
app.use("/api/payments", paymentRoutes);

/* ADMIN ROUTES */
app.use("/api/admin", adminRoutes);

/* REVIEW ROUTES */
app.use("/api/reviews", require("./routes/reviewRoutes"));
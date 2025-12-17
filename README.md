# ParkEase - Premium Parking Management System

## 🌟 Project Overview
ParkEase is a full-stack web application designed to simplify parking management. It connects drivers looking for spots with improved discovery tools and allows parking lot owners (Hosts) to manage their inventory.
**Core Philosophy**: Premium UI (Glassmorphism), Real-time updates (Socket.io), and robust Geolocation.

---

## 📂 Project Structure
The project is divided into two main folders:
- **`backend/`**: The Node.js API server handling data, authentication, and business logic.
- **`frontend/`**: The React.js application delivering the user interface.

---

## 🛠️ Backend (`/backend`)
*Why? To handle data persistence, business logic, and security.*

### Key Directories & Files
* **`src/server.js`**
    *   **What**: The entry point of the backend application.
    *   **Why**: It initializes the Express app, connects to MongoDB, sets up Socket.io for real-time features, and defines the middleware order.
*   **`.env`**
    *   **What**: Stores sensitive configuration variables (Mongo URI, JWT Secret).
    *   **Why**: To keep secrets out of the codebase and allow different configs for Dev/Prod.

### `src/models/` (Database Schemas)
*   **`User.js`**: Defines the user structure (name, email, password, role).
*   **`ParkingLot.js`**: Schema for parking spots (location, price, images, owner).
*   **`Booking.js`**: Tracks reservations (who booked what, start/end time, total price).
*   **`Review.js`**: Schema for user reviews and ratings.

### `src/controllers/` (Logic Layer)
*   **`authController.js`**: Handles Login/Register logic and JWT token generation.
*   **`parkingLotController.js`**: CRUD operations for parking lots (Create, Read, Update, Delete).
*   **`bookingController.js`**: logic for creating bookings, extending time, and calculating costs.
*   **`adminController.js`**: logic for admin-specific actions.

### `src/routes/` (API Endpoints)
*   **`authRoutes.js`**: Maps `/api/auth` URLs to auth controller functions.
*   **`parkingLotRoutes.js`**: Maps parking operations (`/api/parking`).
*   **`bookingRoutes.js`**: Maps booking operations (`/api/bookings`).

### `src/middleware/` (Security)
*   **`authMiddleware.js`**: Checks for a valid JWT token in headers before allowing access to private routes.
*   **`roleMiddleware.js`**: Ensures only Admins can perform certain actions (like deleting any lot).

---

## 💻 Frontend (`/frontend`)
*Why? To provide an interactive, responsive experience for users.*

### Key Configuration
*   **`vite.config.js`**: Configuration for Vite (the build tool).
*   **`tailwind.config.js`**: Defines the custom color palette (Fuchsia, Violet) and font families.
*   **`src/index.css`**: Global styles, including Tailwind directives and custom animations (like `animate-float`).

### `src/` Core Files
*   **`main.jsx`**: The React entry point. It Mounts the app to the DOM.
*   **`App.jsx`**: Defines the Routing structure (Navigation between pages).
*   **`context/AuthContext.jsx`**:
    *   **What**: Global state management for Authentication.
    *   **Why**: To let any component know if the user is "logged in" and access their profile data without passing props everywhere.

### `src/pages/` (Views)
*   **`HomePage.jsx`**: The Landing page. Features the Hero section, Animated backgrounds, and Dashboard summary for logged-in users.
*   **`FindParkingPage.jsx`**:
    *   **What**: The search interface.
    *   **Why**: Combines `Leaflet` maps with a list of parking spots. Uses **Socket.io** to update slot availability in real-time.
*   **`BookingPage.jsx`**: The form for selecting dates/hours and confirming a reservation.
*   **`AdminPage.jsx`** (Host Dashboard): Where owners see their specific lots and bookings.
*   **`LoginPage.jsx` / `RegisterPage.jsx`**: Authentication forms styled with glassmorphism.

### `src/components/` (Reusable UI)
*   **`Navbar.jsx`**: Responsive top navigation bar. Handles "Login/Logout" button states.
*   **`Map.jsx`**: The interactive map component using `react-leaflet`.
*   **`CreateLotModal.jsx`**: A popup form for adding new parking lots.
*   **`PaymentModal.jsx`**: A simulation of a payment gateway step.

---

## 🚀 How to Run Locally

1.  **Backend**:
    ```bash
    cd backend
    npm install
    npm start
    ```
    *Runs on port 5050.*

2.  **Frontend**:
    ```bash
    cd frontend
    npm install
    npm run dev
    ```
    *Runs on http://localhost:5173*

## 🌐 Deployment
*   **Frontend**: Deploy to **Vercel**. Set `VITE_API_BASE_URL` to your backend URL.
*   **Backend**: Deploy to **Render**. Set `MONGO_URI` to your Atlas Connection config.

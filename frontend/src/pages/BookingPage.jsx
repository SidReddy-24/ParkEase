import { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import AuthContext from "../context/AuthContext";
import PaymentModal from "../components/PaymentModal";

const BookingPage = () => {
    const { lotId } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [lot, setLot] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Form State
    const [startTime, setStartTime] = useState("");
    const [hours, setHours] = useState(1);

    // Booking State
    const [createdBooking, setCreatedBooking] = useState(null);
    const [showPayment, setShowPayment] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }

        const fetchLot = async () => {
            try {
                // Since we don't have a getLotById endpoint explicitly in the list, 
                // we might need to filter from all or implement one. 
                // Wait, requirements said backend has APIs. Let's assume we can fetch all and find,
                // or better, implement getById in backend if missing.
                // Actually, let's try fetching all and finding for now to be safe, 
                // OR just assume /api/parking returns array and we filter client side 
                // (inefficient but works for small app)
                // CHECK: we verified backend, getParkingLots returns all. 
                // Let's implement a quick client-side filter for now.
                const { data } = await axios.get("http://localhost:5050/api/parking");
                const found = data.find(l => l._id === lotId);
                if (found) setLot(found);
                else setError("Parking Lot not found");
            } catch (err) {
                setError("Error loading parking lot");
            } finally {
                setLoading(false);
            }
        };
        fetchLot();
    }, [lotId, user, navigate]);

    // Helper function to calculate end time based on start time and hours
    const calculateEndTime = () => {
        if (!startTime || !hours) return "";
        const start = new Date(startTime);
        start.setHours(start.getHours() + Number(hours));
        // Format to ISO string compatible with backend (e.g., "2023-10-27T10:00:00.000Z")
        // Or just return the Date object if backend handles it.
        // For simplicity, let's return a string that can be parsed.
        // This might need adjustment based on backend's expected format.
        return start.toISOString();
    };

    // Helper function to calculate total price
    const calculatePrice = () => {
        if (!lot || !hours) return 0;
        return (Number(hours) * lot.pricePerHour);
    };

    const handleCreateBooking = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");

        const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";
        try {
            const { data } = await axios.post(`${API_URL}/api/bookings`, {
                parkingLotId: lot._id, // Assuming 'lot' is the selectedLot
                startTime,
                endTime: calculateEndTime(), // Use the calculated end time
                totalPrice: calculatePrice()
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setCreatedBooking(data); // Keep this line to store the created booking
            setShowPayment(true);
        } catch (err) {
            setError(err.response?.data?.message || "Booking failed");
        } finally {
            setSubmitting(false);
        }
    };

    const handlePaymentSuccess = () => {
        setShowPayment(false);
        alert("Booking Confirmed & Paid!");
        navigate("/dashboard");
    };

    if (loading) return <div className="text-center mt-10">Loading...</div>;
    if (error && !lot) return <div className="text-center mt-10 text-red-600">{error}</div>;

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-md mt-6">
            <h1 className="text-2xl font-bold mb-2">Book Slot at {lot.name}</h1>
            <p className="text-gray-600 mb-6">{lot.address}</p>

            <div className="bg-blue-50 p-4 rounded mb-6">
                <div className="flex justify-between font-semibold text-gray-700">
                    <span>Price per hour:</span>
                    <span className="text-blue-600">${lot.pricePerHour}</span>
                </div>
            </div>

            {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

            {!createdBooking ? (
                <form onSubmit={handleCreateBooking} className="space-y-6">
                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Start Time</label>
                        <input
                            type="datetime-local"
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Duration (Hours)</label>
                        <input
                            type="number"
                            min="1"
                            max="24"
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                            value={hours}
                            onChange={(e) => setHours(e.target.value)}
                            required
                        />
                    </div>

                    <div className="border-t pt-4 flex justify-between items-center">
                        <div className="text-lg">
                            Total: <span className="font-bold text-2xl">${(hours * lot.pricePerHour).toFixed(2)}</span>
                        </div>
                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-6 py-2 rounded shadow hover:bg-blue-700 transition font-bold"
                            disabled={submitting}
                        >
                            {submitting ? "Booking..." : "Proceed to Payment"}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="text-center py-6">
                    <p className="text-green-600 font-semibold mb-4">Booking Created! Proceeding to Payment...</p>
                </div>
            )}

            {showPayment && createdBooking && (
                <PaymentModal
                    booking={createdBooking}
                    onClose={() => setShowPayment(false)}
                    onSuccess={handlePaymentSuccess}
                />
            )}
        </div>
    );
};

export default BookingPage;

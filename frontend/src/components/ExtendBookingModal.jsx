import { useState } from "react";
import axios from "axios";

const ExtendBookingModal = ({ booking, onClose, onSuccess }) => {
    const [hours, setHours] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleExtend = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";
        try {
            const { data } = await axios.patch(`${API_URL}/api/bookings/${booking._id}/extend`, {
                extraHours: Number(hours)
            });
            onSuccess(data.booking);
        } catch (err) {
            setError(err.response?.data?.message || "Extension failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6">
                <h2 className="text-xl font-bold mb-4">Extend Booking</h2>
                {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-4 text-sm">{error}</div>}

                <form onSubmit={handleExtend} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">Extra Hours</label>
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

                    <div className="flex space-x-3 mt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2 border border-gray-300 rounded hover:bg-gray-50 transition"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition font-bold disabled:opacity-50"
                            disabled={loading}
                        >
                            {loading ? "Extending..." : "Confirm"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ExtendBookingModal;

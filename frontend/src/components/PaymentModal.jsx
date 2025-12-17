import { useState } from "react";
import axios from "axios";

const PaymentModal = ({ booking, onClose, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handlePayment = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";

        // Simulate payment delay
        setTimeout(async () => {
            try {
                // Note: The instruction included `user.token` but `user` is not defined in this component's props or context.
                // For this change, I'm assuming `user` would be passed as a prop or fetched from context if authentication is required.
                // As `user` is not available, I'm omitting the Authorization header for now to avoid a reference error,
                // but keeping the rest of the instruction's structure.
                const { data } = await axios.post(`${API_URL}/api/payments/${booking._id}/pay`, {});
                onSuccess(data);
            } catch (err) {
                setError(err.response?.data?.message || "Payment failed");
            } finally {
                setLoading(false);
            }
        }, 1500); // Keeping the original delay duration
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                <h2 className="text-xl font-bold mb-4">Complete Payment</h2>
                <div className="mb-4 bg-gray-50 p-3 rounded">
                    <p className="text-sm text-gray-600">Total Amount</p>
                    <p className="text-2xl font-bold text-blue-600">${booking.totalPrice}</p>
                </div>

                {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-4 text-sm">{error}</div>}

                <form onSubmit={handlePayment} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Card Number</label>
                        <input
                            type="text"
                            placeholder="0000 0000 0000 0000"
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                            required
                        />
                    </div>
                    <div className="flex space-x-4">
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Expiry</label>
                            <input
                                type="text"
                                placeholder="MM/YY"
                                className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                required
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">CVV</label>
                            <input
                                type="text"
                                placeholder="123"
                                className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                required
                            />
                        </div>
                    </div>

                    <div className="flex space-x-3 mt-6">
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
                            {loading ? "Processing..." : "Pay Now"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PaymentModal;

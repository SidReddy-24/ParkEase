import { useState } from "react";
import axios from "axios";

const CreateLotModal = ({ onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: "",
        address: "",
        pricePerHour: "",
        totalSlots: "",
        lat: "",
        lng: "",
        availableSlots: "" // Usually same as total initially
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";

        try {
            const payload = {
                ...formData,
                pricePerHour: Number(formData.pricePerHour),
                totalSlots: Number(formData.totalSlots),
                availableSlots: Number(formData.totalSlots), // Default avail = total
                location: {
                    lat: Number(formData.lat),
                    lng: Number(formData.lng)
                }
            };

            const { data } = await axios.post(`${API_URL}/api/parking`, payload, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            onSuccess(data);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to create lot");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6">
                <h2 className="text-xl font-bold mb-4">Add New Parking Lot</h2>
                {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-4 text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">Lot Name</label>
                        <input name="name" onChange={handleChange} className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required />
                    </div>
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">Address</label>
                        <input name="address" onChange={handleChange} className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required />
                    </div>

                    <div className="flex space-x-4">
                        <div className="flex-1">
                            <label className="block text-gray-700 font-medium mb-1">Price/Hr</label>
                            <input name="pricePerHour" type="number" onChange={handleChange} className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required />
                        </div>
                        <div className="flex-1">
                            <label className="block text-gray-700 font-medium mb-1">Total Slots</label>
                            <input name="totalSlots" type="number" onChange={handleChange} className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required />
                        </div>
                    </div>

                    <div className="flex space-x-4">
                        <div className="flex-1">
                            <label className="block text-gray-700 font-medium mb-1">Latitude</label>
                            <input name="lat" type="number" step="any" onChange={handleChange} className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required />
                        </div>
                        <div className="flex-1">
                            <label className="block text-gray-700 font-medium mb-1">Longitude</label>
                            <input name="lng" type="number" step="any" onChange={handleChange} className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required />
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
                            {loading ? "Creating..." : "Create Lot"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateLotModal;

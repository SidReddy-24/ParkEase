import { useState, useEffect, useContext } from "react";
import axios from "axios";
import AuthContext from "../context/AuthContext";
import CreateLotModal from "../components/CreateLotModal";

const AdminPage = () => {
    const { user } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState("lots");
    const [lots, setLots] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => {
        if (activeTab === "lots") fetchLots();
        else fetchBookings();
    }, [activeTab]);

    const fetchLots = async () => {
        const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";
        setLoading(true);
        try {
            const { data } = await axios.get(`${API_URL}/api/parking/my-lots`, {
                headers: { Authorization: `Bearer ${user.token}` } // Ensure token is sent
            });
            setLots(data);
        } catch (err) {
            console.error("Fetch lots failed", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchBookings = async () => {
        const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";
        setLoading(true);
        try {
            const { data } = await axios.get(`${API_URL}/api/bookings/my-lot-bookings`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setBookings(data);
        } catch (err) {
            console.error("Fetch bookings failed", err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";
        if (window.confirm("Are you sure you want to delete this parking lot?")) {
            try {
                await axios.delete(`${API_URL}/api/parking/${id}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setLots(lots.filter(l => l._id !== id));
            } catch (err) {
                alert(err.response?.data?.message || "Delete failed");
            }
        }
    };

    const handleCreateSuccess = (newLot) => {
        setLots([...lots, newLot]);
        setShowCreateModal(false);
    };

    // Protect Route
    useEffect(() => {
        if (!user && !loading) {
            // Alternatively use useNavigate to redirect, or show a message
            // For now, let's just return early or let the UI show "Please login"
        }
    }, [user, loading]);

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Become a Host</h2>
                <p className="text-gray-600 mb-6">Log in to list your parking spots and start earning.</p>
                <a href="/login" className="bg-primary-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-700 transition shadow-lg">
                    Log In to Continue
                </a>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Host Dashboard</h1>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700 transition"
                >
                    + New Parking Lot
                </button>
            </div>

            <div className="flex border-b mb-6">
                <button
                    className={`px-6 py-3 font-semibold ${activeTab === "lots" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"}`}
                    onClick={() => setActiveTab("lots")}
                >
                    Manage Lots
                </button>
                <button
                    className={`px-6 py-3 font-semibold ${activeTab === "bookings" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"}`}
                    onClick={() => setActiveTab("bookings")}
                >
                    All Bookings
                </button>
            </div>

            {loading ? (
                <div className="text-center py-10">Loading data...</div>
            ) : (
                <>
                    {activeTab === "lots" && (
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Address</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price/Hr</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Slots</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {lots.map(lot => (
                                        <tr key={lot._id}>
                                            <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{lot.name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-500">{lot.address}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-500">${lot.pricePerHour}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-500">{lot.availableSlots} / {lot.totalSlots}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button onClick={() => handleDeleteLot(lot._id)} className="text-red-600 hover:text-red-900">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === "bookings" && (
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lot</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {bookings.map(book => (
                                        <tr key={book._id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{book.user?.email}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{book.parkingLot?.name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(book.startTime).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${book.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {book.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${book.totalPrice}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}

            {showCreateModal && (
                <CreateLotModal
                    onClose={() => setShowCreateModal(false)}
                    onSuccess={handleCreateSuccess}
                />
            )}
        </div>
    );
};

export default AdminPage;

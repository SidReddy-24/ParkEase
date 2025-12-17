import { useState, useEffect, useContext } from "react";
import axios from "axios";
import AuthContext from "../context/AuthContext";
import ExtendBookingModal from "../components/ExtendBookingModal";
import ReviewModal from "../components/ReviewModal";
import { Link } from "react-router-dom";

const DashboardPage = () => {
    const { user } = useContext(AuthContext);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modals state
    const [extendBooking, setExtendBooking] = useState(null);
    const [reviewBooking, setReviewBooking] = useState(null);

    useEffect(() => {
        const fetchMyBookings = async () => {
            const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";
            try {
                const { data } = await axios.get(`${API_URL}/api/bookings/my`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setBookings(data);
            } catch (error) {
                console.error("Failed to fetch bookings", error);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchBookings();
    }, [user]);

    const handleExtendSuccess = (updatedBooking) => {
        setBookings(bookings.map(b => b._id === updatedBooking._id ? updatedBooking : b));
        setExtendBooking(null);
        alert("Booking Extended Successfully!");
    };

    const handleReviewSuccess = () => {
        setReviewBooking(null);
        alert("Review Submitted! Thank you.");
    };

    if (!user) return <div className="text-center mt-20 text-xl font-bold text-gray-400">Please Login</div>;
    if (loading) return <div className="text-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div></div>;

    const activeBookings = bookings.filter(b => b.status === 'active' || b.status === 'paid');
    const pastBookings = bookings.filter(b => b.status !== 'active' && b.status !== 'paid');

    return (
        <div className="max-w-6xl mx-auto space-y-10">
            <div className="bg-primary-600 rounded-3xl p-10 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-secondary-500/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl"></div>

                <h1 className="text-4xl font-black mb-2 relative z-10">Hello, {user.name} 👋</h1>
                <p className="text-primary-100 font-medium relative z-10">Manage your bookings and parking activity.</p>
            </div>

            <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <span className="bg-green-100 text-green-600 p-2 rounded-lg mr-3">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </span>
                    Active Bookings
                </h2>

                {activeBookings.length === 0 ? (
                    <div className="bg-white/60 border-2 border-dashed border-gray-200 rounded-2xl p-10 text-center">
                        <p className="text-gray-500 font-medium mb-4">No active bookings at the moment.</p>
                        <Link to="/" className="inline-block bg-white text-primary-600 px-6 py-2 rounded-lg font-bold shadow-md hover:shadow-lg transition">Find Parking</Link>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {activeBookings.map((booking) => (
                            <div key={booking._id} className="bg-white p-6 rounded-2xl shadow-lg border-l-8 border-primary-500 flex flex-col md:flex-row justify-between items-start md:items-center hover:shadow-xl transition-shadow">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-xl font-bold text-gray-900">{booking.parkingLot.name}</h3>
                                        <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${booking.status === 'paid' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                                            }`}>
                                            {booking.status}
                                        </span>
                                    </div>
                                    <p className="text-gray-500 text-sm mb-4 flex items-center">
                                        <span className="bg-gray-100 p-1 rounded mr-2">📍</span>
                                        {booking.parkingLot.address}
                                    </p>
                                    <div className="flex gap-6 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg inline-flex">
                                        <div>
                                            <p className="text-xs font-bold uppercase text-gray-400 mb-1">Start</p>
                                            <p className="font-semibold">{new Date(booking.startTime).toLocaleString()}</p>
                                        </div>
                                        <div className="border-l pl-6 border-gray-200">
                                            <p className="text-xs font-bold uppercase text-gray-400 mb-1">End</p>
                                            < p className="font-semibold">{new Date(booking.endTime).toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-6 md:mt-0 flex flex-col gap-3">
                                    <div className="text-right mb-2 hidden md:block">
                                        <p className="text-xs text-gray-400 uppercase font-bold">Total Paid</p>
                                        <p className="text-2xl font-black text-gray-800">${booking.totalPrice}</p>
                                    </div>
                                    <button
                                        onClick={() => setExtendBooking(booking)}
                                        className="bg-primary-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary-500/20 hover:bg-primary-700 transition transform active:scale-95"
                                    >
                                        Extend Time
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {pastBookings.length > 0 && (
                <div className="pt-8 border-t border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6 text-opacity-70">Past History</h2>
                    <div className="grid gap-4">
                        {pastBookings.map((booking) => (
                            <div key={booking._id} className="bg-white/60 p-5 rounded-xl border border-gray-200 flex flex-col md:flex-row justify-between items-center opacity-75 hover:opacity-100 transition-opacity">
                                <div className="flex items-center gap-4">
                                    <div className="bg-gray-100 p-3 rounded-lg text-2xl">🏁</div>
                                    <div>
                                        <h4 className="font-bold text-gray-700">{booking.parkingLot.name}</h4>
                                        <p className="text-sm text-gray-500">{new Date(booking.startTime).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 mt-3 md:mt-0">
                                    <span className="font-bold text-gray-600">${booking.totalPrice}</span>
                                    <button
                                        onClick={() => setReviewBooking(booking)}
                                        className="text-sm border border-gray-300 px-4 py-2 rounded-lg font-semibold hover:bg-white hover:border-gray-400 transition"
                                    >
                                        Write Review
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Modals */}
            {extendBooking && (
                <ExtendBookingModal
                    booking={extendBooking}
                    onClose={() => setExtendBooking(null)}
                    onSuccess={handleExtendSuccess}
                />
            )}

            {reviewBooking && (
                <ReviewModal
                    booking={reviewBooking}
                    onClose={() => setReviewBooking(null)}
                    onSuccess={handleReviewSuccess}
                />
            )}
        </div>
    );
};

export default DashboardPage;

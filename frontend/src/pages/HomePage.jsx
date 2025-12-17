import { Link } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import AuthContext from "../context/AuthContext";
import axios from "axios";
import { io } from "socket.io-client";

const HomePage = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState(null);

    // Define API_URL once at the component level or within the useEffect where it's used.
    // For socket.io and axios, it's better to define it once.
    const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";

    const fetchStats = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/bookings/stats`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setStats(data);
        } catch (err) {
            console.error("Failed to fetch stats", err);
        }
    };

    useEffect(() => {
        if (user) {
            fetchStats();

            // Real-time listener
            const socket = io(API_URL);
            socket.on("stats_update", (data) => {
                if (data.userId === user._id) {
                    console.log("Stats update received!");
                    fetchStats();
                }
            });

            return () => socket.disconnect();
        }
    }, [user]);

    if (user) {
        return (
            <div className="max-w-6xl mx-auto space-y-12 relative z-10">
                {/* Floating Elements for Dashboard */}
                <div className="absolute top-0 left-[-100px] w-64 h-64 bg-purple-300/20 rounded-full blur-3xl animate-float -z-10"></div>
                <div className="absolute bottom-[-100px] right-[-100px] w-80 h-80 bg-blue-300/20 rounded-full blur-3xl animate-float-delayed -z-10"></div>

                {/* Logged In Hero */}
                <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-3xl p-10 md:p-16 text-white text-center shadow-2xl relative overflow-hidden ring-1 ring-white/20">
                    <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                    <h1 className="text-4xl md:text-5xl font-black mb-4 relative z-10 drop-shadow-md">Welcome back, {user.name}!</h1>
                    <p className="text-xl text-primary-100 mb-8 relative z-10">Ready to park or manage your spots today?</p>

                    <div className="flex justify-center gap-4 relative z-10">
                        <Link to="/find-parking" className="bg-white text-primary-700 px-8 py-3 rounded-xl font-bold hover:bg-gray-50 transition shadow-lg hover:shadow-xl hover:scale-105 transform duration-200">Find Parking</Link>
                        <Link to="/admin" className="bg-primary-500/80 backdrop-blur-md text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-500 transition shadow-lg border border-white/30 hover:shadow-xl hover:scale-105 transform duration-200">Manage My Lots</Link>
                    </div>
                </div>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="bg-white/60 backdrop-blur-xl p-8 rounded-3xl shadow-lg border border-white/50 hover:shadow-xl transition-shadow relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-100 rounded-bl-full -mr-4 -mt-4 opacity-50 group-hover:scale-110 transition-transform"></div>
                        <p className="text-gray-500 font-bold uppercase text-xs tracking-wider relative z-10">Total Bookings</p>
                        <p className="text-5xl font-black text-gray-800 mt-2 relative z-10 group-hover:text-primary-600 transition-colors">{stats?.totalBookings || 0}</p>
                    </div>
                    <div className="bg-white/60 backdrop-blur-xl p-8 rounded-3xl shadow-lg border border-white/50 hover:shadow-xl transition-shadow relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-green-100 rounded-bl-full -mr-4 -mt-4 opacity-50 group-hover:scale-110 transition-transform"></div>
                        <p className="text-gray-500 font-bold uppercase text-xs tracking-wider relative z-10">Active Sessions</p>
                        <p className="text-5xl font-black text-gray-800 mt-2 relative z-10 group-hover:text-green-600 transition-colors">{stats?.activeBookings || 0}</p>
                    </div>
                    <div className="bg-white/60 backdrop-blur-xl p-8 rounded-3xl shadow-lg border border-white/50 hover:shadow-xl transition-shadow relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-purple-100 rounded-bl-full -mr-4 -mt-4 opacity-50 group-hover:scale-110 transition-transform"></div>
                        <p className="text-gray-500 font-bold uppercase text-xs tracking-wider relative z-10">Total Spent</p>
                        <p className="text-5xl font-black text-gray-800 mt-2 relative z-10 group-hover:text-purple-600 transition-colors">${stats?.totalSpent || 0}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Recent Activity List */}
                    <div className="lg:col-span-2 bg-white/60 backdrop-blur-xl rounded-3xl shadow-lg border border-white/50 p-8">
                        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <span className="w-2 h-8 bg-primary-500 rounded-full"></span> Recent Activity
                        </h3>
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-white/50 transition border border-transparent hover:border-white/50">
                                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                        P
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-gray-800">Parking Booking #{1000 + i}</h4>
                                        <p className="text-sm text-gray-500">Downtown Plaza • 2 hours</p>
                                    </div>
                                    <span className="text-sm font-semibold text-gray-400">2 days ago</span>
                                </div>
                            ))}
                            <div className="text-center pt-2">
                                <button className="text-primary-600 font-bold text-sm hover:underline">View All Activity</button>
                            </div>
                        </div>
                    </div>

                    {/* Trending Locations - Visual Grid */}
                    <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-3xl shadow-lg p-8 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <h3 className="text-xl font-bold mb-6 relative z-10">🔥 Trending Now</h3>
                        <div className="space-y-6 relative z-10">
                            <div className="group cursor-pointer">
                                <div className="h-24 bg-white/20 rounded-xl mb-2 overflow-hidden relative">
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                                    <span className="absolute bottom-2 left-3 font-bold text-sm">Central Park Garage</span>
                                </div>
                            </div>
                            <div className="group cursor-pointer">
                                <div className="h-24 bg-white/20 rounded-xl mb-2 overflow-hidden relative">
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                                    <span className="absolute bottom-2 left-3 font-bold text-sm">Airport Terminal 1</span>
                                </div>
                            </div>
                            <button className="w-full py-3 bg-white/20 backdrop-blur-md rounded-xl font-bold text-sm hover:bg-white/30 transition border border-white/20">
                                Explore Trending
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-24">
            {/* Hero Section */}
            <div className="text-center py-24 space-y-8 relative">
                {/* Floating Elements */}
                <div className="absolute top-20 left-10 w-24 h-24 bg-purple-400/20 rounded-full blur-2xl animate-float -z-10"></div>
                <div className="absolute bottom-20 right-10 w-32 h-32 bg-pink-400/20 rounded-full blur-3xl animate-float-delayed -z-10"></div>

                {/* Center Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary-500/10 rounded-full blur-[100px] -z-10"></div>

                <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-900 via-primary-900 to-gray-900 tracking-tight leading-none drop-shadow-sm">
                    Find Your Perfect <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-500">Parking Spot</span>
                </h1>

                <p className="text-2xl text-gray-600 max-w-3xl mx-auto font-medium leading-relaxed">
                    Seamless parking experiences for modern drivers. <br className="hidden md:block" />
                    Discover, book, and park in seconds with ParkEase.
                </p>

                <div className="pt-10 flex flex-col sm:flex-row justify-center gap-6">
                    <Link to="/find-parking" className="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-10 py-4 rounded-full font-bold text-xl shadow-xl shadow-primary-500/30 hover:scale-105 transition-transform duration-200">
                        Find Parking
                    </Link>
                    <Link to="/register" className="bg-white/80 backdrop-blur-md text-gray-800 px-10 py-4 rounded-full font-bold text-xl shadow-lg hover:bg-white transition border border-white/50">
                        Join Now
                    </Link>
                </div>

                {/* Glass Stats Bar */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto pt-20">
                    {[
                        { label: "Cities", value: "50+" },
                        { label: "Users", value: "10k+" },
                        { label: "Parking Lots", value: "500+" },
                        { label: "App Rating", value: "4.9" }
                    ].map((stat, index) => (
                        <div key={index} className="bg-white/40 backdrop-blur-md p-6 rounded-2xl border border-white/30 shadow-lg hover:-translate-y-1 transition-transform">
                            <p className="text-4xl font-black text-gray-800">{stat.value}</p>
                            <p className="text-sm font-bold text-gray-500 uppercase tracking-wide mt-1">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Features Section */}
            <div className="bg-white py-20 border-y border-gray-100">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <h2 className="text-3xl font-black text-gray-900 mb-12">Why Choose ParkEase?</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        <div className="p-8 rounded-3xl bg-gray-50 hover:bg-white hover:shadow-xl transition-all duration-300 border border-transparent hover:border-gray-100 group">
                            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-3xl mb-6 mx-auto group-hover:scale-110 transition-transform">
                                ⚡️
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-4">Real-Time Booking</h3>
                            <p className="text-gray-500 leading-relaxed">Instantly reserve your spot before you arrive. No more circling the block looking for a space.</p>
                        </div>
                        <div className="p-8 rounded-3xl bg-gray-50 hover:bg-white hover:shadow-xl transition-all duration-300 border border-transparent hover:border-gray-100 group">
                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center text-3xl mb-6 mx-auto group-hover:scale-110 transition-transform">
                                🛡️
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-4">Secure Payments</h3>
                            <p className="text-gray-500 leading-relaxed">Transactions are encrypted and secure. We partner with top payment gateways for your safety.</p>
                        </div>
                        <div className="p-8 rounded-3xl bg-gray-50 hover:bg-white hover:shadow-xl transition-all duration-300 border border-transparent hover:border-gray-100 group">
                            <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center text-3xl mb-6 mx-auto group-hover:scale-110 transition-transform">
                                ⭐
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-4">Top Rated Locations</h3>
                            <p className="text-gray-500 leading-relaxed">Park only at verified and reviewed locations. Best service and safety guaranteed.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomePage;

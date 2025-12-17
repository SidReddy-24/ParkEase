import { useState, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import Map from "../components/Map";
import ParkingInfos from "../components/ParkingInfos";

const FindParkingPage = () => {
    const [parkingLots, setParkingLots] = useState([]);
    const [filteredLots, setFilteredLots] = useState([]);
    const [viewMode, setViewMode] = useState("map"); // 'map' or 'list'
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Map State
    const [center, setCenter] = useState([51.505, -0.09]); // Default
    const [userLocation, setUserLocation] = useState(null);

    // Socket.io Connection
    useEffect(() => {
        // Socket.io connection
        const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";
        const socket = io(API_URL);

        socket.on("connect", () => {
            console.log("Connected to Real-time Server");
        });

        socket.on("slot_update", (data) => {
            setParkingLots(prevLots =>
                prevLots.map(lot =>
                    lot._id === data.parkingLotId
                        ? { ...lot, availableSlots: data.availableSlots }
                        : lot
                )
            );
        });

        return () => socket.disconnect();
    }, []);

    // Fetch initial lots
    useEffect(() => {
        const fetchLots = async () => {
            const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";
            try {
                const { data } = await axios.get(`${API_URL}/api/parking`);
                setParkingLots(data);
                setFilteredLots(data);

                // If lots exist, center on the first one initially
                if (data.length > 0) {
                    setCenter([data[0].location.lat, data[0].location.lng]);
                }
            } catch (error) {
                console.error("Failed to fetch parking lots", error);
            } finally {
                setLoading(false);
            }
        };

        fetchLots();
    }, []);

    // Filter lots when center changes (Proximity - simple radius or just sorting)
    // For now, let's just sort by distance to the center
    useEffect(() => {
        if (parkingLots.length === 0) return;

        const sorted = [...parkingLots].sort((a, b) => {
            const distA = Math.sqrt(Math.pow(a.location.lat - center[0], 2) + Math.pow(a.location.lng - center[1], 2));
            const distB = Math.sqrt(Math.pow(b.location.lat - center[0], 2) + Math.pow(b.location.lng - center[1], 2));
            return distA - distB;
        });

        // Show all lots, but sorted. Or we could filter by radius.
        // Let's filter to top 10 nearest to keep UI clean if we have many
        setFilteredLots(sorted);
    }, [center, parkingLots]);


    // Handle "Locate Me"
    const handleLocateMe = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const newPos = [latitude, longitude];
                setUserLocation(newPos);
                setCenter(newPos);
            },
            (error) => {
                console.error("Error getting location", error);
                alert("Unable to retrieve your location");
            }
        );
    };

    // Handle Search (Geocoding)
    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchTerm) return;

        try {
            // Using OpenStreetMap Nominatim API for free geocoding
            const res = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchTerm)}`);

            if (res.data && res.data.length > 0) {
                const { lat, lon } = res.data[0];
                const newPos = [parseFloat(lat), parseFloat(lon)];
                setCenter(newPos);
            } else {
                alert("Location not found");
            }
        } catch (error) {
            console.error("Geocoding error", error);
            alert("Failed to search location");
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="text-center py-6">
                <h1 className="text-3xl font-black text-gray-900 mb-2">Find a Parking Spot</h1>
                <p className="text-gray-500">Search by city, area, or parking lot name</p>
            </div>

            {/* Search and Controls */}
            <div className="bg-white p-4 rounded-2xl shadow-lg border border-gray-100 sticky top-20 z-40">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:w-1/2 flex gap-2">
                        <div className="relative flex-grow">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <input
                                type="text"
                                className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all shadow-sm"
                                placeholder="Search 'Time Square', 'SFO Airport'..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="bg-primary-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-700 transition shadow-lg shadow-primary-500/30">
                            Search
                        </button>
                    </div>

                    <div className="flex gap-4 items-center w-full md:w-auto justify-between md:justify-end">
                        <button
                            type="button"
                            onClick={handleLocateMe}
                            className="flex items-center gap-2 text-primary-600 font-bold hover:bg-primary-50 px-4 py-2 rounded-xl transition"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                            Locate Me
                        </button>

                        <div className="flex bg-gray-100 p-1 rounded-xl">
                            <button
                                type="button"
                                onClick={() => setViewMode("map")}
                                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === "map"
                                    ? "bg-white text-primary-600 shadow-sm"
                                    : "text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                Map
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("list")}
                                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === "list"
                                    ? "bg-white text-primary-600 shadow-sm"
                                    : "text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                List
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            ) : (
                <div className="min-h-[600px] animate-fade-in relative z-0">
                    {viewMode === "map" ? (
                        <div className="rounded-2xl overflow-hidden shadow-lg border-4 border-white h-[700px] w-full relative z-0">
                            <Map
                                parkingLots={filteredLots}
                                center={center}
                                userLocation={userLocation}
                            />
                        </div>
                    ) : (
                        <ParkingInfos parkingLots={filteredLots} />
                    )}
                </div>
            )}
        </div>
    );
};

export default FindParkingPage;

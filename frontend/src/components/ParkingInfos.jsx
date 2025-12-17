import { Link } from "react-router-dom";

const ParkingInfos = ({ parkingLots }) => {
    if (parkingLots.length === 0) {
        return <div className="text-gray-400 text-center py-20 text-lg font-medium">No parking lots found matching your criteria.</div>;
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {parkingLots.map((lot) => (
                <div key={lot._id} className="group bg-white rounded-2xl shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col h-full">
                    {/* Mock Image / Map placeholder - Optional, using a gradient for now */}
                    <div className="h-40 bg-gradient-to-br from-indigo-50 to-blue-50 flex items-center justify-center relative overflow-hidden group-hover:scale-105 transition-transform duration-500">
                        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]"></div>
                        <span className="text-6xl">🅿️</span>
                        <div className="absolute top-4 right-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm backdrop-blur-sm ${lot.availableSlots > 0
                                    ? "bg-emerald-100/90 text-emerald-700 ring-1 ring-emerald-500/20"
                                    : "bg-rose-100/90 text-rose-700 ring-1 ring-rose-500/20"
                                }`}>
                                {lot.availableSlots > 0 ? "Available" : "Full"}
                            </span>
                        </div>
                    </div>

                    <div className="p-6 flex flex-col flex-grow">
                        <div className="mb-4">
                            <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-primary-600 transition-colors">{lot.name}</h3>
                            <p className="text-gray-500 text-sm font-medium flex items-center">
                                <svg className="w-4 h-4 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                {lot.address}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                                <p className="text-gray-400 text-xs font-semibold uppercase mb-1">Price</p>
                                <p className="text-primary-600 font-bold text-lg">${lot.pricePerHour}<span className="text-gray-400 text-sm font-normal">/hr</span></p>
                            </div>
                            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                                <p className="text-gray-400 text-xs font-semibold uppercase mb-1">Capacity</p>
                                <p className="text-gray-700 font-bold text-lg">{lot.availableSlots}<span className="text-gray-400 text-sm font-normal">/{lot.totalSlots}</span></p>
                            </div>
                        </div>

                        <div className="mt-auto pt-4 border-t border-gray-50">
                            <Link to={`/book/${lot._id}`} className="block w-full text-center bg-gray-900 text-white py-3 rounded-xl font-bold shadow-lg hover:bg-primary-600 hover:shadow-primary-500/30 transition-all duration-300 transform active:scale-95">
                                Book Now
                            </Link>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ParkingInfos;

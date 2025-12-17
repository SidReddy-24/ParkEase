import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { useEffect } from "react";

// Fix Leaflet's default icon path issues
let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom User Location Icon
const userIcon = L.divIcon({
    className: "user-location-marker",
    html: `<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
});

// Component to handle map view updates
const MapUpdater = ({ center, zoom }) => {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.flyTo(center, zoom || 13);
        }
    }, [center, zoom, map]);
    return null;
};

const Map = ({ parkingLots, center, userLocation }) => {
    // Default center if none provided (Londonish)
    const defaultPosition = [51.505, -0.09];
    const mapCenter = center || defaultPosition;

    return (
        <div className="h-full w-full">
            <MapContainer
                center={mapCenter}
                zoom={13}
                scrollWheelZoom={false}
                style={{ height: "100%", width: "100%" }}
            >
                <MapUpdater center={center} />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* User Location Marker */}
                {userLocation && (
                    <Marker position={userLocation} icon={userIcon}>
                        <Popup>
                            <span className="font-bold">You are here</span>
                        </Popup>
                    </Marker>
                )}

                {/* Parking Lot Markers */}
                {parkingLots.map((lot) => (
                    <Marker key={lot._id} position={[lot.location.lat, lot.location.lng]}>
                        <Popup>
                            <div className="text-sm min-w-[150px]">
                                <h3 className="font-bold text-base mb-1">{lot.name}</h3>
                                <p className="text-gray-600 mb-2 truncate">{lot.address}</p>
                                <div className="flex justify-between items-center bg-gray-50 p-2 rounded">
                                    <span className="font-bold text-primary-600">${lot.pricePerHour}/hr</span>
                                    <a href={`/book/${lot._id}`} className="block bg-primary-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-primary-700 transition">
                                        Book
                                    </a>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
};

export default Map;

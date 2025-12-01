import React, { useMemo } from "react";
import { GoogleMap, useLoadScript, MarkerF } from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "300px", 
  borderRadius: "0.375rem", 
};

const libraries = ["places"];

const VendorMap = ({ latitude, longitude, vendorName }) => {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
    libraries,
  });

  const center = useMemo(
    () => ({
      lat: parseFloat(latitude),
      lng: parseFloat(longitude),
    }),
    [latitude, longitude]
  );

  if (loadError) return <div>Error loading maps</div>;
  if (!isLoaded) return <div>Loading Map...</div>;

  if (isNaN(center.lat) || isNaN(center.lng)) {
    return (
      <div className="p-4 bg-light text-center">Invalid Map Coordinates</div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={15}
      options={{
        disableDefaultUI: false,
        mapTypeControl: false, // Optional: simplifies the UI
        streetViewControl: true,
      }}
    >
      <MarkerF position={center} title={vendorName} />
    </GoogleMap>
  );
};

export default React.memo(VendorMap);

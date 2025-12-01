import React, { useState, useEffect } from "react";
import api from "../api/api";
import "../static/styles/VendorSignUp.css";
import { useNavigate } from "react-router-dom";
import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from "use-places-autocomplete";
import { useLoadScript } from "@react-google-maps/api";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../constants";

const libraries = ["places"];

const VendorSignup = () => {

  const { isLoaded: scriptLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
    libraries,
  });
  const [formData, setFormData] = useState({
    vendor_name: "",
    vendor_description: "",
    vendor_address: "",
    vendor_phone_number: "",
    vendor_email: "",
    vendor_region: "",
    vendor_heritage: false,
    vendor_booking_option: false,
    vendor_dietary_preferences: [],
    vendor_cuisine_preferences: [],
    vendor_image: null,
    vendor_latitude: null,
    vendor_longitude: null,
  });

  const [responseMessage, setResponseMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [options, setOptions] = useState({
    cuisines: [],
    diets: [],
    regions: [],
  });
  const navigate = useNavigate();

  const {
    ready,
    value: placeValue,
    suggestions: { status, data: suggestionsData },
    setValue: setPlaceValue,
    clearSuggestions,
    init,
  } = usePlacesAutocomplete({
    // Disable automatic initialization
    initOnMount: false,
    debounce: 300,
  });
  //autocomplete start after script loaded
  useEffect(() => {
    if (scriptLoaded) {
      init();
    }
  }, [scriptLoaded, init]);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const filterRes = await api.get("api/filters/");        
        setOptions({
          cuisines: filterRes.data.cuisines,
          diets: filterRes.data.diets,
          regions: filterRes.data.regions,
        });
      } catch (error) {
        console.error("Failed to load form options", error);
        setResponseMessage("Error loading form options.");
      }
    };

    loadOptions();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "vendor_address") {
      setPlaceValue(value);
    }
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleFileChange = (e) => {
    setFormData({
      ...formData,
      vendor_image: e.target.files[0],
    });
  };

  const handleCheckboxChange = (e) => {
    const { name, value, checked } = e.target;
    const currentList = formData[name];
    const valueToStore = parseInt(value);

    if (checked) {
      setFormData({ ...formData, [name]: [...currentList, valueToStore] });
    } else {
      setFormData({
        ...formData,
        [name]: currentList.filter((item) => item !== valueToStore),
      });
    }
  };
  
  // handle address, lat, log
const handleAddressSelect = async (description) => {
  setPlaceValue(description, false);
  clearSuggestions();
  setFormData((prevData) => ({
    ...prevData,
    vendor_address: description,
  }));

  try {
    const results = await getGeocode({ address: description });
    const { lat, lng } = await getLatLng(results[0]);
    const fixedLat = parseFloat(lat).toFixed(6);
    const fixedLng = parseFloat(lng).toFixed(6);

    setFormData((prevData) => ({
      ...prevData,
      vendor_address: description,
      vendor_latitude: fixedLat,
      vendor_longitude: fixedLng,
    }));
    console.log(`Coords captured: ${fixedLat}, ${fixedLng}`);
  } catch (error) {
    console.error("Error fetching coordinates", error);
  }
};

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault(); // STOP page reload
    setIsLoading(true);
    setResponseMessage("");
    const dataToSend = new FormData();
    // Append all fields to FormData
    Object.keys(formData).forEach((key) => {
      const value = formData[key];
      if (
        key === "vendor_cuisine_preferences" ||
        key === "vendor_dietary_preferences"
      ) {
        value.forEach((id) => dataToSend.append(key, id));
      } else if (key === "vendor_image") {
        if (value instanceof File) dataToSend.append(key, value);
      } else if (key === "vendor_hours") {
        if (value && value.length > 0)
          dataToSend.append("hours_json", JSON.stringify(value));
      } else {
        if (value !== null && value !== undefined)
          dataToSend.append(key, value);
      }
    });

    try {
      await api.post("api/vendor/signup/", dataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResponseMessage("Business Registration successful! Redirecting...");
      setTimeout(() => {
        // Force Logout, Next time implement refresh token
        localStorage.removeItem(ACCESS_TOKEN);
        localStorage.removeItem(REFRESH_TOKEN); 

        // REDIRECT TO LOGIN
        navigate("/login");
      }, 2000);
    } catch (error) {
      console.error(error);
      if (error.response && error.response.data) {
        // Show the specific error from the backend (e.g., "Name already exists")
        setResponseMessage("Error: " + JSON.stringify(error.response.data));
      } else {
        setResponseMessage("Failed to register profile.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Render
  if (loadError) return <div>Error loading Google Maps API</div>;  

  return (
    <div className="container mt-5 page-content-spacer">
      <h2 className="text-center mb-4">Business Vendor Registration</h2>
      <form onSubmit={handleSubmit}>
        <div className="row">
          {/* Vendor Name */}
          <div className="col-md-6 mb-3">
            <label htmlFor="vendor_name" className="form-label">
              Name of Business
            </label>
            <input
              type="text"
              className="form-control"
              name="vendor_name"
              value={formData.vendor_name}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="row">
          {/* Vendor Description */}
          <div className="col mb-3">
            <label htmlFor="vendor_description" className="form-label">
              Description of Business
            </label>
            <input
              type="text"
              className="form-control"
              name="vendor_description"
              value={formData.vendor_description}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="row">
          <div className="col mb-3 position-relative">
            <label htmlFor="vendor_address" className="form-label">
              Business Address
            </label>
            <input
              type="text"
              className="form-control"
              name="vendor_address"
              value={placeValue}
              onChange={handleChange}
              disabled={!ready} // Only disable if map script not loaded
              placeholder={
                ready ? "Start typing address..." : "Loading Maps..."
              }
              required
            />
            {status === "OK" && (
              <ul
                className="list-group position-absolute w-100 shadow"
                style={{ zIndex: 1000 }}
              >
                {suggestionsData.map((suggestion) => (
                  <li
                    key={suggestion.place_id}
                    className="list-group-item list-group-item-action py-2"
                    onClick={() => handleAddressSelect(suggestion.description)}
                    style={{ cursor: "pointer" }}
                  >
                    {suggestion.description}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="row">
          {/* Vendor Email */}
          <div className="col-md-6 mb-3">
            <label htmlFor="vendor_email" className="form-label">
              Business Email
            </label>
            <input
              type="email"
              className="form-control"
              name="vendor_email"
              value={formData.vendor_email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Vendor Phone Number */}
          <div className="col-md-6 mb-3">
            <label htmlFor="vendor_phone_number" className="form-label">
              Vendor Phone Number
            </label>
            <input
              type="text"
              className="form-control"
              name="vendor_phone_number"
              value={formData.vendor_phone_number}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="row">
          {/* Vendor heritage */}
          <div className="col-md-6 mb-3">
            <label htmlFor="vendor_heritage" className="form-label">
              Heritage Business?
            </label>
            <select
              className="form-select"
              name="vendor_heritage"
              value={formData.vendor_heritage}
              onChange={handleChange}
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </div>

          {/* Vendor Booking Option */}
          <div className="col-md-6 mb-3">
            <label htmlFor="vendor_booking_option" className="form-label">
              Business Accepts Bookings?
            </label>
            <select
              className="form-select"
              name="vendor_booking_option"
              value={formData.vendor_booking_option}
              onChange={handleChange}
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </div>
        </div>

        {/* Vendor Region dropdown*/}
        <div className="mb-3">
          <label htmlFor="vendor_region" className="form-label">
            Regional Location
          </label>
          <select
            className="form-select"
            name="vendor_region"
            onChange={handleChange}
          >
            <option value="">Select Region</option>
            {options.regions.map((region) => (
              <option key={region.region_id} value={region.region_id}>
                {region.region_name}
              </option>
            ))}
          </select>
        </div>

        {/* Vendor Dietary Preference */}
        <div className="mb-3">
          <label className="form-label">Dietary Options</label>
          <div className="d-flex flex-wrap gap-3 border p-2 rounded">
            {options.diets.map((diet) => (
              <div key={diet.diet_id} className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="vendor_dietary_preferences"
                  value={diet.diet_id}
                  checked={formData.vendor_dietary_preferences.includes(
                    diet.diet_id
                  )}
                  onChange={handleCheckboxChange}
                />
                <label className="form-check-label">{diet.diet_name}</label>
              </div>
            ))}
          </div>
        </div>

        {/* Vendor Cuisine Preference */}
        <div className="mb-3">
          <label className="form-label">Cuisine Types</label>
          <div className="d-flex flex-wrap gap-3 border p-2 rounded">
            {options.cuisines.map((cuisine) => (
              <div key={cuisine.cuisine_id} className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="vendor_cuisine_preferences"
                  value={cuisine.cuisine_id}
                  checked={formData.vendor_cuisine_preferences.includes(
                    cuisine.cuisine_id
                  )}
                  onChange={handleCheckboxChange}
                />
                <label className="form-check-label">
                  {cuisine.cuisine_name}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Vendor Image */}
        <div className="mb-3">
          <label htmlFor="vendor_image" className="form-label">
            Vendor Image
          </label>
          <input
            type="file"
            className="form-control"
            name="vendor_image"
            onChange={handleFileChange}
            required
          />
        </div>

        {/* Submit Button */}
        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? "Registering..." : "Register"}
        </button>
      </form>

      {responseMessage && (
        <div
          className={`mt-4 alert ${
            responseMessage.includes("error") ? "alert-danger" : "alert-success"
          }`}
        >
          {responseMessage}
        </div>
      )}
    </div>
  );
};

export default VendorSignup;

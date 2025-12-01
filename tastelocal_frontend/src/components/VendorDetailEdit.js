import React, { useState, useEffect } from "react";
import api from "../api/api";
import "../static/styles/VendorSignUp.css"; 
import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from "use-places-autocomplete";
import { useLoadScript } from "@react-google-maps/api";

const DAY_MAPPING = {
  0: "Mon",
  1: "Tue",
  2: "Wed",
  3: "Thu",
  4: "Fri",
  5: "Sat",
  6: "Sun",
};
const libraries = ["places"];

const VendorDetailEdit = () => {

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
    vendor_hours: [],
    vendor_latitude: null, 
    vendor_longitude: null,
  });

  const [currentImageUrl, setCurrentImageUrl] = useState(null); // To preview existing image
  const [responseMessage, setResponseMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [options, setOptions] = useState({
    cuisines: [],
    diets: [],
    regions: [],
  });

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

  // Fetch Options and Existing Vendor Data
  useEffect(() => {
    const loadData = async () => {
      try {
        // promise.all, fetch both api in Parallel for speed, however, if one fail both fail
        const [filterRes, vendorRes] = await Promise.all([
          api.get("api/filters/"),
          api.get("api/vendor/update/"),
        ]);
        setOptions({
          cuisines: filterRes.data.cuisines,
          diets: filterRes.data.diets,
          regions: filterRes.data.regions,
        });

        const data = vendorRes.data;
        const initialAddress = data.vendor_address || "";

        setFormData({
          vendor_name: data.vendor_name,
          vendor_description: data.vendor_description,
          vendor_address: data.vendor_address,
          vendor_phone_number: data.vendor_phone_number,
          vendor_email: data.vendor_email,
          vendor_region: data.vendor_region,
          vendor_heritage: data.vendor_heritage,
          vendor_booking_option: data.vendor_booking_option,
          vendor_dietary_preferences: data.vendor_dietary_preferences.map((d) =>
            typeof d === "object" ? d.diet_id : d
          ),
          vendor_cuisine_preferences: data.vendor_cuisine_preferences.map((c) =>
            typeof c === "object" ? c.cuisine_id : c
          ),
          vendor_hours: data.hours || [],
          vendor_image: null, // Reset file input
          vendor_latitude: data.vendor_latitude || null,
          vendor_longitude: data.vendor_longitude || null,
        });

        // Store the existing image URL for display
        setCurrentImageUrl(data.vendor_image);

        setPlaceValue(initialAddress, false);
        
      } catch (error) {
        console.error("Failed to load vendor data", error);
        setResponseMessage("Error loading your profile.");
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [setPlaceValue]);

  // initialize google map
  useEffect(() => {
    // If the library is already ready, do nothing
    if (ready) return;

    // Check if script is loaded
    if (window.google && window.google.maps) {
      init();
    } else {
      // If not loaded yet, check every 200ms
      const intervalId = setInterval(() => {
        if (window.google && window.google.maps) {
          init();
          clearInterval(intervalId);
        }
      }, 200);

      return () => clearInterval(intervalId);
    }
  }, [init, ready]);

    const handleChange = (e) => {
      const { name, value } = e.target;
      // Sync address input with the hook's value state
      if (name === "vendor_address") {
        setPlaceValue(value);
      }
      // Update all other form fields normally
      setFormData({ ...formData, [name]: value });
    };

    const handleAddressSelect = async (description) => {
      // Set the hook's value and disable suggestions
      setPlaceValue(description, false);
      clearSuggestions();

      // Update the address string in the main form data
      setFormData((prevData) => ({
        ...prevData,
        vendor_address: description,
      }));

      try {
        const results = await getGeocode({ address: description });
        const { lat, lng } = await getLatLng(results[0]);

        // 6 decimal places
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
        setResponseMessage("Error geocoding address. Please try again.");
      }
    };

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFormData({ ...formData, vendor_image: e.target.files[0] });
      // Create a temporary preview URL
      setCurrentImageUrl(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleCheckboxChange = (e) => {
    const { name, value, checked } = e.target;
    const currentList = formData[name];
    const valueToStore = parseInt(value);
    if (checked) {
      // Add to array
      setFormData({ ...formData, [name]: [...currentList, valueToStore] });
    } else {
      // Remove from array
      setFormData({
        ...formData,
        [name]: currentList.filter((item) => item !== valueToStore),
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // STOP page reload
    setIsLoading(true);
    setResponseMessage("");

    // Create FormData object for file upload
    const dataToSend = new FormData();

    // Append all fields to FormData
    Object.keys(formData).forEach((key) => {
      const value = formData[key];

      if (
        key === "vendor_cuisine_preferences" ||
        key === "vendor_dietary_preferences"
      ) {
        // Append list items individually so django sees them as a list
        value.forEach((id) => {
          dataToSend.append(key, id);
        });
        // Only append if a NEW file was chosen, checks if its a URL String from previously uploaded image and do nothing
      } else if (key === "vendor_image") {
        if (value instanceof File) {
          dataToSend.append(key, value);
        }
      } else if (key === "vendor_hours") {
        // send it as a string under the key 'hours_json' to match the serializer
        if (value && value.length > 0) {
          dataToSend.append("hours_json", JSON.stringify(value));
        }
      } else {
        // This ensures lat/lng and other simple fields are appended
        if (value !== null && value !== undefined) {
          dataToSend.append(key, value);
        }
      }
    });

    try {
      // PATCH request for updates
      await api.patch("api/vendor/update/", dataToSend);

      setResponseMessage("Profile updated successfully!");
      // Refresh the page after 2 seconds
      setTimeout(() => {
        window.location.reload();
      }, 2000);

    } catch (error) {
      console.error(
        "Load Error Details:",
        error.response ? error.response.data : error.message
      );
      setResponseMessage("Failed to update profile. Check console.");
    } finally {
      setIsLoading(false);
    }
  };
  // Calculate which days are currently in use
  const usedDays = formData.vendor_hours.map((h) => h.day_of_week);
  if (loadError)
    return <div className="text-danger">Error loading Google Maps</div>;
  if (isLoading)
    return <div className="container mt-5">Loading Profile...</div>;

  // console.log("----------------Debug Maps----------------");
  // console.log("Is script loaded?", !!window.google && !!window.google.maps);
  // console.log("Is hook ready?", ready);
  // console.log("Current Input Value:", placeValue);
  // console.log("Status:", status);
  // console.log("Data:", suggestionsData);
  // console.log("------------------------------------------");

  return (
    <div className="container mt-5 vendor-edit-form">
      <h2 className="text-center mb-4">Edit Business Details</h2>
      <form onSubmit={handleSubmit}>
        {/* Example: Vendor Name */}
        <div className="row">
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
          {/* Vendor Address */}
          <div className="col-md-6 mb-3 position-relative">
            <label htmlFor="vendor_address" className="form-label">
              Business Address
            </label>
            <input
              type="text"
              className="form-control"
              name="vendor_address"
              value={placeValue}
              onChange={handleChange}
              // only disable if trying to type new searches but Maps isn't ready
              // But should allow them to see the text loaded from backend
              disabled={!ready}
              placeholder={
                ready ? "Start typing address..." : "Loading address service..."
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

        {/* Business hours */}
        <div className="mb-3 border p-3 rounded">
          <h4>Operating Hours</h4>
          {formData.vendor_hours.map((hour, index) => (
            <div key={index} className="row mb-2">
              {/* Day Selector*/}
              <div className="col-3">
                <select
                  className="form-select"
                  value={hour.day_of_week}
                  onChange={(e) => {
                    const newDay = parseInt(e.target.value);

                    // LOGIC GUARD: Stop if this day is already used by another row
                    if (
                      usedDays.includes(newDay) &&
                      newDay !== hour.day_of_week
                    ) {
                      alert(
                        "This day is already selected. Please choose another or delete the existing one."
                      );
                      return;
                    }

                    const newHours = [...formData.vendor_hours];
                    newHours[index].day_of_week = newDay;
                    setFormData({ ...formData, vendor_hours: newHours });
                  }}
                >
                  {Object.entries(DAY_MAPPING).map(([key, value]) => {
                    const dayIndex = parseInt(key);

                    // Check if this specific day is taken by ANY OTHER row
                    const isTaken =
                      usedDays.includes(dayIndex) &&
                      dayIndex !== hour.day_of_week;

                    return (
                      <option
                        key={key}
                        value={key}
                        disabled={isTaken} // prevents clicking
                        style={
                          isTaken ? { color: "#999", fontStyle: "italic" } : {}
                        }
                      >
                        {value} {isTaken ? "(Taken)" : ""}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Open Time */}
              <div className="col-4">
                <input
                  type="time"
                  className="form-control"
                  value={hour.open_time}
                  onChange={(e) => {
                    const newHours = [...formData.vendor_hours];
                    newHours[index].open_time = e.target.value;
                    setFormData({ ...formData, vendor_hours: newHours });
                  }}
                />
              </div>

              {/* Close Time */}
              <div className="col-4">
                <input
                  type="time"
                  className="form-control"
                  value={hour.close_time}
                  onChange={(e) => {
                    const newHours = [...formData.vendor_hours];
                    newHours[index].close_time = e.target.value;
                    setFormData({ ...formData, vendor_hours: newHours });
                  }}
                />
              </div>
              {/* button to remove day timeslot */}
              <div className="col-1 d-flex align-items-center">
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  aria-label="Remove"
                  onClick={() => {
                    // 1. Make a copy of the current array
                    const newHours = [...formData.vendor_hours];

                    // 2. Remove the item at the current index
                    newHours.splice(index, 1);

                    // 3. Update state
                    setFormData({ ...formData, vendor_hours: newHours });
                  }}
                >
                  &times; {/* a nice "X" symbol */}
                </button>
              </div>
            </div>
          ))}

          {/* Button to add day timeslot  */}
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            disabled={formData.vendor_hours.length >= 7}
            onClick={() => {
              // Smartly find the first day (0-6) that is NOT in usedDays
              let nextDay = 0;
              for (let i = 0; i < 7; i++) {
                if (!usedDays.includes(i)) {
                  nextDay = i;
                  break;
                }
              }

              setFormData({
                ...formData,
                vendor_hours: [
                  ...formData.vendor_hours,
                  {
                    day_of_week: nextDay,
                    open_time: "09:00",
                    close_time: "22:00",
                  },
                ],
              });
            }}
          >
            Add Day
          </button>
        </div>

        <div className="row">
          {/* Show Current Image */}
          {currentImageUrl && (
            <div className="text-center col-6 mb-3">
              <img
                src={currentImageUrl}
                alt="Current Business"
                className="img-fluid rounded shadow"
              />
            </div>
          )}

          {/* Image Input Label Change */}
          <div className="col-6 mb-3">
            <label htmlFor="vendor_image" className="form-label">
              Update Vendor Image (Optional)
            </label>
            <input
              type="file"
              className="form-control"
              name="vendor_image"
              onChange={handleFileChange}
            />
          </div>
        </div>
        {/* Save Button */}
        <button type="submit" className="btn btn-success" disabled={isLoading}>
          {isLoading ? "Saving..." : "Save Changes"}
        </button>
      </form>

      {responseMessage && (
        <div
          className={`mt-4 alert ${
            responseMessage.includes("Failed") ||
            responseMessage.includes("Error")
              ? "alert-danger"
              : "alert-success"
          }`}
        >
          {responseMessage}
        </div>
      )}
    </div>
  );
}


export default VendorDetailEdit;
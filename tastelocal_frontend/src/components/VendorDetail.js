import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/api";
import "../App.css";
import MenuModal from "./MenuModal";
import VendorReview from "./VendorReview"
import UserBookingForm from "./UserBookingForm";
import VendorMap from "./VendorMap";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function VendorDetail() {
  const { id } = useParams(); // get vendor_id from URL
  const [vendor, setVendor] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [showMenuModal, setShowMenuModal] = useState(false);

  useEffect(() => {
    api
      .get(`api/vendor/${id}/`)
      .then((response) => setVendor(response.data.VendorDetail))
      .catch((error) => console.error("Error loading vendor:", error));

    api
      .get(`api/menu/${id}/`)
      .then((response) => setMenuItems(response.data.MenuItem))
      .catch((error) => console.error("Error loading menu:", error));
  }, [id]);
 
  if (!vendor) return <p>Loading vendor...</p>;

  console.log("Lat:", vendor.vendor_latitude, "Lng:", vendor.vendor_longitude);

  const hasCoordinates = vendor.vendor_latitude && vendor.vendor_longitude;

  return (
    <div className="container page-content-spacer">
      <div className="mb-4">
        <h1 className="fw-bold display-5">{vendor.vendor_name}</h1>
        <div className="d-flex align-items-center gap-3 text-muted">
          {/* Vendor region and cuisine preferences */}
          <span className="text-secondary">
            {vendor.vendor_region?.region_name} •
            {vendor.vendor_cuisine_preferences
              ?.map((c) => " " + c.cuisine_name)
              .join(", ")}
          </span>
        </div>
      </div>

      {/* image section */}

      <div className="row">
        <div className="col-12 col-md-6 mb-4">
          {vendor.vendor_image && (
            <img
              src={vendor.vendor_image}
              alt={vendor.vendor_name}
              className="img-fluid rounded shadow"
              style={{ width: "100%", objectFit: "cover", height: "400px" }}
            />
          )}
        </div>

        {/* Description section */}

        <div className="col-12 col-md-6">
          <p className="Vendor_Text">{vendor.vendor_description}</p>
          <ul className="Vendor_Detail_list">
            <li>Contact: {vendor.vendor_phone_number}</li>
            <li>Email: {vendor.vendor_email}</li>
            <li>
              <button
                className="btn btn-link p-0 align-baseline"
                onClick={() => setShowMenuModal(true)}
              >
                View Menu
              </button>
            </li>
            <li>
              Dietary Preference:{" "}
              {vendor.vendor_dietary_preferences
                ?.map((diet) => diet.diet_name)
                .join(", ")}
            </li>
            <li>Heritage: {vendor.vendor_heritage ? "Yes" : "No"} </li>
          </ul>
        </div>
      </div>

      <hr />

      {/* === Map Section === */}
      {hasCoordinates && (
        <div className="row mb-4">
          <div className="col-12">
            <h4>Location on Map</h4>
            <VendorMap
              latitude={vendor.vendor_latitude}
              longitude={vendor.vendor_longitude}
              vendorName={vendor.vendor_name}
            />
            <p className="mt-2 text-muted">Address: {vendor.vendor_address}</p>
          </div>
        </div>
      )}

      <hr />

      {/* === Operating Hours === */}
      <li className="mt-3 operating-hours-list">
        <strong>Operating Hours:</strong>
        {vendor.vendor_hours && vendor.vendor_hours.length > 0 ? (
          <table
            className="table table-sm table-borderless mb-0 mt-1"
            style={{ maxWidth: "300px" }}
          >
            <tbody>
              {vendor.vendor_hours
                // Sort by day (0=Mon, 6=Sun) to ensure correct order
                .sort((a, b) => a.day_of_week - b.day_of_week)
                .map((hour) => (
                  <tr key={hour.day_of_week}>
                    <td
                      className="ps-0 py-0 text-muted"
                      style={{ width: "50px" }}
                    >
                      {DAYS[hour.day_of_week]}
                    </td>
                    <td className="py-0">
                      {/* slice(0,5) turns "09:00:00" into "09:00" */}
                      {hour.open_time.slice(0, 5)} -{" "}
                      {hour.close_time.slice(0, 5)}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          <p className="text-muted fst-italic ms-2">Hours not available</p>
        )}
      </li>

      <hr />

      <UserBookingForm vendorId={id} vendor={vendor} />

      <hr />

      {/* Review Component */}
      <VendorReview vendorId={id} />

      {/* MenuModal component */}
      <MenuModal
        show={showMenuModal}
        handleClose={() => setShowMenuModal(false)}
        vendorName={vendor.vendor_name}
        menuItems={menuItems}
      />
    </div>
  );
}

export default VendorDetail;

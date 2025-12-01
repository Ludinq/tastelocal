import React, { useState }  from "react";
import VendorDetailEdit from "./VendorDetailEdit";
import VendorMenuEdit from "./VendorMenuEdit"; 
import VendorBooking from "./VendorBooking";

const VendorDashboard = () => {
  const [activeTab, setActiveTab] = useState("VendorProfile");


  return (
    <div className="vendor-dashboard container page-content-spacer">
      {/* Tab Navigation */}
      <ul className="nav nav-underline mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${
              activeTab === "VendorProfile" ? "active" : ""
            }`}
            onClick={() => setActiveTab("VendorProfile")}
            type="button"
          >
            Vendor Profile Update
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "VendorMenu" ? "active" : ""}`}
            onClick={() => setActiveTab("VendorMenu")}
            type="button"
          >
            Menu Update
          </button>
        </li>

        <li className="nav-item">
          <button
            className={`nav-link ${
              activeTab === "VendorBookings" ? "active" : ""
            }`}
            onClick={() => setActiveTab("VendorBookings")}
            type="button"
          >
            Manage Booking
          </button>
        </li>
      </ul>

      {/* Tab Content Area */}
      <div className="tab-content">
        {activeTab === "VendorProfile" && (
          <div>
            <VendorDetailEdit />
          </div>
        )}

        {activeTab === "VendorMenu" && (
          <div>
            <VendorMenuEdit />
          </div>
        )}

        {activeTab === "VendorBookings" && (
          <div>
            <VendorBooking />
          </div>
        )}
      </div>
    </div>
  );
};
export default VendorDashboard;





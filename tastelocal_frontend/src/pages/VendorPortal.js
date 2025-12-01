import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import VendorDashboard from "../components/VendorDashboard";

const VendorPortal = () => {
  
  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <Header />
      <VendorDashboard />
      <Footer />
    </div>
  );
};

export default VendorPortal;

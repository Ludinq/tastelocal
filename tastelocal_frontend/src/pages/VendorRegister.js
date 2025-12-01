import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import VendorSignup from "../components/VendorSignup";

const VendorRegister = () => {
  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <Header />
      <VendorSignup />
      <Footer />
    </div>
  );
};

export default VendorRegister;
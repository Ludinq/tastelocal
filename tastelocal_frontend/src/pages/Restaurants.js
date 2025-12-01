import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import VendorLists from "../components/VendorLists";

const Restaurants = () => {
  return (
    <div style={{ padding: "10px", textAlign: "center" }}>
      <Header />
      <VendorLists />
      <Footer />
    </div>
  );
};

export default Restaurants;

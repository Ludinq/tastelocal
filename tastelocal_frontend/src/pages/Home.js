import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import HeroBanner from "../components/HeroBanner";
import Portlet from "../components/Portlet";

function Home() {
  return (
    <div className="Home">
      <Header />
      <HeroBanner />
        <Portlet />
      <Footer />
    </div>
  );
}

export default Home;

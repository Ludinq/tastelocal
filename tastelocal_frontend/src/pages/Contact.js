import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import "../App.css";

function Contact() {
  return (
    <div>
      <Header />
      <div>
        <h1>Contact Us.</h1>
        <p>
          <div className="row">Email us: TasteLocal@gmail.com</div>
          <div className="row">Contact us: 98765432</div>
        </p>
        <Footer />
      </div>
    </div>
  );
}

export default Contact;

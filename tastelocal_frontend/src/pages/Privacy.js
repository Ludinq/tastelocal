import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";


function Privacy() {
  return (
    <div>
      <Header />
      <div>
        <h1>Privacy Policy for TasteLocal</h1>
        <ul>
          <li>
            <h4>1. Introduction</h4> 
            Welcome to TasteLocal ("we," "our," or "us"). We are committed to
            protecting your personal information and your right to privacy. If
            you have any questions or concerns about our policy or our practices
            with regards to your personal information, please contact us at
            [Contact Email Address]. When you visit our website [Website URL]
            and use our services, you trust us with your personal information.
            We take your privacy very seriously. In this privacy policy, we seek
            to explain to you in the clearest way possible what information we
            collect, how we use it, and what rights you have in relation to it.
          </li>
          <li>
            <h4>2. Information We Collect</h4> 
            We collect personal information
            that you voluntarily provide to us when registering at the Services,
            expressing an interest in obtaining information about us or our
            products and services, when participating in activities on the
            Services (such as posting reviews or contacting vendors), or
            otherwise contacting us. The personal information that we collect
            depends on the context of your interactions with us and the
            Services, the choices you make, and the products and features you
            use. The personal information we collect can include the following:
            Personal Identity Information: Name, email address, phone number,
            and postal address. Credentials: Passwords, password hints, and
            similar security information used for authentication and account
            access. Payment Data: We may collect data necessary to process your
            payment if you make purchases (e.g., credit card number, security
            code), though this is typically handled by our payment processor
            partners (e.g., Stripe/PayPal). User-Generated Content: Reviews,
            ratings, photos of food, and vendor profiles that you post publicly.
            Automatically Collected Information We automatically collect certain
            information when you visit, use, or navigate the Services. This
            information does not reveal your specific identity (like your name
            or contact information) but may include device and usage
            information, such as your IP address, browser and device
            characteristics, operating system, language preferences, referring
            URLs, device name, country, location, and information about how and
            when you use our Services.
          </li>
          <li>
            <h4>3. How We Use Your Information</h4>
            We use personal information collected via our Services for a variety
            of business purposes described below: To facilitate account creation
            and logon process. To send you marketing and promotional
            communications. (You can opt-out at any time). To fulfill and manage
            your orders/bookings. To post testimonials and reviews. To improve
            our Services. We may use your information to request feedback and to
            contact you about your use of our Services. To enforce our terms,
            conditions, and policies.
          </li>
        </ul>
        <Footer />
      </div>
    </div>
  );
}

export default Privacy;

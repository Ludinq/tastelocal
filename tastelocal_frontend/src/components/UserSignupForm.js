import React, { useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

const UserSignupForm = () => {
  const [formData, setFormData] = useState({
    username: "",
    first_name: "",
    last_name: "",
    password: "",
    confirm_password: "",
    email: "",    
  });

  const [responseMessage, setResponseMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirm_password) {
      setResponseMessage("Error: Passwords do not match.");
      return; 
    }

    setIsLoading(true);
    setResponseMessage(""); // Clear previous messages

    try{
      //remove confirm_password before sending to backend
      const { confirm_password, ...dataToSend } = formData;
      const response = await api.post("api/signup/", dataToSend);
      setResponseMessage("Registration successful! Redirecting to login...");
      console.log(response.data);

      //Wait 2 seconds, then redirect
      setTimeout(() => {
        navigate("/login"); 
      }, 2000);
      
    }  catch (error) {
      setResponseMessage("An error occurred. Please try again.");
      console.error(error);
    } finally {
      setIsLoading(false); 
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Account Signup</h2>
      <form onSubmit={handleSubmit} className="needs-validation" noValidate>
        <div className="row">
          {/* username */}
          <div className="col-md-6 mb-3">
            <label htmlFor="username" className="form-label">
              Username
            </label>
            <input
              type="text"
              className="form-control"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email */}
          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <input
              type="email"
              className="form-control"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="row">
          {/* first_name */}
          <div className="col-md-6 mb-3">
            <label htmlFor="first_name" className="form-label">
              First Name
            </label>
            <input
              type="text"
              className="form-control"
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              required
            />
          </div>
          {/* last_name */}
          <div className="col-md-6 mb-3">
            <label htmlFor="last_name" className="form-label">
              Last Name
            </label>
            <input
              type="text"
              className="form-control"
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="row">
        {/* password */}
        <div className="col-md-6 mb-3">
          <label htmlFor="password" className="form-label">
            password
          </label>
          <input
            type="password"
            className="form-control"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

         {/* confirm_password */}
        <div className="col-md-6 mb-3">
          <label htmlFor="confirm_password" className="form-label">
            Confirm Password
          </label>
          <input
            type="password"
            className="form-control"
            id="confirm_password"
            name="confirm_password"
            value={formData.confirm_password}
            onChange={handleChange}
            required
          />
        </div>
        </div>

        {/* Submit Button */}
        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? "Registering..." : "Submit"}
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

export default UserSignupForm;

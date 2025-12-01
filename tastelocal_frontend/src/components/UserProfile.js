import React, { useState, useEffect } from "react";
import api from "../api/api";
import { getData } from "country-list";
import "../App.css";

const COUNTRIES = getData().map((c) => c.name);

const UserProfile = () => {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    nationality: "",
    user_dietary_preferences: [],
    user_cuisine_preferences: [],
  });

  const [options, setOptions] = useState({
    cuisines: [],
    diets: [],
  });

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [passwords, setPasswords] = useState({
    old_password: "",
    new_password: "",
    confirm_password: ""
  });

useEffect(() => {
  const loadProfile = async () => {
    try {      
      const [profileRes, filterRes] = await Promise.all([
        api.get("api/profile/update/"),
        api.get("api/filters/"), 
      ]);

      const data = profileRes.data;

      setOptions({
        cuisines: filterRes.data.cuisines,
        diets: filterRes.data.diets,
      });

      setFormData({
        // Use || "" to convert nulls immediately
        first_name: data.first_name || "",
        last_name: data.last_name || "",
        email: data.email || "",
        phone_number: data.phone_number || "",
        nationality: data.nationality || "",

        user_dietary_preferences: data.user_dietary_preferences.map((d) =>
          typeof d === "object" ? d.diet_id : d
        ),
        user_cuisine_preferences: data.user_cuisine_preferences.map((c) =>
          typeof c === "object" ? c.cuisine_id : c
        ),
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  loadProfile();
}, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCheckboxChange = (e) => {
    const { name, value, checked } = e.target;
    const id = parseInt(value);
    const currentList = formData[name];

    if (checked) {
      
      setFormData({ ...formData, [name]: [...currentList, id] });
    } else {
      
      setFormData({
        ...formData,
        [name]: currentList.filter((item) => item !== id),
      });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (passwords.new_password !== passwords.confirm_password) {
        alert("New passwords do not match!");
        return; 
    }

    try {
        // Only send old and new password to backend (Backend doesn't care about confirm)
        await api.post("api/profile/changepassword/", {
            old_password: passwords.old_password,
            new_password: passwords.new_password
        });
        
        alert("Password changed successfully!");

        setPasswords({ old_password: "", new_password: "", confirm_password: "" });
    } catch (error) {
        alert(error.response?.data?.error || "Failed to change password");
    }
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await api.patch("api/profile/update/", formData);
      setMessage("Profile updated successfully!"); 
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      console.error(error);
      setMessage("Failed to update profile.");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="container page-content-spacer">
      <h2>Edit Profile</h2>
      {message && <div className="alert alert-info">{message}</div>}

      <form onSubmit={handleSubmit}>
        <div className="row mb-3">
          <div className="col">
            <label className="form-label">First Name</label>
            <input
              type="text"
              name="first_name"
              className="form-control"
              value={formData.first_name}
              onChange={handleChange}
            />
          </div>
          <div className="col">
            <label className="form-label">Last Name</label>
            <input
              type="text"
              name="last_name"
              className="form-control"
              value={formData.last_name}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            name="email"
            className="form-control"
            value={formData.email}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Phone Number</label>
          <input
            type="text"
            name="phone_number"
            className="form-control"
            value={formData.phone_number}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Nationality</label>
          <select
            name="nationality"
            className="form-select"
            value={formData.nationality || ""}
            onChange={handleChange}
          >
            <option value="">Select Nationality</option>

            {COUNTRIES.map((nation) => (
              <option key={nation} value={nation}>
                {nation}
              </option>
            ))}
          </select>
        </div>

        <hr className="my-4" />

        {/* === Dietary Preferences === */}
        <div className="mb-4">
          <label className="form-label fw-bold">Dietary Preferences</label>
          <div className="d-flex flex-wrap gap-3 border p-3 rounded bg-light">
            {options.diets.map((diet) => (
              <div key={diet.diet_id} className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="user_dietary_preferences"
                  value={diet.diet_id}
                  checked={formData.user_dietary_preferences.includes(
                    diet.diet_id
                  )}
                  onChange={handleCheckboxChange}
                />
                <label className="form-check-label">{diet.diet_name}</label>
              </div>
            ))}
          </div>
        </div>

        {/* === Cuisine Preferences === */}
        <div className="mb-4">
          <label className="form-label fw-bold">Cuisine Preferences</label>
          <div className="d-flex flex-wrap gap-3 border p-3 rounded bg-light">
            {options.cuisines.map((cuisine) => (
              <div key={cuisine.cuisine_id} className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="user_cuisine_preferences"
                  value={cuisine.cuisine_id}
                  checked={formData.user_cuisine_preferences.includes(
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

        <button type="submit" className="btn btn-primary">
          Save Changes
        </button>
      </form>

      <hr className="my-5" />

      <h3>Change Password</h3>
      <form
        onSubmit={handlePasswordChange}
        className="bg-light p-4 rounded border"
      >
        {/* Old Password */}
        <div className="mb-3">
          <label className="form-label">Current Password</label>
          <input
            type="password"
            className="form-control"
            value={passwords.old_password}
            onChange={(e) =>
              setPasswords({ ...passwords, old_password: e.target.value })
            }
            required
          />
        </div>

        {/* New Password */}
        <div className="mb-3">
          <label className="form-label">New Password</label>
          <input
            type="password"
            className="form-control"
            value={passwords.new_password}
            onChange={(e) =>
              setPasswords({ ...passwords, new_password: e.target.value })
            }
            required
            minLength={6} // Basic HTML5 validation
          />
        </div>

        {/* Confirm Password */}
        <div className="mb-3">
          <label className="form-label">Confirm New Password</label>
          <input
            type="password"
            className={`form-control ${
              // Visual feedback: Red border if they don't match
              passwords.confirm_password &&
              passwords.new_password !== passwords.confirm_password
                ? "is-invalid"
                : ""
            }`}
            value={passwords.confirm_password}
            onChange={(e) =>
              setPasswords({ ...passwords, confirm_password: e.target.value })
            }
            required
          />
          <div className="invalid-feedback">Passwords must match.</div>
        </div>

        <button type="submit" className="btn btn-warning">
          Update Password
        </button>
      </form>
    </div>
  );
};

export default UserProfile;

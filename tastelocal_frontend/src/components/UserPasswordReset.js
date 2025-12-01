import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/api";

function UserPasswordReset() {
  const { uid, token } = useParams(); // Grab data from URL
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.patch(
        "api/password-reset-complete/",
        {
          password: password,
          token: token,
          uidb64: uid, // Django expects 'uidb64'
        }
      );

      if (response.status === 200) {
        alert("Password Reset Successful!");
        navigate("/login");
      }
    } catch (error) {
      alert("Something went wrong. Link may be expired.");
    }
  };

  return (
    <div>
      <h2>Reset Password</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder="New Password"
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Submit</button>
      </form>
    </div>
  );
}

export default UserPasswordReset;

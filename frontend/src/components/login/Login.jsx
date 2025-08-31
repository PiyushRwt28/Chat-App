import React, { useState } from "react";
import "./Login.css";
import { useNavigate } from "react-router-dom";
import picture from "../../Assets/picture.jpg";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed");
        setLoading(false);
        return;
      }

      // ✅ Login success
      alert("Welcome Back!");
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/chat");
      
    } catch (err) {
      setError("Server error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div
        className="login-wrapper"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${picture})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="login-page">
          <div className="form-container">
            <h1>Login to your Account</h1>

            {error && <p className="error-text">{error}</p>}

            <label>
              <span>Email :</span>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              <span>Password :</span>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </label>

            <button type="submit" className="btn" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </div>

          <div className="image-container">
            <div className="login-desc">
              <p className="Heading">Welcome Back!</p>
              <p className="subHeading">Log in to ChatApp</p>
              <p className="about">
                Continue your conversations, reconnect with friends, and stay
                updated with your community. Your chats are always private and
                secure.
              </p>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}

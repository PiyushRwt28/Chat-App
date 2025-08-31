import React, { useState } from "react";
import "./Signup.css";
import { Link, useNavigate } from "react-router-dom";
import picture from "../../Assets/picture.jpg";

export default function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:5000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password
        })
      });

      const data = await response.json();

      if (data.message === "Signup successful") {
        alert("User registered successfully!");
        navigate("/login");
      } else {
        alert(data.message || "Something went wrong");
      }
    } catch (error) {
      alert("Server error. Please try again later.");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div 
        className="signup-wrapper" 
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${picture})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="signup-page">
          <div className="form-container">
            <h1>Create New Account</h1>

            <label>
              <span>Name :</span>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </label>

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

            <button type="submit" className="btn">Sign Up</button>

            <div className="divider">
              <p>
                Already have an account?{" "}
                <Link to="/login" className="nav-text">Login here</Link>
              </p>
            </div>
          </div>

          <div className="image-container">
            <div className="desc">
              <p className="Heading">Stay Connected, Anytime, Anywhere.</p>
              <p className="subHeading">Welcome to ChatApp</p>
              <p className="about">
                A fast, secure, and easy way to connect with your friends and family across the world.
                Share moments, exchange ideas, and stay closer no matter the distance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}

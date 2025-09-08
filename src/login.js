import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import "./login.css";

function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};

    if (!identifier.trim()) {
      newErrors.identifier = "Identifier is required";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else {
      const passwordValidation =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!passwordValidation.test(password)) {
        newErrors.password =
          "Password must be at least 8 characters, with uppercase, lowercase, number, and special character.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix validation errors before submitting!");
      return;
    }
    try {
      const res = await axios.post(
        "https://todobacke.onrender.com/api/users/login",
        { identifier, password }
      );

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      toast.success("Login successful!");

      setTimeout(() => {
        if (window.location.pathname !== "/todos") {
          navigate("/todos");
        }
      }, 1000);
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-container" style={{ position: "relative" }}>
      <h2>Login</h2>
      <form className="login-form" onSubmit={handleLogin}>
        <div>
          <input
            type="text"
            placeholder="Identifier (email or username)"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
          {errors.identifier && <p className="error">{errors.identifier}</p>}
        </div>

        <br />

        <div style={{ position: "relative" }}>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            style={{
              position: "absolute",
              right: "10px",
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
              color: "blue",
              fontSize: "14px",
            }}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
          {errors.password && <p className="error">{errors.password}</p>}
        </div>

        <br />
        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default Login;

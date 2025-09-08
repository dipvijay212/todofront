import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./signup.css";

function Signup() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};

    if (phoneNumber === "") {
      newErrors.phoneNumber = "Phone number is required";
    } else if (!/^\d{10}$/.test(phoneNumber)) {
      newErrors.phoneNumber = "Phone number must be 10 digits";
    }

    if (name === "") {
      newErrors.name = "Name is required";
    }

    if (email === "") {
      newErrors.email = "Email is required";
    } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email)) {
      newErrors.email = "Invalid email address";
    }

    if (!password) {
      newErrors.password = "Password fields are required!";
    } else {
      const passwordValidation =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!passwordValidation.test(password)) {
        newErrors.password =
          "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.";
      }
    }

    if (profileImage) {
      const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
      if (!allowedTypes.includes(profileImage.type)) {
        newErrors.profileImage = "Only JPG, JPEG, and PNG files are allowed";
      }
      const maxSize = 2 * 1024 * 1024; // 2MB
      if (profileImage.size > maxSize) {
        newErrors.profileImage = "Image size must be less than 2MB";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.error("Please fix validation errors before submitting!");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("phoneNumber", phoneNumber);
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      if (profileImage) {
        formData.append("profileImage", profileImage);
      }

      const res = await axios.post(
        "https://todobacke.onrender.com/api/users/signup",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      toast.success(res.data.message || "Signup successful!");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div style={{ position: "relative" }} className="signup-container">
      <h2>Signup</h2>
      <form
        onSubmit={handleSignup}
        className="signup-form"
        encType="multipart/form-data"
      >
     <input
  type="text"
  maxLength={10}
  placeholder="Enter phone number"
  value={phoneNumber}
  onChange={(e) => {
    const value = e.target.value;
    // ✅ Allow only digits
    if (/^\d*$/.test(value)) {
      setPhoneNumber(value);
    }
  }}
/>

        {errors.phoneNumber && <p className="error">{errors.phoneNumber}</p>}
       <input
  type="text"
  placeholder="Enter username"
  value={name}
  onChange={(e) => {
    const value = e.target.value;
    // ✅ Allow only letters, numbers, underscores, min 3, max 15
    if (/^[A-Za-z][A-Za-z0-9_]{0,14}$/.test(value) || value === "") {
      setName(value);
    }
  }}
/>

{/* Show validation error message */}
{name && !/^[A-Za-z][A-Za-z0-9_]{2,14}$/.test(name) && (
  <p style={{ color: "red", fontSize: "12px" }}>
    Username must start with a letter, can contain letters, numbers, or underscores, and be 3–15 characters long.
  </p>
)}

        {errors.name && <p className="error">{errors.name}</p>}

        <input
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {errors.email && <p className="error">{errors.email}</p>}

        <input
          type={showPassword ? "text" : "password"}
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {errors.password && <p className="error">{errors.password}</p>}
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          style={{
            position: "absolute",
            right: "38px",
            top: "62%",
            transform: "translateY(-50%)",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 0,
            color: "inherit",
          }}
          tabIndex={-1}
        >
          {showPassword ? <p>Hide</p> : <p>Show</p>}
        </button>

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setProfileImage(e.target.files[0])}
        />
        {errors.profileImage && <p className="error">{errors.profileImage}</p>}

        <button type="submit">Signup</button>
      </form>
    </div>
  );
}

export default Signup;

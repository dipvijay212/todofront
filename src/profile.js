import { useEffect, useState } from "react";
import axios from "axios";
import "./profile.css";
import { toast } from "react-toastify";

function Profile() {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    profileImage: null,
  });

  const fetchUser = async () => {
    try {
      const res = await axios.get(
        "https://todobacke.onrender.com/api/users/profile",
        {
          headers: { Authorization: `${localStorage.getItem("token")}` },
        }
      );
      setUser(res.data.user);
      setFormData({
        name: res.data.user.name,
        email: res.data.user.email,
        phoneNumber: res.data.user.phoneNumber,
        profileImage: null, // reset, rely on user.profileImage
      });
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to fetch profile");
      toast.error("Failed to load profile");
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "profileImage") {
      setFormData((prev) => ({ ...prev, profileImage: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleDeleteUser = async () => {
    try {
      await axios.delete(
        "https://todobacke.onrender.com/api/users/delete",
        {
          headers: { Authorization: `${localStorage.getItem("token")}` },
        }
      );
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/signup";
      toast.success("Account deleted successfully!");
    } catch (err) {
      toast.error(
        "User cannot be deleted as there are todos associated with the account"
      );
      setMessage(err.response?.data?.message || "Failed to delete account");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("name", formData.name);
    data.append("email", formData.email);
    data.append("phoneNumber", formData.phoneNumber);
    if (formData.profileImage) {
      data.append("profileImage", formData.profileImage);
    }
    if (formData.name == "") {
      alert("Name cannot be empty");
      return;
    }
    if (formData.email !== user.email) {
      alert("Email cannot be changed");
      return;
    }
    if (formData.phoneNumber !== user.phoneNumber) {
      alert("Phone number cannot be changed");
      return;
    }

    try {
      const res = await axios.put(
        "https://todobacke.onrender.com/api/users/update",
        data,
        {
          headers: {
            Authorization: `${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      await fetchUser();

      setUser((prev) => ({
        ...prev,
        profileImage: res.data.user?.profileImage || prev.profileImage,
      }));

      setIsEditing(false);
      toast.success("Profile updated successfully!");
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to update profile");
      toast.error(err.response?.data?.message || "Failed to update profile");
    }
  };

  if (!user) {
    return <p>{message || "Loading profile..."}</p>;
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <img
          src={
            formData.profileImage
              ? URL.createObjectURL(formData.profileImage)
              : `https://todobacke.onrender.com/uploads/${user.profileImage}?t=${Date.now()}`
          }
          alt="Profile"
          className="profile-img"
        />

        {isEditing ? (
          <form onSubmit={handleUpdate} className="edit-form">
            <input
              type="text"
              placeholder="Enter username"
              minLength={3}
              maxLength={15}
              value={formData.name}
              onChange={(e) => {
                const value = e.target.value;
                if (/^[A-Za-z][A-Za-z0-9_]{0,14}$/.test(value) || value === "") {
                  setFormData((prev) => ({ ...prev, name: value }));
                }
              }}
            />
            <input
              disabled
              type="email"
              name="email"
              value={formData.email}
              placeholder="Email"
              required
            />
            <input
              disabled
              type="text"
              name="phoneNumber"
              value={formData.phoneNumber}
              placeholder="Phone Number"
              required
            />
            <input type="file" name="profileImage" onChange={handleChange} />

            <div className="button-group">
              <button className="save-btn" type="submit">
                Save
              </button>
              <button
                className="cancel-btn"
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setFormData({
                    name: user.name,
                    email: user.email,
                    phoneNumber: user.phoneNumber,
                    profileImage: null,
                  });
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <h2>
              <strong>Name:</strong> {user.name}
            </h2>
            <p>
              <strong>Email:</strong> {user.email}
            </p>
            <p>
              <strong>Phone:</strong> {user.phoneNumber}
            </p>
            <button className="edit-btn" onClick={() => setIsEditing(true)}>
              Edit Profile
            </button>
            <button
              className="delete-btn"
              onClick={() => setShowModal(true)}
            >
              Delete Account
            </button>
          </>
        )}
        {message && <p className="message">{message}</p>}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Are you sure you want to delete your account?</h3>
            <div className="modal-buttons">
              <button className="confirm-btn" onClick={handleDeleteUser}>
                Yes, Delete
              </button>
              <button
                className="cancel1-btn"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;

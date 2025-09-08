import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./EditTodo.css"; 
import { toast } from "react-toastify";
function EditTodo() {
  const { id } = useParams();  
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
    const [errors, setErrors] = useState({});
 
      const validate = () => {
    const newErrors = {};
    if (title.trim() === "") {
      newErrors.title = "Title is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
   
    axios
      .get(`https://todobacke.onrender.com/api/todos/${id}`, {
        headers: { Authorization: `${localStorage.getItem("token")}` },
      })
      .then((res) => {
        setTitle(res.data.title);
        setDescription(res.data.description);
        console.log(id);
      });
      
  }, [id]);

  const updateTodo = async () => {
      if (!validate()) {
      return;
    }
    await axios.put(
      `https://todobacke.onrender.com/api/todos/${id}`,
      { title, description },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `${localStorage.getItem("token")}`,
        },
      }
    );
    toast.success("Todo updated successfully!");
    navigate("/todos");
  };

  return (
    <div className="edit-container">
      <div className="edit-card">
        <h2>Edit Todo</h2>
        <input 
          type="text" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
          placeholder="Enter title"
        />
        {errors.title && <p className="error">{errors.title}</p>}
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter description"
        />
        <div className="btn-group">
          <button className="save-btn" onClick={updateTodo}>Save</button>
          <button className="cancel-btn" onClick={() => navigate("/todos")}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default EditTodo;

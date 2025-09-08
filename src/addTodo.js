import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
function AddTodo() {
  const [task, setTask] = useState("");
  const [description, setDescription] = useState("");
    const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const addTodo = async () => {
    if (task === "") {
      setErrors(() => ({ task: "title is required" }));
      toast.error("Title is required");
      return;
    }
    setErrors({});

    await axios.post(
      "https://todobacke.onrender.com/api/todos/",
      { title: task, description },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `${localStorage.getItem("token")}`,
        },
      }
    );
    // Navigate back to Todo list after adding
    toast.success("Todo added successfully!");
    navigate("/todos");
  };

  return (
    <div className="todo-container">
      <h1>Add New Todo</h1>
      <div className="todo-inputs">
         <div style={{position: "relative", display: "flex", justifyContent: "center" , flexDirection: "column" }}>
         <input
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="Title"
        />
        {errors.task && <p style={{ color: "red", fontSize: "12px" , position: "absolute", top: "100%", left: "10%" }}>{errors.task}</p>}
       </div>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
        />
       
        <button className="add-btn" onClick={addTodo}>
          Add Todo
        </button>
      </div>
    </div>
  );
}

export default AddTodo;
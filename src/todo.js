import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./todo.css";

function TodoList() {
  const [todos, setTodos] = useState([]);
  const [task, setTask] = useState("");
  const [description, setDescription] = useState("");
  const [editingTodo, setEditingTodo] = useState(null);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const isFormFilled = task.trim() !== "" || description.trim() !== "";

  // if (!token) {
  //   toast.error("Please log in first");
  //   navigate("/login");
  // }
  useEffect(() => {
    if (!token) {
      // toast.error("Please log in first");
      navigate("/login");
    }
  }, [token, navigate]);

  const fetchTodos = () => {
    axios
      .get("https://todobacke.onrender.com/api/todos/", {
        headers: { Authorization: `${token}` },
      })
      .then((res) => {
        let data = res.data.todos || res.data;
        if (!Array.isArray(data)) data = [];
        setTodos(data.filter((todo) => todo && typeof todo.id !== "undefined"));
      })
      .catch(() => {
        toast.error("Failed to fetch todos");
        setTodos([]);
      });
  };

  useEffect(() => {
    if (token) fetchTodos();
  }, [token]);

  const handleSubmit = async () => {
    if (task.trim() === "") {
      setErrors({ task: "Title is required" });
      toast.error("Title is required");
      return;
    }
    setErrors({});

    try {
      if (editingTodo) {
        await axios.put(
          `https://todobacke.onrender.com/api/todos/${editingTodo.id}`,
          { title: task, description },
          { headers: { Authorization: `${token}` } }
        );
        toast.success("Todo updated successfully!");
      } else {
        const res = await axios.post(
          "https://todobacke.onrender.com/api/todos/",
          { title: task, description },
          { headers: { Authorization: `${token}` } }
        );
        if (res.data?.todo?.id) {
          setTodos([...todos, res.data.todo]);
          toast.success("Todo added successfully!");
        }
      }

      setTask("");
      setDescription("");
      setEditingTodo(null);
      fetchTodos();
    } catch {
      toast.error("Failed to save todo");
    }
  };

  const removeTodo = async (id) => {
    if (!window.confirm("Are you sure you want to delete this todo?")) return;
    try {
      await axios.delete(
        `https://todobacke.onrender.com/api/todos/${id}`,
        { headers: { Authorization: `${token}` } }
      );
      setTodos(todos.filter((t) => t.id !== id));
      toast.success("Todo deleted successfully!");
    } catch {
      toast.error("Failed to delete todo");
    }
  };

  const goToEdit = (id) => navigate(`/todos/${id}/edit`);

  return (
    <div className="todo-container">
      <h1>Todos</h1>

      <div className="todo-inputs">
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <input
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Title"
          />
          {errors.task && (
            <p style={{ color: "red", fontSize: "12px", marginTop: "2px" }}>
              {errors.task}
            </p>
          )}
        </div>

        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
        />

        {editingTodo ? (
          <>
            <button className="add-btn" onClick={handleSubmit}>
              Update
            </button>
            <button
              className="can-btn"
              onClick={() => {
                setEditingTodo(null);
                setTask("");
                setDescription("");
                toast.info("Edit cancelled");
              }}
            >
              Cancel Edit
            </button>
          </>
        ) : (
          <>
            <button
              className="add-btn"
              disabled={!isFormFilled}
              style={{
                color: isFormFilled ? "white" : "gray",
                backgroundColor: isFormFilled ? "#4CAF50" : "lightgray",
                cursor: isFormFilled ? "pointer" : "not-allowed",
              }}
              onClick={handleSubmit}
            >
              Add
            </button>

            <button
              className="can-btn"
              disabled={!isFormFilled}
              onClick={() => {
                setTask("");
                setDescription("");
                toast.info("Input cleared");
              }}
            >
              Clear Inputs
            </button>

            <button className="add-btn" onClick={() => navigate("/add-todo")}>
              Add Todo from another page
            </button>
          </>
        )}
      </div>

      {/* Todo List */}
      <table className="todo-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {todos.map((todo) => (
            <tr key={todo.id}>
              <td>{todo.title}</td>
              <td>{todo.description}</td>
              <td>
                <button
                  className="edit-btn"
                  onClick={() => {
                    setEditingTodo(todo);
                    setTask(todo.title);
                    setDescription(todo.description);
                  }}
                >
                  Edit
                </button>
                <button className="edit-btn" onClick={() => goToEdit(todo.id)}>
                  Edit Page
                </button>
                <button
                  className="delete-btn"
                  onClick={() => removeTodo(todo.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TodoList;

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

  const fetch = () => {
    axios
      .get("https://pmj6tvqj-8000.inc1.devtunnels.ms/api/todos/", {
        headers: { Authorization: `${localStorage.getItem("token")}` },
      })
      .then((res) => {
        let data = res.data.todos || res.data;
        if (!Array.isArray(data)) {
          data = [];
        }
        setTodos(data.filter((todo) => todo && typeof todo.id !== "undefined"));
      })
      .catch(() => {
        toast.error("Failed to fetch todos");
        setTodos([]);
      });
  };

  useEffect(() => {
    fetch();
  }, []);

  if (!localStorage.getItem("token")) {
    navigate("/login");
    return null;
  }

  const addTodo = async () => {
    if (task === "") {
      setErrors(() => ({ task: "title is required" }));
      toast.error("Title is required");
      return;
    }
    setErrors({});
    try {
      const res = await axios.post(
        "https://pmj6tvqj-8000.inc1.devtunnels.ms/api/todos/",
        { title: task, description },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `${localStorage.getItem("token")}`,
          },
        }
      );
      if (res.data && res.data.todo && typeof res.data.todo.id !== "undefined") {
        setTodos([...todos, res.data.todo]);
        toast.success("Todo added successfully!");
      }
      setTask("");
      setDescription("");
    } catch {
      toast.error("Failed to add todo");
    }
  };

  const removeTodo = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this todo?");
    if (!confirmDelete) return;

    try {
      await axios.delete(
        `https://pmj6tvqj-8000.inc1.devtunnels.ms/api/todos/${id}`,
        {
          headers: { Authorization: `${localStorage.getItem("token")}` },
        }
      );
      setTodos(todos.filter((t) => t.id !== id));
      toast.success("Todo deleted successfully!");
    } catch {
      toast.error("Failed to delete todo");
    }
  };

  const handleEditChange = (e, field) => {
    if (field === "title") {
      setEditingTodo({ ...editingTodo, title: e.target.value });
    } else if (field === "description") {
      setEditingTodo({ ...editingTodo, description: e.target.value });
    }
  };

  const saveEdit = async (id) => {
    const updatedTodo = {
      title: editingTodo.title,
      description: editingTodo.description,
    };

    try {
      await axios.put(
        `https://pmj6tvqj-8000.inc1.devtunnels.ms/api/todos/${id}`,
        updatedTodo,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `${localStorage.getItem("token")}`,
          },
        }
      );
      fetch();
      setEditingTodo(null);
      toast.success("Todo updated successfully!");
    } catch {
      toast.error("Failed to update todo");
    }
  };

  const cancelEdit = () => {
    setEditingTodo(null);
    toast.info("Edit cancelled");
  };

  const goToEdit = (id) => {
    navigate(`/todos/${id}/edit`);
  };

  const goToAdd = () => {
    navigate("/add-todo"); // Navigate to Add Todo page
  };

  return (
    <div className="todo-container">
      <h1>Todos</h1>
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
          Add
        </button>
        <button className="add-btn" onClick={goToAdd}>
          Add Todo from another page
        </button>
      </div>

      <table className="todo-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {todos
            .filter((todo) => todo && typeof todo.id !== "undefined")
            .map((todo) => (
              <tr key={todo.id}>
                <td style={{ padding: "0px" }}>
                  {editingTodo && editingTodo.id === todo.id ? (
                    <input
                      style={{
                        border: "1px solid black",
                        padding: "5px",
                        width: "100px",
                      }}
                      value={editingTodo.title}
                      onChange={(e) => handleEditChange(e, "title")}
                    />
                  ) : (
                    todo.title
                  )}
                </td>
                <td style={{ padding: "0px" }}>
                  {editingTodo && editingTodo.id === todo.id ? (
                    <input
                      style={{
                        border: "1px solid black",
                        padding: "5px",
                        width: "100px",
                      }}
                      value={editingTodo.description}
                      onChange={(e) => handleEditChange(e, "description")}
                    />
                  ) : (
                    todo.description
                  )}
                </td>
                <td>
                  {editingTodo && editingTodo.id === todo.id ? (
                    <>
                      <button
                        className="save-btn"
                        onClick={() => saveEdit(todo.id)}
                      >
                        Save
                      </button>
                      <button className="cancel-btn" onClick={cancelEdit}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="edit-btn"
                        onClick={() =>
                          setEditingTodo({
                            id: todo.id,
                            title: todo.title,
                            description: todo.description,
                          })
                        }
                      >
                        Edit
                      </button>
                      <button
                        className="edit-btn"
                        onClick={() => goToEdit(todo.id)}
                      >
                        Edit Page
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => removeTodo(todo.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

export default TodoList;






// const login = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({ message: "All fields are required" });
//     }
//       const existingUser = await db.users.findOne({ where: { email } });

//     if (!existingUser) {
//       return res.status(400).json({ message: "User does not exist" });
//     }
//     const isPasswordValid = await bcrypt.compare(
//       String(password),
//       existingUser.password
//     );
//     if (!isPasswordValid) {
//       return res.status(400).json({ message: "invalid credentials" });
//     }
//     const jwtToken = jwt.sign(
//       {
//         id: existingUser.id,
//         email: existingUser.email,
//         password: existingUser.password,
//       },
//       "dip@098",
//       { expiresIn: "1h" }
//     );
//     res.status(200).json({
//       message: "Login successful",
//       token: jwtToken,
//       _id: existingUser._id,
//       name: existingUser.name,
//       email: existingUser.email,
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error" });
//   }
// };
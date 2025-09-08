import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./navbar";
import Login from "./login";
import Signup from "./signup";
import TodoList from "./todo";
import EditTodo from "./EditTodo";
import Profile from "./profile";
import AddTodo from "./addTodo";
import { ToastContainer } from "react-toastify";


function App() {
  

  return (
    <Router>
      <Navbar />
      <Routes>

        <Route path="/login" element={localStorage.getItem("token") ? <Navigate to="/todos" /> : <Login />} />
        <Route path="/signup" element={localStorage.getItem("token") ? <Navigate to="/todos" /> :   <Signup />} />
        <Route path="/todos" element={<TodoList />} />
        <Route path="/add-todo" element={<AddTodo />} />
        <Route path="/todos/:id/edit" element={<EditTodo />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/" element={ <Login />} />
        <Route path="*" element={<h2 style={{ textAlign: "center", marginTop: "20px" }}>404 - Page Not Found</h2>} />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
    </Router>
  );
}

export default App;

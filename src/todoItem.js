import React from "react";

function TodoItem({ todo, removeTodo }) {
  return (
    <li style={{ margin: "10px 0" }}>
      {todo.text}
      <button onClick={() => removeTodo(todo.id)} style={{ marginLeft: "10px" }}>
       delete
      </button>
    </li>
  );
}

export default TodoItem;

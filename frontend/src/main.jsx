import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// Create React Root
const root = ReactDOM.createRoot(
  document.getElementById("root")
);

// Render Application
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
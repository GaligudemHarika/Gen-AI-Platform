const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const transformRoutes = require("./routes/transformRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

const app = express();

// ==========================
// MIDDLEWARE
// ==========================
app.use(cors());
app.use(express.json());

// ==========================
// ROUTES
// ==========================

// Authentication routes
app.use("/api/auth", authRoutes);

// Protected user routes
app.use("/api/users", userRoutes);

// AI transformation routes
app.use("/api/transform", transformRoutes);

// File upload routes
app.use("/api/upload", uploadRoutes);

// ==========================
// HOME ROUTE
// ==========================
app.get("/", (req, res) => {
    res.json({
        message: "Gen-AI Platform Backend is running"
    });
});

// ==========================
// PORT
// ==========================
const PORT = process.env.PORT || 5000;

// ==========================
// MONGODB CONNECTION
// ==========================
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(
                `Server running on http://localhost:${PORT}`
            );
        });
    })
    .catch((error) => {
        console.error(
            "MongoDB connection failed:",
            error.message
        );
    });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

/* =========================================================
   LOAD ENVIRONMENT VARIABLES
========================================================= */

dotenv.config();

/* =========================================================
   CREATE EXPRESS APP
========================================================= */

const app = express();

/* =========================================================
   PORT
========================================================= */

const PORT = process.env.PORT || 5000;

/* =========================================================
   MIDDLEWARE
========================================================= */

// Allow frontend requests
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// Read JSON requests
app.use(express.json());

// Read form data
app.use(
  express.urlencoded({
    extended: true,
  })
);

/* =========================================================
   STATIC REPORTS FOLDER
========================================================= */

// This allows the frontend to open/download:
// PDF reports
// PPT reports

app.use(
  "/reports",
  express.static(
    path.join(__dirname, "reports")
  )
);

/* =========================================================
   API ROUTES
========================================================= */

// Upload route
const uploadRoutes = require("./routes/uploadRoutes");

app.use("/api", uploadRoutes);

/*
  Your upload endpoint will therefore be:

  POST
  http://localhost:5000/api/upload
*/

/* =========================================================
   HEALTH CHECK
========================================================= */

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message:
      "Gen AI Content Transformation Backend is running.",
  });
});

/* =========================================================
   TEST API
========================================================= */

app.get("/api/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is working correctly.",
  });
});

/* =========================================================
   MONGODB CONNECTION
========================================================= */

const MONGO_URI =
  process.env.MONGO_URI ||
  process.env.MONGODB_URI;

if (!MONGO_URI) {
  console.error(
    "❌ MongoDB URI is missing."
  );

  console.error(
    "Please add MONGO_URI to your .env file."
  );

  process.exit(1);
}

/* =========================================================
   CONNECT TO MONGODB
========================================================= */

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log(
      "MongoDB connected successfully"
    );

    /* =====================================================
       START SERVER
    ===================================================== */

    app.listen(PORT, () => {
      console.log(
        `Server running on http://localhost:${PORT}`
      );

      console.log(
        `Reports folder available at http://localhost:${PORT}/reports`
      );
    });
  })
  .catch((error) => {
    console.error(
      "MongoDB connection error:",
      error.message
    );

    process.exit(1);
  });

/* =========================================================
   GLOBAL ERROR HANDLER
========================================================= */

app.use(
  (
    error,
    req,
    res,
    next
  ) => {
    console.error(
      "Server Error:",
      error
    );

    if (res.headersSent) {
      return next(error);
    }

    res.status(500).json({
      success: false,
      message:
        error.message ||
        "Internal server error.",
    });
  }
);
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { initialize_db } = require("./db/db.connect");
const authRoutes = require("./src/routes/authRoutes");

class HttpError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

const REQUIRED_ENV_VARS = ["MONGO_URI", "JWT_SECRET", "GOOGLE_WEB_CLIENT_ID"];
const missingEnvVars = REQUIRED_ENV_VARS.filter((name) => !process.env[name]);
if (missingEnvVars.length > 0) {
  console.error(
    `Missing required environment variables: ${missingEnvVars.join(", ")}`,
  );
  process.exit(1);
}

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

app.use((req, res, next) => {
  next(new HttpError("Route not found.", 404));
});

app.use((error, req, res, next) => {
  if (res.headerSent) {
    return next(error);
  }

  res.status(error.statusCode || 500).json({
    message: error.message || "Something went wrong.",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await initialize_db();
    app.listen(PORT, () => {
      console.log(`Server running on ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

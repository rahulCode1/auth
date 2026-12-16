const mongoose = require("mongoose");

const initialize_db = async () => {
  const URI = process.env.MONGO_URI;
  if (!URI) {
    throw new Error("MONGO_URI is not defined in environment variables.");
  }

  await mongoose.connect(URI);
  console.log("Successfully connected to db.");
};

module.exports = { initialize_db };

const mongoose = require("mongoose");

const initialize_db = async () => {
  const URI = process.env.MONGO_URI;
  if (!URI) {
    throw new Error("MONGO_URI is not defined in environment variables.");
  }

  await mongoose
    .connect(URI)
    .then(() => {
      console.log("Successfully connected to db.");
    })
    .catch((err) => console.log(err));
};

module.exports = { initialize_db };

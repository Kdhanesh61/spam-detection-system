const mongoose = require("mongoose");

const emailSchema = new mongoose.Schema({
  message: String,
  result: String
});

module.exports = mongoose.model("Email", emailSchema);
const express = require("express");
const axios = require("axios");
const cors = require("cors");
const mongoose = require("mongoose");

const bcrypt = require("bcryptjs"); // safer for Windows
const jwt = require("jsonwebtoken");

const User = require("./models/User");
const Email = require("./models/Email");

// ✅ MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/spamDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

const app = express();
app.use(express.json());
app.use(cors());


// 🔹 SPAM CHECK API
app.post("/check-spam", async (req, res) => {
  const { message } = req.body;

  try {
    const response = await axios.post("http://127.0.0.1:5000/predict", {
      message: message
    });

    const result = response.data.prediction;

    // Save to DB
    const email = new Email({
      message,
      result
    });

    await email.save();

    res.json({ prediction: result });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Error connecting to ML API" });
  }
});


// 🔐 REGISTER API (UPDATED)
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // ✅ Check if user exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    // ✅ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Create user
    const user = new User({
      name,
      email,
      password: hashedPassword
    });

    await user.save();

    res.json({ message: "User Registered Successfully" });

  } catch (error) {
    console.log(error); // 🔥 shows real error in terminal
    res.status(500).json({ error: "Registration failed" });
  }
});


// 🔐 LOGIN API
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // ✅ FIRST: find user
    const user = await User.findOne({ email });

    // ✅ THEN: check user
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    // ✅ THEN: compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ error: "Invalid password" });
    }

    // ✅ Generate token
    const token = jwt.sign({ id: user._id }, "secretkey", {
      expiresIn: "1h"
    });

    res.json({ token });

  } catch (error) {
    console.log("LOGIN ERROR:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

// ✅ SERVER START
app.listen(5001, () => {
  console.log("Backend running on http://localhost:5001");
});
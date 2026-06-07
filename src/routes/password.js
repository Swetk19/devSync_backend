const express = require("express");
const crypto = require("crypto");
const User = require("../models/user");
const sendResetEmail = require("../utils/sendEmail");
const bcrypt = require("bcrypt");
const passwordRouter = express.Router();

// POST /forgot-password
passwordRouter.post("/forgot-password", async (req, res) => {
  try {
    const { emailId } = req.body;
    const user = await User.findOne({ emailId });

    if (!user) {
      return res.status(404).json({ message: "No account found with this email" });
    }

    const token = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = token;
    user.resetPasswordExpiry = Date.now() + 3600000; // 1 hour
    await user.save();

    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${token}`; // ✅ updated
    await sendResetEmail(emailId, resetLink);

    res.json({ message: "Reset link sent to your email" });
  } catch (err) {
    res.status(500).json({ message: "Error: " + err.message });
  }
});

// POST /reset-password/:token
passwordRouter.post("/reset-password/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (err) {
    res.status(500).json({ message: "Error: " + err.message });
  }
});

module.exports = passwordRouter;
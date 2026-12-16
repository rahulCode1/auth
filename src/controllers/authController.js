const { OAuth2Client } = require("google-auth-library");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const client = new OAuth2Client(process.env.GOOGLE_WEB_CLIENT_ID);

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
});

// Verify Google Token & Login/Register User
exports.googleLogin = async (req, res) => {
  const { idToken } = req.body || {};
  if (typeof idToken !== "string" || !idToken.trim()) {
    return res.status(400).json({ message: "idToken is missing" });
  }

  let payload;
  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_WEB_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch (error) {
    console.error("Google Token Verification Error:", error.message);
    return res.status(401).json({ message: "Invalid Google token" });
  }

  if (!payload || !payload.sub || !payload.email) {
    return res.status(401).json({ message: "Incomplete Google account payload" });
  }

  if (!payload.email_verified) {
    return res.status(403).json({ message: "Google account email is not verified" });
  }

  const { sub: googleId, email, name, given_name: givenName, picture } = payload;
  const displayName = name || givenName || email.split("@")[0];

  try {
    let user = await User.findOne({ googleId });
    if (!user) {
      user = await User.create({
        googleId,
        email,
        name: displayName,
        avatar: picture || "",
      });
    } else {
      user.email = email;
      user.name = displayName;
      user.avatar = picture || user.avatar;
      await user.save();
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.status(200).json({
      message: "Login successful",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Login Server Error:", error.message);
    return res.status(500).json({ message: "Server error during login" });
  }
};

// Get currently logged-in user profile
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ user: formatUser(user) });
  } catch (error) {
    console.error("GetMe Error:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
};

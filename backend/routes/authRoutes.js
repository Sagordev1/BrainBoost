const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");
const { COOKIE_OPTIONS, CLEAR_OPTIONS } = require("../config/cookies");
const { verifyGoogleToken } = require("../services/googleVerifier");

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// POST /api/auth/signup  (replaces signup.php)
router.post("/signup", async (req, res) => {
  const { username, email, password, schoolCollege, className } = req.body;

  const u = (username || "").trim();
  const e = (email || "").trim();
  const p = password || "";
  const sc = (schoolCollege || "").trim();
  const cn = (className || "").trim();

  if (!u || !e || !p || !sc || !cn) {
    return res.json({ success: false, message: "সব ফিল্ড পূরণ করো।" });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(e)) {
    return res.json({ success: false, message: "সঠিক ইমেইল দাও।" });
  }

  if (p.length < 6) {
    return res.json({ success: false, message: "পাসওয়ার্ড কমপক্ষে ৬ ক্যারেক্টার হতে হবে।" });
  }

  try {
    const existing = await User.findOne({ $or: [{ username: u }, { email: e }] });
    if (existing) {
      return res.json({ success: false, message: "এই Username অথবা Email আগে থেকেই ব্যবহৃত হয়েছে।" });
    }

    const hashedPassword = await bcrypt.hash(p, 10);
    const user = await User.create({
      username: u,
      email: e,
      password: hashedPassword,
      schoolCollege: sc,
      className: cn,
    });

    const token = signToken(user._id);
    res.cookie("token", token, COOKIE_OPTIONS);
    res.json({ success: true, message: "Account তৈরি হয়েছে!" });
  } catch (err) {
    res.json({ success: false, message: "কিছু একটা ভুল হয়েছে, আবার চেষ্টা করো।" });
  }
});

// POST /api/auth/login  (replaces login.php)
router.post("/login", async (req, res) => {
  const username = (req.body.username || "").trim();
  const password = req.body.password || "";

  if (!username || !password) {
    return res.json({ success: false, message: "Username এবং Password দাও।" });
  }

  const user = await User.findOne({ username });

  if (user && !user.password) {
    return res.json({ success: false, message: "এই account Google দিয়ে তৈরি, 'Sign in with Google' ব্যবহার করো।" });
  }

  if (user && (await bcrypt.compare(password, user.password))) {
    const token = signToken(user._id);
    res.cookie("token", token, COOKIE_OPTIONS);
    return res.json({ success: true, message: "Login successful!" });
  }

  res.json({ success: false, message: "Username অথবা Password ভুল।" });
});

// POST /api/auth/logout  (replaces logout.php)
router.post("/logout", (req, res) => {
  res.clearCookie("token", CLEAR_OPTIONS);
  res.json({ success: true });
});

// GET /api/auth/me  (replaces the session-lookup block at the top of account.php)
router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password -googleId");
  if (!user) {
    res.clearCookie("token", CLEAR_OPTIONS);
    return res.json({ loggedIn: false });
  }
  res.json({ loggedIn: true, user });
});

// PUT /api/auth/profile  (replaces update_profile.php)
router.put("/profile", requireAuth, async (req, res) => {
  const allowedFields = ["schoolCollege", "className"];
  const { field, value } = req.body;
  const v = (value || "").trim();

  if (!allowedFields.includes(field)) {
    return res.json({ success: false, message: "এই field edit করা যাবে না।" });
  }
  if (v === "") {
    return res.json({ success: false, message: "খালি রাখা যাবে না।" });
  }

  await User.findByIdAndUpdate(req.user.id, { [field]: v });
  res.json({ success: true, message: "Updated!", value: v });
});

// ---------- Google OAuth (Google Identity Services ID-token flow) ----------
// The browser gets an ID token from Google and POSTs it here. We verify it ON THE SERVER
// (signature + audience), then log the user in with our own httpOnly cookie.
// NOTE: password sign-up NEVER grants the teacher role, because the e-mail typed there is not verified.
// Only a Google-verified e-mail that is listed in TEACHER_EMAILS becomes a teacher automatically.
function isTeacherEmail(email) {
  const list = (process.env.TEACHER_EMAILS || "")
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}

async function makeUniqueUsername(email, name) {
  const base = ((email || "").split("@")[0] || name || "user").replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, 20) || "user";
  let candidate = base;
  let n = 0;
  while (await User.exists({ username: candidate })) {
    n += 1;
    candidate = `${base}${n}${Math.floor(Math.random() * 90 + 10)}`;
  }
  return candidate;
}

// POST /api/auth/google
router.post("/google", async (req, res) => {
  const credential = req.body && req.body.credential;
  if (!credential || typeof credential !== "string") {
    return res.status(400).json({ success: false, message: "Google credential পাওয়া যায়নি।" });
  }

  let payload;
  try {
    payload = await verifyGoogleToken(credential);
  } catch (err) {
    if (err.code === "GOOGLE_NOT_CONFIGURED") {
      return res.status(503).json({ success: false, message: "Google login এখনো configure করা হয়নি।" });
    }
    return res.status(401).json({ success: false, message: "Google token সঠিক নয়।" });
  }

  if (!payload || !payload.sub || !payload.email || payload.email_verified !== true) {
    return res.status(401).json({ success: false, message: "Google email verified নয়।" });
  }

  try {
    const email = payload.email.toLowerCase();
    let user = await User.findOne({ googleId: payload.sub });

    if (!user) {
      // Same verified e-mail already registered with a password -> link the Google identity to it.
      user = await User.findOne({ email });
      if (user) {
        user.googleId = payload.sub;
      } else {
        user = new User({
          username: await makeUniqueUsername(email, payload.name),
          email,
          googleId: payload.sub,
          password: null,
        });
      }
    }

    if (isTeacherEmail(email)) user.role = "teacher";
    await user.save();

    res.cookie("token", signToken(user._id), COOKIE_OPTIONS);
    res.json({ success: true, message: "Google দিয়ে login হয়েছে!" });
  } catch (err) {
    res.status(500).json({ success: false, message: "কিছু একটা ভুল হয়েছে, আবার চেষ্টা করো।" });
  }
});

module.exports = router;
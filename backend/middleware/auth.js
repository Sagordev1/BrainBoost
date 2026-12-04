const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { CLEAR_OPTIONS } = require("../config/cookies");

// Reads the auth cookie and loads the user's CURRENT role from the DB (not from the token),
// so promoting/demoting a user or deleting an account takes effect immediately.
async function requireAuth(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ success: false, message: "আগে Login করো।" });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ success: false, message: "Session মেয়াদ শেষ, আবার Login করো।" });
  }

  try {
    const user = await User.findById(decoded.id).select("role");
    if (!user) {
      res.clearCookie("token", CLEAR_OPTIONS);
      return res.status(401).json({ success: false, message: "Account পাওয়া যায়নি, আবার Login করো।" });
    }
    req.user = { id: String(user._id), role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}

// Route guard: only the given role(s) may pass. Always 401 first (not logged in), then 403 (wrong role).
function requireRole(...roles) {
  return [
    requireAuth,
    (req, res, next) => {
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({ success: false, message: "এই কাজের অনুমতি তোমার নেই।" });
      }
      next();
    },
  ];
}

const requireTeacher = requireRole("teacher");

module.exports = { requireAuth, requireRole, requireTeacher };
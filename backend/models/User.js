const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    // bcrypt hash. null for accounts created through "Sign in with Google" (no password).
    password: { type: String, default: null },
    googleId: { type: String, unique: true, sparse: true },
    // Role-based access control. Everybody starts as "student"; teachers are promoted
    // by the TEACHER_EMAILS allow-list (Google login) or `npm run make-teacher`.
    role: { type: String, enum: ["student", "teacher"], default: "student", index: true },
    // Optional because Google sign-in does not provide them (user can fill them in later).
    schoolCollege: { type: String, default: "", trim: true },
    className: { type: String, default: "", trim: true },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

module.exports = mongoose.model("User", userSchema);
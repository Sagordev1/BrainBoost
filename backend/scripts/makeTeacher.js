// Usage: npm run make-teacher -- someone@example.com        (promote to teacher)
//        npm run make-teacher -- someone@example.com student (demote back)
require("dotenv").config();
require("dns").setServers(["8.8.8.8"]);
const mongoose = require("mongoose");
const User = require("../models/User");

const email = (process.argv[2] || "").trim().toLowerCase();
const role = process.argv[3] === "student" ? "student" : "teacher";

if (!email) {
  console.error("Usage: node scripts/makeTeacher.js <email> [student]");
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => User.findOneAndUpdate({ email }, { role }, { returnDocument: "after" }))
  .then((u) => console.log(u ? `${u.email} is now a ${u.role}.` : "No user with that email."))
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());

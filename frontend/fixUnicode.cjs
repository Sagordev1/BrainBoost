const fs = require("fs");
const p = "src/pages/Admin.jsx";
let s = fs.readFileSync(p, "utf8");

// \u09a8 -> ন
s = s.replace(/\\u([0-9a-fA-F]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));

// original text e duita typo chilo
s = s.replace("সঃখ", "সঠিক").replace("প4টার", "৪টার");

fs.writeFileSync(p, s, "utf8");
console.log("Admin.jsx fixed");
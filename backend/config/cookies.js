const isProd = process.env.NODE_ENV === "production";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: isProd ? "none" : "lax",
  secure: isProd,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

// clearCookie e maxAge dite nei
const { maxAge, ...CLEAR_OPTIONS } = COOKIE_OPTIONS;

module.exports = { COOKIE_OPTIONS, CLEAR_OPTIONS };

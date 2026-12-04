const { OAuth2Client } = require("google-auth-library");

let client = null;

// Verifies a Google ID token (the "credential" from Google Identity Services) on the server:
// signature, expiry and that it was issued for OUR client id. Returns the token payload.
async function verifyGoogleToken(idToken) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    const err = new Error("GOOGLE_CLIENT_ID is not configured");
    err.code = "GOOGLE_NOT_CONFIGURED";
    throw err;
  }
  client = client || new OAuth2Client(clientId);
  const ticket = await client.verifyIdToken({ idToken, audience: clientId });
  return ticket.getPayload();
}

module.exports = { verifyGoogleToken };
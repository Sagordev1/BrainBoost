import { useEffect, useRef, useState } from "react";
import api from "../api";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const GIS_SRC = "https://accounts.google.com/gsi/client";

function loadGoogleScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const existing = document.querySelector(`script[src="${GIS_SRC}"]`);
    const script = existing || document.createElement("script");
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => reject(new Error("Google script failed to load")));
    if (!existing) {
      script.src = GIS_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

// "Sign in with Google" (Google Identity Services). Google gives the browser an ID token (credential);
// we POST it to /api/auth/google, where the SERVER verifies it and sets our own httpOnly cookie.
// Renders nothing when VITE_GOOGLE_CLIENT_ID is not set, so the app still works without Google.
export default function GoogleButton({ onSuccess }) {
  const holderRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;

    loadGoogleScript()
      .then(() => {
        if (cancelled || !holderRef.current) return;
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: async ({ credential }) => {
            try {
              const res = await api.post("/auth/google", { credential });
              if (res.data.success) onSuccess?.();
            } catch (err) {
              setError(err.response?.data?.message || "Google login করা যায়নি।");
            }
          },
        });
        window.google.accounts.id.renderButton(holderRef.current, { theme: "filled_blue", size: "large", text: "continue_with" });
      })
      .catch(() => setError("Google script লোড করা যায়নি।"));

    return () => {
      cancelled = true;
    };
  }, [onSuccess]);

  if (!CLIENT_ID) return null;

  return (
    <div style={{ marginTop: 15, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <span style={{ color: "#b8b8b8", fontSize: 13 }}>or</span>
      <div ref={holderRef} data-testid="google-button" />
      {error && <p role="alert" style={{ color: "#ff6b6b", fontSize: 13 }}>{error}</p>}
    </div>
  );
}

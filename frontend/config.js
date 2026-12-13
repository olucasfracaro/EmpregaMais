const hostLocal = typeof window !== "undefined" && ["localhost", "127.0.0.1"].includes(window.location.hostname);
export const API_BASE_URL = hostLocal && window.location.port !== "8080"
  ? "http://localhost:8080"
  : (typeof window !== "undefined" ? window.location.origin : "http://localhost:8080");
export const SUPABASE_URL = "https://your-project.supabase.co";
export const SUPABASE_ANON_KEY = "replace-with-your-project-anon-key";

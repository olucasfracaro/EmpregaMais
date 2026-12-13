const fs = require("node:fs");
const path = require("node:path");

const apiBaseUrl = process.env.VERCEL_API_URL || process.env.API_BASE_URL;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!apiBaseUrl) {
  throw new Error("Set VERCEL_API_URL to the public Spring API URL before building the frontend.");
}

if (!supabaseAnonKey) {
  throw new Error("Set SUPABASE_ANON_KEY before building the frontend.");
}

if (!supabaseUrl) {
  throw new Error("Set SUPABASE_URL before building the frontend.");
}

const config = {
  apiBaseUrl,
  supabaseUrl,
  supabaseAnonKey
};

const configPath = path.join(__dirname, "..", "frontend", "config.js");
const source = `export const API_BASE_URL = ${JSON.stringify(config.apiBaseUrl.replace(/\/$/, ""))};
export const SUPABASE_URL = ${JSON.stringify(config.supabaseUrl)};
export const SUPABASE_ANON_KEY = ${JSON.stringify(config.supabaseAnonKey)};
`;

fs.writeFileSync(configPath, source);

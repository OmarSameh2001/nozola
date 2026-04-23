const REQUIRED_ENV_VARS = [
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "CLOUDINARY_CLOUD_NAME",
  "JWT_SECRET",
] as const;

const OPTIONAL_ENV_VARS = [
  "MONGODB_URI",           // falls back to mongodb://localhost:27017/mymenu
  "NEXT_PUBLIC_API_BASE_URL",
  "NEXT_PUBLIC_APP_URL",   // base URL for email links (default http://localhost:3000)
  "RESEND_API_KEY",        // if absent, emails are logged instead of sent
  "EMAIL_FROM",            // default "Nozola <noreply@nozola.app>"
  "MAX_VENUES_PER_OWNER",  // default 10
] as const;

export function checkEnv(): void {
  const missing: string[] = [];

  for (const key of REQUIRED_ENV_VARS) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    console.error(
      `\n[env] Missing required environment variables:\n${missing.map((k) => `  ✗ ${k}`).join("\n")}\n`
    );
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }

  const unset = OPTIONAL_ENV_VARS.filter((k) => !process.env[k]);
  if (unset.length > 0) {
    console.warn(
      `[env] Optional env vars not set (defaults will be used):\n${unset.map((k) => `  - ${k}`).join("\n")}`
    );
  }

  console.log("[env] All required environment variables are present.");
}

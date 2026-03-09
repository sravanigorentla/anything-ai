if (!process.env.JWT_SECRET) {
  console.warn(
    "WARNING: JWT_SECRET is not set. Using an insecure fallback. " +
    "Set JWT_SECRET in your environment before deploying to production."
  );
}

export const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_for_development";

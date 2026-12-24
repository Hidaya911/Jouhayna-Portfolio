/** Runs once when the server starts. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { warmUp } = await import("@/lib/server/mongo");
  // Open the database connection now (without delaying startup), so the first
  // visitor doesn't wait several seconds for it.
  warmUp().catch((error) => console.error("Could not connect to MongoDB at startup", error));
}

import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example.`);
  return value;
}

export const env = {
  get mongodbUri() {
    return required("MONGODB_URI");
  },
  isProduction: process.env.NODE_ENV === "production",
};

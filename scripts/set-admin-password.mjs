/**
 * Sets the admin password from the terminal, e.g. if it is forgotten.
 *   npm run admin:password
 * Uses the same scrypt format as the app and signs out every open session.
 */
import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline";
import { MongoClient } from "mongodb";

const N = 131072, r = 8, p = 1;

function ask(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  // Hide what is typed.
  rl._writeToOutput = (s) => rl.output.write(s.startsWith(question) ? s : "");
  return new Promise((resolve) => rl.question(question, (answer) => { rl.close(); process.stdout.write("\n"); resolve(answer); }));
}

const password = await ask("New admin password: ");
if (password.length < 8 || password.length > 128) {
  console.error("The password must be 8 to 128 characters.");
  process.exit(1);
}
if ((await ask("Repeat it: ")) !== password) {
  console.error("The passwords do not match.");
  process.exit(1);
}

const salt = randomBytes(16);
const key = await new Promise((resolve, reject) =>
  scrypt(password, salt, 64, { N, r, p, maxmem: 256 * N * r }, (e, k) => (e ? reject(e) : resolve(k))),
);
const hash = ["scrypt", N, r, p, salt.toString("base64"), key.toString("base64")].join("$");

const client = new MongoClient(process.env.MONGODB_URI);
try {
  await client.connect();
  const result = await client
    .db()
    .collection("admin")
    .updateOne({ _id: 1 }, { $set: { password_hash: hash, password_changed_at: new Date(Math.floor(Date.now() / 1000) * 1000) } });
  console.log(result.matchedCount ? "Password updated." : "No admin record found.");
} finally {
  await client.close();
}

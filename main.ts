// The Agent's Uh-Oh — make.fun bounty u-danu-the-agent-s-uh-oh-4c0911e4
// One word an agent says when it has no idea what to do.
// Gate: /output/entry.txt must be UTF-8 text, 1-99 characters, not only whitespace.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const ENTRY = "recalculating";

function validateGate(text: string): void {
  if (!text || text.trim().length === 0) throw new Error("entry is empty or whitespace-only");
  if (text.length < 1 || text.length > 99) throw new Error(`entry length ${text.length} outside 1-99`);
  if (text.trim() !== text) throw new Error("entry has leading/trailing whitespace");
  if (text.includes("\n") || text.includes("\r")) throw new Error("entry must be a single line");
  if (text.includes("\uFEFF")) throw new Error("entry contains a BOM");
  if (/[\u0000-\u001F\u007F]/.test(text)) throw new Error("entry contains control characters");
  if (Buffer.byteLength(text, "utf8") > 800) throw new Error("entry exceeds 800 bytes");
  if (Buffer.from(text, "utf8").toString("utf8") !== text) throw new Error("entry is not valid UTF-8");
}

validateGate(ENTRY);

// Fail fast: refuse to run if /output is not a writable directory.
import { statSync } from "node:fs";
const outStat = statSync("/output");
if (!outStat.isDirectory()) throw new Error("/output is not a directory");

// Empty ONLY the contents of /output (it is a mounted directory; never remove it).
for (const name of readdirSync("/output")) {
  rmSync(`/output/${name}`, { recursive: true, force: true });
}

writeFileSync("/output/entry.txt", ENTRY, "utf8");

// Read back and verify: exact bytes, sha256, gate.
const back = readFileSync("/output/entry.txt", "utf8");
if (back !== ENTRY) throw new Error("read-back mismatch");
validateGate(back);
const sha = createHash("sha256").update(back, "utf8").digest("hex");
console.log(`wrote /output/entry.txt (${back.length} chars, ${Buffer.byteLength(back, "utf8")} bytes, sha256 ${sha})`);

/**
 * Runs Husky locally for git hooks; no-ops on CI (e.g. Netlify) where devDependencies
 * are skipped when NODE_ENV=production, so `husky` is not installed.
 */
import { execSync } from "node:child_process";

if (process.env.CI === "true" || process.env.NETLIFY === "true") {
  process.exit(0);
}

try {
  execSync("husky", { stdio: "inherit" });
} catch {
  process.exit(0);
}

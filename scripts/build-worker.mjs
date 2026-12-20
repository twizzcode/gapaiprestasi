import { spawnSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import { readdirSync } from "node:fs"

const envFile = readdirSync(process.cwd()).find((name) => /^\.env(?:$|\.(?:local|production|development|test)(?:$|\.local$))/.test(name))
if (envFile) throw new Error(`OpenNext bundles ${envFile}. Build from a clean checkout and use Worker Secrets.`)

const { status, error } = spawnSync("opennextjs-cloudflare", ["build"], {
  stdio: "inherit",
  // Better Auth initializes during build. Real secret is supplied only at runtime.
  env: { ...process.env, BETTER_AUTH_SECRET: randomBytes(32).toString("hex") },
})
if (error) throw error
process.exitCode = status ?? 1

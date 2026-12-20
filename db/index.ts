import { getCloudflareContext } from "@opennextjs/cloudflare"
import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import * as schema from "./schema"

const nodeDb = drizzle(postgres(process.env.DATABASE_URL!, { prepare: false }), { schema })
const requestDbs = new WeakMap<object, typeof nodeDb>()

export const db = process.env.CLOUDFLARE_WORKER === "1"
  ? new Proxy(nodeDb, {
    get(_target, key) {
      const { ctx, env } = getCloudflareContext()
      let requestDb = requestDbs.get(ctx)
      if (!requestDb) {
        const { HYPERDRIVE } = env as { HYPERDRIVE: { connectionString: string } }
        const client = postgres(HYPERDRIVE.connectionString, { prepare: false, max: 1, idle_timeout: 5 })
        requestDb = drizzle(client, { schema })
        requestDbs.set(ctx, requestDb)
      }
      const value = Reflect.get(requestDb, key)
      return typeof value === "function" ? value.bind(requestDb) : value
    },
  })
  : nodeDb

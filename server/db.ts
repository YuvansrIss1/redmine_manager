import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import * as schema from "@shared/schema";

// if (!process.env.DATABASE_URL) {
//   throw new Error(
//     "DATABASE_URL must be set. Did you forget to provision a database?",
//   );
// }

const client = new Client({
  connectionString: "postgresql://root:infiniti@localhost:5434/redmine_monitor",
});

await client.connect();

export const db = drizzle(client, { schema });
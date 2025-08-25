import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "../shared/mysql-schema";

// Use environment variable or hardcoded connection string
const connection = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "infiniti",
  database: "pmt_redmine",
  port: 3306,
  multipleStatements: true,
});

export const db = drizzle(connection, { schema, mode: "default" });
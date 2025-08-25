import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "../shared/mysql-schema";

// Create MySQL connection - for development in Replit environment
const connection = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '',
  database: 'redmine',
  multipleStatements: true,
  connectionLimit: 10,
  acquireTimeout: 30000,
  timeout: 30000,
  reconnect: true,
  socketPath: '/tmp/mysql.sock' // Use socket for local connection in Replit
});

export const mysqlDb = drizzle(connection, { schema, mode: 'default' });
export { connection as mysqlConnection };
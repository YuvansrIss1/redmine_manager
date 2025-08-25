import mysql from "mysql2/promise";

export async function createRedmineDatabase() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'infiniti',
    database: 'pmt_redmine',
    multipleStatements: true,
  });
}
const { createPool } = require('../config/db');

const mainPool = createPool({
  host: process.env.MAIN_DB_HOST,
  port: process.env.MAIN_DB_PORT,
  user: process.env.MAIN_DB_USER,
  password: process.env.MAIN_DB_PASSWORD,
  database: process.env.MAIN_DB_NAME
});

async function testMainConnection() {
  const [rows] = await mainPool.query('SELECT 1 AS ok');
  return rows[0];
}

async function getClientDatabaseConfigs() {
  const query = `
    SELECT 
      id,
      client_name,
      host,
      port,
      database_name,
      username,
      password,
      is_active
    FROM database_config
    WHERE is_active = 1
    ORDER BY client_name
  `;

  const [rows] = await mainPool.query(query);

  return rows.map(row => ({
    id: row.id,
    clientName: row.client_name,
    host: row.host,
    port: row.port || 3306,
    databaseName: row.database_name,
    username: row.username,
    password: row.password
  }));
}


async function getSourceSchema() {
  const query = `
    SELECT 
      table_name,
      column_name,
      column_type,
      is_nullable,
      column_default
    FROM information_schema.columns
    WHERE table_schema = ?
    ORDER BY table_name, ordinal_position
  `;

  const [rows] = await mainPool.query(query, [process.env.SOURCE_DB_NAME]);
  return rows;
}

module.exports = {
  testMainConnection,
  getClientDatabaseConfigs,
  getSourceSchema
};
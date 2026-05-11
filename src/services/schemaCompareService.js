const { createPool } = require('../config/db');
const {
  getSourceSchema,
  getClientDatabaseConfigs
} = require('./mainServerService');

function normalizeSchema(rows) {
  const schema = {};

  for (const row of rows) {
    const table = row.table_name || row.TABLE_NAME;
    const column = row.column_name || row.COLUMN_NAME;

    if (!schema[table]) {
      schema[table] = new Set();
    }

    schema[table].add(column);
  }

  return schema;
}

async function fetchClientSchema(client) {
  const pool = createPool({
    host: client.host,
    port: client.port,
    user: client.username,
    password: client.password,
    database: client.databaseName
  });

  try {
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

    const [rows] = await pool.query(query, [client.databaseName]);
    return rows;
  } finally {
    await pool.end();
  }
}

function compareSchemas(sourceSchema, clientSchema) {
  const missingTables = [];
  const missingColumns = [];
  const extraColumns = [];

  for (const table of Object.keys(sourceSchema)) {
    if (!clientSchema[table]) {
      missingTables.push(table);
      continue;
    }

    for (const column of sourceSchema[table]) {
      if (!clientSchema[table].has(column)) {
        missingColumns.push({ table, column });
      }
    }
  }

  for (const table of Object.keys(clientSchema)) {
    if (!sourceSchema[table]) continue;

    for (const column of clientSchema[table]) {
      if (!sourceSchema[table].has(column)) {
        extraColumns.push({ table, column });
      }
    }
  }

  const hasIssues =
    missingTables.length > 0 ||
    missingColumns.length > 0 ||
    extraColumns.length > 0;

  return {
    status: hasIssues ? 'WARNING' : 'OK',
    missing_tables: missingTables,
    missing_columns: missingColumns,
    extra_columns: extraColumns
  };
}

async function checkOneClient(client, sourceSchema) {
  try {
    const clientRows = await fetchClientSchema(client);
    const clientSchema = normalizeSchema(clientRows);
    const diff = compareSchemas(sourceSchema, clientSchema);

    return {
      clientId: client.id,
      clientName: client.clientName,
      databaseName: client.databaseName,
      ...diff
    };
  } catch (error) {
    return {
      clientId: client.id,
      clientName: client.clientName,
      databaseName: client.databaseName,
      status: 'ERROR',
      error: error.message,
      missing_tables: [],
      missing_columns: [],
      extra_columns: []
    };
  }
}

async function runSchemaCheck() {
  const [sourceRows, clients] = await Promise.all([
    getSourceSchema(),
    getClientDatabaseConfigs()
  ]);

  const sourceSchema = normalizeSchema(sourceRows);

  const results = await Promise.all(
    clients.map(client => checkOneClient(client, sourceSchema))
  );

  const hasError = results.some(r => r.status === 'ERROR');
  const hasWarning = results.some(r => r.status === 'WARNING');

  return {
    status: hasError ? 'error' : hasWarning ? 'warning' : 'ok',
    sourceDatabase: process.env.SOURCE_DB_NAME,
    clientCount: clients.length,
    clients: results
  };
}

module.exports = {
  runSchemaCheck
};
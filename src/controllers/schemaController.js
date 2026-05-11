const {
  testMainConnection,
  getClientDatabaseConfigs,
  getSourceSchema
} = require('../services/mainServerService');

const { runSchemaCheck } = require('../services/schemaCompareService');

async function getSchemaStatus(req, res) {
  try {
    const result = await runSchemaCheck();

    res.json({
      status: result.status,
      sourceDatabase: result.sourceDatabase,
      clientCount: result.clientCount,
      clients: result.clients.map(client => ({
        clientId: client.clientId,
        clientName: client.clientName,
        databaseName: client.databaseName,
        status: client.status
      }))
    });
  } catch (error) {
    res.status(500).json({
      message: 'schema status failed',
      error: error.message
    });
  }
}

async function getClients(req, res) {
  try {
    const clients = await getClientDatabaseConfigs();

    // Important: do NOT expose username/password in API response
    const safeClients = clients.map(client => ({
      id: client.id,
      clientName: client.clientName,
      host: client.host,
      port: client.port,
      databaseName: client.databaseName
    }));

    res.json({
      count: safeClients.length,
      clients: safeClients
    });
  } catch (error) {
    res.status(500).json({
      message: 'failed to fetch client database configs',
      error: error.message
    });
  }
}

async function getSourceSchemaController(req, res) {
  try {
    const schema = await getSourceSchema();

    res.json({
      database: process.env.SOURCE_DB_NAME,
      columnCount: schema.length,
      schema
    });
  } catch (error) {
    res.status(500).json({
      message: 'failed to fetch source schema',
      error: error.message
    });
  }
}

async function getSchemaDiff(req, res) {
  try {
    const result = await runSchemaCheck();
    res.json(result);
  } catch (error) {
    res.status(500).json({
      message: 'schema check failed',
      error: error.message
    });
  }
}

async function runCheck(req, res) {
  try {
    const result = await runSchemaCheck();

    res.json({
      message: 'schema check completed',
      ...result
    });
  } catch (error) {
    res.status(500).json({
      message: 'schema check failed',
      error: error.message
    });
  }
}

module.exports = {
  getSchemaStatus,
  getClients,
  getSourceSchemaController,
  getSchemaDiff,
  runCheck
};
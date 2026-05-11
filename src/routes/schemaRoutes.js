const express = require('express');
const router = express.Router();
const controller = require('../controllers/schemaController');

router.get('/schema-status', controller.getSchemaStatus);
router.get('/clients', controller.getClients);
router.get('/source-schema', controller.getSourceSchemaController);
router.get('/schema-diff', controller.getSchemaDiff);
router.post('/run-check', controller.runCheck);

module.exports = router;
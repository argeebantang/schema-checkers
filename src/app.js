require('dotenv').config();

const express = require('express');
const schemaRoutes = require('./routes/schemaRoutes');

const app = express();

app.use(express.json());
app.use(express.static('public'));

app.use('/api', schemaRoutes);

const port = process.env.PORT || 3001;

app.listen(port, () => {
  console.log(`Schema checker API running on port ${port}`);
});
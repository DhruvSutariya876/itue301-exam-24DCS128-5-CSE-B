require('dotenv').config();
const app = require('./app');
const connectDb = require('./config/db');
require('./listeners/notificationListener');

const port = process.env.PORT || 4000;

connectDb()
  .then(() => {
    app.listen(port, () => {
      console.log(`SwiftParcel API listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.error('Unable to connect to MongoDB:', error.message);
    process.exitCode = 1;
  });

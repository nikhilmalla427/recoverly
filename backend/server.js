const app = require('./app');
const connectDB = require('./config/db');
const config = require('./config/env');

async function startServer() {
  try {
    await connectDB();
    app.listen(config.port, () => {
      console.log(
        `Lost & Found API listening on http://localhost:${config.port} (${config.nodeEnv})`
      );
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();

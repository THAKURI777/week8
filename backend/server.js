const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const app = require('./app');
const { connectDB, closeDB } = require('./db');

const port = Number(process.env.PORT || 3000);

async function start() {
  try {
    await connectDB();
    const server = app.listen(port, () => console.log(`To-Do API listening on http://localhost:${port}`));

    function shutdown(signal) {
      console.log(`${signal} received; shutting down cleanly.`);
      server.close(async () => {
        await closeDB();
        process.exit(0);
      });
    }

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    process.exit(1);
  }
}

start();

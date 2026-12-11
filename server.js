import 'dotenv/config';
<<<<<<< HEAD
import app from './app.js';
import { connectDB } from './config/database.js';

const PORT = process.env.PORT || 3000;

/**
 * Bootstraps database connection (or mock mode) and starts the HTTP server.
 */
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`MovieBuddy Backend API running at http://localhost:${PORT}`);
  });
};

startServer();
=======
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/database.js';

/**
 * Bootstraps database connection (or mock mode) and starts the HTTP server.
 */
export const startServer = async () => {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }
  await connectDB();

  const server = await new Promise((resolveListen, rejectListen) => {
    const listener = app.listen(port, () => resolveListen(listener));
    listener.once('error', rejectListen);
  });

  console.log(`MovieBuddy Backend API running on port ${port}`);
  let shuttingDown = false;
  const shutdown = async () => {
    if (shuttingDown) return;
    shuttingDown = true;
    try {
      await new Promise((resolveClose, rejectClose) => {
        server.close((error) => error ? rejectClose(error) : resolveClose());
      });
    } catch (error) {
      console.error(`HTTP shutdown failed: ${error.message}`);
      process.exitCode = 1;
    } finally {
      if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
    }
  };
  process.once('SIGINT', () => shutdown().catch((error) => {
    console.error(`Shutdown failed: ${error.message}`);
    process.exitCode = 1;
  }));
  process.once('SIGTERM', () => shutdown().catch((error) => {
    console.error(`Shutdown failed: ${error.message}`);
    process.exitCode = 1;
  }));
  return server;
};

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  startServer().catch((error) => {
    console.error(`Server startup failed: ${error.name}`);
    process.exitCode = 1;
  });
}
>>>>>>> main

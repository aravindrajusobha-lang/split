const http = require('http');
const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const connectDB = require('./config/db');
const { Server } = require('socket.io');

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: true,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.set('io', io);

io.on('connection', socket => {
  logger.info(`Socket connected: ${socket.id}`);
});

module.exports = { server, io };

if (require.main === module) {
  connectDB()
    .then(() => server.listen(config.port, () => {
      logger.info(`Server listening on port ${config.port}`);
    }))
    .catch(error => {
      logger.error('Unable to start server because MongoDB could not be reached', error);
      process.exitCode = 1;
    });
}


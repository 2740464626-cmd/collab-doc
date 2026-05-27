import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import docsRouter from './routes/docs.js';
import { setupWebSocket } from './ws.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/docs', docsRouter);

const server = createServer(app);
setupWebSocket(server);

server.listen(3001, () => {
  console.log('HTTP + WebSocket server on http://localhost:3001');
});
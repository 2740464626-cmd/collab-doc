import { WebSocketServer, WebSocket } from 'ws';
import { createServer } from 'http';

const rooms = new Map<string, Set<WebSocket>>();

export function setupWebSocket(server: ReturnType<typeof createServer>) {
  const wss = new WebSocketServer({ server });

  wss.on('connection', (conn, req) => {
    // Client connects as ws://host/doc-xxx, extract doc name from path
    const docName = req.url ? req.url.slice(1) || 'default' : 'default';

    if (!rooms.has(docName)) {
      rooms.set(docName, new Set());
    }
    rooms.get(docName)!.add(conn);

    console.log(`User connected, doc: ${docName} (${rooms.get(docName)!.size} online)`);

    conn.on('message', (data) => {
      const clients = rooms.get(docName);
      if (!clients) return;
      for (const client of clients) {
        if (client !== conn && client.readyState === WebSocket.OPEN) {
          client.send(data);
        }
      }
    });

    conn.on('close', () => {
      const clients = rooms.get(docName);
      if (clients) {
        clients.delete(conn);
        if (clients.size === 0) {
          rooms.delete(docName);
        }
      }
      console.log(`User disconnected, doc: ${docName}`);
    });
  });

  return wss;
}

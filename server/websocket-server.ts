import { WebSocketServer } from 'ws';
import * as http from 'http';
// @ts-ignore
import { setupWSConnection } from 'y-websocket/bin/utils';

const server = http.createServer((request, response) => {
  response.writeHead(200, { 'Content-Type': 'text/plain' });
  response.end('DevSync CRDT Signaling Server Running\n');
});

const wss = new WebSocketServer({ server });

wss.on('connection', (conn, req) => {
  setupWSConnection(conn, req, { gc: true });
});

const PORT = process.env.PORT || 1234;
server.listen(PORT, () => {
  console.log(`[DevSync WebSocket Server] listening on port ${PORT}`);
});

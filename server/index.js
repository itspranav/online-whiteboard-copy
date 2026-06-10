import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import { URL } from 'url';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ noServer: true });

app.use(express.json());

// In-memory board storage
const boards = new Map();

function generateToken() {
  return uuidv4().replace(/-/g, '').slice(0, 16);
}

function createBoard() {
  const editToken = generateToken();
  const viewToken = generateToken();
  const board = {
    editToken,
    viewToken,
    strokes: [],
    clients: new Set(),
  };
  boards.set(editToken, board);
  boards.set(viewToken, board);
  return board;
}

function findBoard(token) {
  return boards.get(token) || null;
}

function getAccessLevel(token) {
  const board = findBoard(token);
  if (!board) return null;
  if (board.editToken === token) return 'edit';
  if (board.viewToken === token) return 'view';
  return null;
}

// API: Create a new board
app.post('/api/boards', (req, res) => {
  const board = createBoard();
  res.json({ editToken: board.editToken, viewToken: board.viewToken });
});

// API: Validate a token
app.get('/api/boards/:token', (req, res) => {
  const { token } = req.params;
  const board = findBoard(token);
  if (!board) {
    return res.status(404).json({ error: 'Board not found' });
  }
  const access = getAccessLevel(token);
  res.json({
    access,
    editToken: access === 'edit' ? board.editToken : undefined,
    viewToken: access === 'edit' ? board.viewToken : undefined,
  });
});

// WebSocket upgrade - only handle /ws, let others pass through (for Vite HMR)
server.on('upgrade', (request, socket, head) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  if (url.pathname === '/ws') {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  }
  // Don't destroy non-/ws connections - Vite HMR needs them
});

// WebSocket connection handling
wss.on('connection', (ws) => {
  let currentBoard = null;
  let currentAccess = null;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    switch (msg.type) {
      case 'join': {
        const { token } = msg;
        const board = findBoard(token);
        if (!board) {
          ws.send(JSON.stringify({ type: 'error', message: 'Board not found' }));
          return;
        }
        currentBoard = board;
        currentAccess = getAccessLevel(token);
        board.clients.add(ws);

        // Send current state
        ws.send(JSON.stringify({
          type: 'init',
          strokes: board.strokes,
          access: currentAccess,
        }));
        break;
      }

      case 'stroke': {
        if (!currentBoard || currentAccess !== 'edit') return;
        const stroke = msg.stroke;
        stroke.id = uuidv4();
        currentBoard.strokes.push(stroke);

        // Broadcast to all clients
        const payload = JSON.stringify({ type: 'stroke', stroke });
        currentBoard.clients.forEach((client) => {
          if (client !== ws && client.readyState === 1) {
            client.send(payload);
          }
        });
        break;
      }

      case 'erase': {
        if (!currentBoard || currentAccess !== 'edit') return;
        const { erasePath } = msg;

        // Find strokes that intersect with the erase path
        const removedIds = new Set();
        currentBoard.strokes = currentBoard.strokes.filter((stroke) => {
          if (strokeIntersectsPath(stroke, erasePath)) {
            removedIds.add(stroke.id);
            return false;
          }
          return true;
        });

        if (removedIds.size > 0) {
          const payload = JSON.stringify({ type: 'erase', removedIds: [...removedIds] });
          currentBoard.clients.forEach((client) => {
            if (client !== ws && client.readyState === 1) {
              client.send(payload);
            }
          });
          // Also confirm to sender
          ws.send(payload);
        }
        break;
      }

      case 'clear': {
        if (!currentBoard || currentAccess !== 'edit') return;
        currentBoard.strokes = [];
        const payload = JSON.stringify({ type: 'clear' });
        currentBoard.clients.forEach((client) => {
          if (client.readyState === 1) {
            client.send(payload);
          }
        });
        break;
      }
    }
  });

  ws.on('close', () => {
    if (currentBoard) {
      currentBoard.clients.delete(ws);
    }
  });
});

function strokeIntersectsPath(stroke, erasePath) {
  const eraseRadius = 12;
  for (const ep of erasePath) {
    for (const sp of stroke.points) {
      const dx = ep.x - sp.x;
      const dy = ep.y - sp.y;
      if (dx * dx + dy * dy < eraseRadius * eraseRadius) {
        return true;
      }
    }
    // Also check line segments of the stroke
    for (let i = 0; i < stroke.points.length - 1; i++) {
      const a = stroke.points[i];
      const b = stroke.points[i + 1];
      if (pointToSegmentDist(ep, a, b) < eraseRadius) {
        return true;
      }
    }
  }
  return false;
}

function pointToSegmentDist(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return Math.hypot(p.x - projX, p.y - projY);
}

// Parse --port flag from command line arguments
function getPort() {
  const args = process.argv.slice(2);
  const portIndex = args.indexOf('--port');
  if (portIndex !== -1 && args[portIndex + 1]) {
    const p = parseInt(args[portIndex + 1], 10);
    if (!isNaN(p)) return p;
  }
  return parseInt(process.env.PORT || '3001', 10);
}

const PORT = getPort();

// Set up Vite dev middleware or static serving
async function setupFrontend() {
  if (process.env.NODE_ENV === 'production') {
    // Serve static built files in production
    const distPath = path.resolve(__dirname, '..', 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // In development, use Vite's dev middleware
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { server } },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }
}

setupFrontend().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

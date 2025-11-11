import express from 'express';
import cors from 'cors';
import fs from 'fs-extra';
import path from 'path';

const app = express();
const PORT = process.env.PORT || 3000;
const OWNER_PASS = process.env.OWNER_PASS || 'roundowner10@';
const DATA_FILE = path.join(__dirname, '..', 'data', 'db.json');

app.use(cors());
app.use(express.json());

// Ensure data dir + file exists
async function ensureData() {
  const dir = path.dirname(DATA_FILE);
  await fs.ensureDir(dir);
  if (!await fs.pathExists(DATA_FILE)) {
    const initial = {
      server: { ip: 'play.block-network.example', port: '19132' },
      payment: 'credits',
      receiver: 'Not set',
      items: [
        { id: 'r1', name: 'Member', price: '$2', perks: ['Custom chat color', 'Small tag'] },
        { id: 'r2', name: 'VIP', price: '$5', perks: ['Priority queue', 'Extra cosmetics'] }
      ]
    };
    await fs.writeJson(DATA_FILE, initial, { spaces: 2 });
  }
}

// Read/Write helpers
async function readData() {
  await ensureData();
  return fs.readJson(DATA_FILE);
}
async function writeData(data: any) {
  await fs.writeJson(DATA_FILE, data, { spaces: 2 });
}

// Public routes
app.get('/api/shop', async (req, res) => {
  const data = await readData();
  res.json(data.items || []);
});

app.get('/api/info', async (req, res) => {
  const data = await readData();
  res.json({ server: data.server || {}, payment: data.payment || 'credits', receiver: data.receiver || 'Not set' });
});

// Admin routes (simple password in body)
function checkAuth(req: express.Request) {
  const pass = (req.headers['x-owner-pass'] as string) || req.body?.ownerPass || req.query?.ownerPass;
  return pass === OWNER_PASS;
}

app.post('/api/admin/save', async (req, res) => {
  if (!checkAuth(req)) return res.status(401).json({ error: 'unauthorized' });
  const payload = req.body || {};
  const data = await readData();
  // Allow update of server, payment, receiver, items
  if (payload.server) data.server = payload.server;
  if (payload.payment) data.payment = payload.payment;
  if (payload.receiver) data.receiver = payload.receiver;
  if (Array.isArray(payload.items)) data.items = payload.items;
  await writeData(data);
  res.json({ ok: true, data });
});

app.post('/api/admin/items', async (req, res) => {
  if (!checkAuth(req)) return res.status(401).json({ error: 'unauthorized' });
  const item = req.body;
  const data = await readData();
  data.items = data.items || [];
  data.items.push(item);
  await writeData(data);
  res.json({ ok: true, item });
});

app.put('/api/admin/items/:id', async (req, res) => {
  if (!checkAuth(req)) return res.status(401).json({ error: 'unauthorized' });
  const id = req.params.id;
  const body = req.body;
  const data = await readData();
  data.items = (data.items || []).map((it: any) => it.id === id ? { ...it, ...body } : it);
  await writeData(data);
  res.json({ ok: true });
});

app.delete('/api/admin/items/:id', async (req, res) => {
  if (!checkAuth(req)) return res.status(401).json({ error: 'unauthorized' });
  const id = req.params.id;
  const data = await readData();
  data.items = (data.items || []).filter((it: any) => it.id !== id);
  await writeData(data);
  res.json({ ok: true });
});

// Serve a tiny health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Start server
ensureData().then(()=>{
  app.listen(PORT, ()=>{
    console.log(`Block Network server running on port ${PORT}`);
  });
}).catch(err=>{
  console.error('Failed to start server', err);
  process.exit(1);
});

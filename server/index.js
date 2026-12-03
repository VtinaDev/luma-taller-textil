import 'dotenv/config'
import express from 'express'
import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'

mkdirSync('data', { recursive: true })
const db = new DatabaseSync('data/solicitudes.sqlite')
db.exec(`CREATE TABLE IF NOT EXISTS solicitudes (
  id TEXT PRIMARY KEY, telefono TEXT NOT NULL, nombre TEXT NOT NULL,
  mensaje TEXT NOT NULL, fecha TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'pendiente'
)`)
const insert = db.prepare('INSERT OR IGNORE INTO solicitudes (id, telefono, nombre, mensaje, fecha) VALUES (?, ?, ?, ?, ?)')
const app = express()
db.exec(`CREATE TABLE IF NOT EXISTS resenas (id TEXT PRIMARY KEY, nombre TEXT NOT NULL, puntuacion INTEGER NOT NULL, comentario TEXT NOT NULL, fecha TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'pendiente')`)

// Meta verifica esta URL antes de empezar a enviar eventos.
app.get('/webhook', (req, res) => {
  const token = process.env.WHATSAPP_VERIFY_TOKEN
  if (token && req.query['hub.mode'] === 'subscribe' && req.query['hub.verify_token'] === token) {
    return res.status(200).send(req.query['hub.challenge'])
  }
  return res.sendStatus(403)
})

// La firma se verifica sobre el cuerpo original antes de guardar mensajes.
app.post('/webhook', express.raw({ type: 'application/json', limit: '1mb' }), (req, res) => {
  const secret = process.env.META_APP_SECRET
  const signature = req.get('x-hub-signature-256') || ''
  if (!secret || !Buffer.isBuffer(req.body) || !/^sha256=[a-f0-9]{64}$/i.test(signature)) return res.sendStatus(403)
  const expected = createHmac('sha256', secret).update(req.body).digest()
  const received = Buffer.from(signature.slice(7), 'hex')
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return res.sendStatus(403)
  let event
  try { event = JSON.parse(req.body.toString('utf8')) } catch { return res.sendStatus(400) }
  if (event.object !== 'whatsapp_business_account') return res.sendStatus(404)
  for (const entry of event.entry || []) for (const change of entry.changes || []) {
    const value = change.value || {}
    for (const message of value.messages || []) {
      if (!message.id || !message.from) continue
      const contact = (value.contacts || []).find(item => item.wa_id === message.from)
      const content = message.text?.body || `[Mensaje de tipo ${message.type || 'desconocido'}]`
      const timestamp = Number(message.timestamp) * 1000
      const date = Number.isFinite(timestamp) && timestamp > 0 && timestamp < 8640000000000000 ? new Date(timestamp).toISOString() : new Date().toISOString()
      insert.run(message.id, message.from, contact?.profile?.name || 'Sin nombre', content, date)
    }
  }
  return res.sendStatus(200)
})

app.use('/api', express.json())
app.get('/api/resenas', (_req, res) => res.json(db.prepare("SELECT id, nombre, puntuacion, comentario, fecha FROM resenas WHERE estado = 'aprobada' ORDER BY fecha DESC").all()))
app.post('/api/resenas', (req, res) => {
  const { comentario } = req.body || {}
  if (typeof comentario !== 'string' || comentario.trim().length < 10 || comentario.trim().length > 1000) return res.status(400).json({ error: 'El comentario debe tener entre 10 y 1000 caracteres.' })
  db.prepare("INSERT INTO resenas (id, nombre, puntuacion, comentario, fecha, estado) VALUES (?, ?, ?, ?, ?, 'aprobada')").run(randomUUID(), 'Anónimo', 0, comentario.trim(), new Date().toISOString())
  res.sendStatus(201)
})
// Panel de desarrollo local: no publicar estas rutas sin autenticación.
app.get('/api/admin/resenas', (_req, res) => res.json(db.prepare('SELECT * FROM resenas ORDER BY fecha DESC').all()))
app.patch('/api/admin/resenas/:id', (req, res) => {
  if (!['pendiente', 'aprobada', 'rechazada'].includes(req.body?.estado)) return res.sendStatus(400)
  const result = db.prepare('UPDATE resenas SET estado = ? WHERE id = ?').run(req.body.estado, req.params.id)
  return result.changes ? res.sendStatus(204) : res.sendStatus(404)
})
app.get('/api/solicitudes', (_req, res) => res.json(db.prepare('SELECT * FROM solicitudes ORDER BY fecha DESC').all()))
app.patch('/api/solicitudes/:id', (req, res) => {
  if (!['pendiente', 'atendida'].includes(req.body?.estado)) return res.status(400).json({ error: 'Estado no válido' })
  const result = db.prepare('UPDATE solicitudes SET estado = ? WHERE id = ?').run(req.body.estado, req.params.id)
  return result.changes ? res.sendStatus(204) : res.sendStatus(404)
})
app.listen(3001, '127.0.0.1', () => console.log('Backend local disponible en http://127.0.0.1:3001'))

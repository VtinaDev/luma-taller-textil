import { useCallback, useEffect, useState } from 'react'
import './panel.css'
import ReviewModeration from './ReviewModeration'

type Solicitud = { id: string; nombre: string; telefono: string; mensaje: string; fecha: string; estado: 'pendiente' | 'atendida' }

export default function Panel() {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/solicitudes')
      if (!response.ok) throw new Error()
      setSolicitudes(await response.json())
      setError('')
    } catch { setError('No se puede conectar con el backend. Comprueba que has ejecutado npm run server.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void load(); const timer = window.setInterval(load, 15000); return () => window.clearInterval(timer) }, [load])
  async function toggle(item: Solicitud) {
    try {
      const response = await fetch(`/api/solicitudes/${encodeURIComponent(item.id)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ estado: item.estado === 'pendiente' ? 'atendida' : 'pendiente' }) })
      if (!response.ok) throw new Error()
      await load()
    } catch { setError('No se ha podido actualizar la solicitud. Inténtalo de nuevo.') }
  }
  return <main className="panel"><div className="panel-wrap"><div className="panel-top"><a className="brand" href="/">Luma Taller Textil<span>Volver a la web</span></a><span className="panel-label">Panel local</span></div><div className="panel-heading"><div><p className="eyebrow">Área de trabajo</p><h1>Solicitudes de presupuesto</h1><p>Mensajes recibidos a través de WhatsApp Business.</p></div><button className="button outline" onClick={() => void load()}>Actualizar</button></div><div className="panel-count"><strong>{solicitudes.filter(item => item.estado === 'pendiente').length}</strong> pendientes <span>·</span> {solicitudes.length} mensajes en total</div>{error && <p className="panel-error" role="alert">{error}</p>}{loading ? <p>Cargando solicitudes…</p> : solicitudes.length === 0 ? <div className="panel-empty"><h2>Aún no hay solicitudes</h2><p>Cuando conectes el webhook de WhatsApp Business, los mensajes aparecerán aquí.</p></div> : <div className="request-list">{solicitudes.map(item => <article className="request" key={item.id}><div className="request-header"><div><h2>{item.nombre}</h2><p>+{item.telefono} · {new Date(item.fecha).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}</p></div><span className={`status ${item.estado}`}>{item.estado === 'pendiente' ? 'Pendiente' : 'Atendida'}</span></div><p className="request-message">{item.mensaje}</p><div className="request-actions"><a className="button primary" href={`https://wa.me/${encodeURIComponent(item.telefono)}`} target="_blank" rel="noreferrer">Responder por WhatsApp</a><button className="button outline" onClick={() => void toggle(item)}>{item.estado === 'pendiente' ? 'Marcar atendida' : 'Marcar pendiente'}</button></div></article>)}</div>}<ReviewModeration /></div></main>
}

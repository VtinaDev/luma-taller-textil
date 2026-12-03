import { useEffect, useState, type FormEvent } from 'react'

type Review = { id: string; nombre: string; puntuacion: number; comentario: string; fecha: string }

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [available, setAvailable] = useState(true)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  useEffect(() => { fetch('/api/resenas').then(response => { if (!response.ok) throw new Error(); return response.json() }).then(setReviews).catch(() => setAvailable(false)) }, [])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setSending(true); setMessage('')
    try {
      const response = await fetch('/api/resenas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ comentario: data.get('comentario') }) })
      if (!response.ok) throw new Error()
      form.reset(); setMessage('Gracias por compartir tu experiencia.')
      const updated = await fetch('/api/resenas')
      if (updated.ok) { setReviews(await updated.json()); setAvailable(true) }
    } catch { setMessage('No se ha podido enviar la reseña. Comprueba la conexión e inténtalo de nuevo.') }
    finally { setSending(false) }
  }
  return <section id="resenas" className="section reviews" aria-labelledby="reviews-title"><div className="container reviews-inner"><div><p className="eyebrow">Reseñas</p><h2 id="reviews-title">Su opinión nos ayuda a seguir cuidando cada detalle.</h2><p>¿Ya ha trabajado con Luma? Nos encantará conocer su experiencia.</p>{available && (reviews.length ? <p>{reviews.length} {reviews.length === 1 ? 'reseña' : 'reseñas'}</p> : <p>Aún no hay reseñas publicadas.</p>)}</div><div className="reviews-invite"><h3>Comparte tu experiencia</h3><form className="review-form" onSubmit={submit}><label>Tu reseña <textarea name="comentario" required minLength={10} maxLength={1000} rows={4} placeholder="Cuéntanos tu experiencia" /></label><p className="review-notice">Tu comentario se publicará de forma anónima. No incluyas datos privados.</p><button className="button outline" disabled={sending} type="submit">{sending ? 'Enviando…' : 'Enviar reseña'}</button><p className="review-notice" role="status">{message || (!available ? 'No se pueden cargar las reseñas en este momento.' : '')}</p></form></div>{reviews.length > 0 && <div className="review-list">{reviews.map(review => <article className="review-item" key={review.id}><strong>{review.nombre}</strong>{review.puntuacion > 0 && <span aria-label={`${review.puntuacion} de 5 estrellas`}>{'★'.repeat(review.puntuacion)}{'☆'.repeat(5 - review.puntuacion)}</span>}<time dateTime={review.fecha}>{new Date(review.fecha).toLocaleDateString('es-ES')}</time><p>{review.comentario}</p></article>)}</div>}</div></section>
}

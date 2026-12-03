import { useEffect, useRef, useState } from 'react'

const whatsapp = 'https://wa.me/34679739833?text=Hola%2C%20quiero%20solicitar%20un%20presupuesto%20para%20mi%20negocio.'

const services = [
  ['Uniformes y ropa de trabajo', 'Ajustes de camisas, blusas, pantalones, faldas, vestidos y blazers.'],
  ['Arreglos y reparaciones', 'Botones, cremalleras, bajos, cinturillas y remiendos discretos.'],
  ['Textiles para hostelería', 'Delantales, baberos, bolsas para cubiertos y faldas de mesa.'],
  ['Textiles del local', 'Cortinas, visillos, fundas de silla y pequeñas reparaciones.'],
  ['Confección sencilla', 'Modificación o confección de prendas de trabajo sencillas.'],
  ['Servicio urgente', 'Arreglos sencillos en 24–48 horas, con un suplemento del 30 %.'],
]
const steps = ['Contacto por WhatsApp', 'Valoración y presupuesto previo', 'Recogida en el establecimiento', 'Trabajo y control de acabados', 'Entrega en el plazo acordado']
const trustMessages = ['Presupuesto previo', 'Recogida y entrega en el local', 'Atención directa por WhatsApp']
const prices = [
  ['Cambio de botón', 'Desde 3 €'], ['Bajo de pantalón', 'Desde 8 €'], ['Bajo de falda o vestido', 'Desde 10 €'],
  ['Cremallera de pantalón', 'Desde 11 € + cremallera'], ['Ajuste de cintura / laterales', 'Desde 12 €'],
  ['Ajuste de camisa o blusa', 'Desde 10 €'], ['Ajuste de americana / blazer', 'Desde 18 €'],
  ['Remiendo discreto', 'Desde 6 €'], ['Reparación de delantal', 'Desde 6 €'],
  ['Delantal sencillo nuevo', 'Desde 18 €'], ['Bajo de cortina / visillo', 'Desde 12 €'],
  ['Urgencia 24–48 h', 'Suplemento del 30 %'],
]

// Cada pieza representa visualmente el servicio correspondiente.
const patternShapes = [
  // Uniformes: pieza de camisa con cuello y sisas.
  { outline: 'M24 44 L100 12 Q106 42 150 54 Q194 42 200 12 L276 44 Q255 80 280 112 L280 278 L20 278 L20 112 Q45 80 24 44 Z', seam: 'M34 54 Q55 80 31 116 M266 54 Q245 80 269 116 M36 261 H264', detail: 'M112 20 L150 60 L188 20 M150 60 V82' },
  // Reparaciones: parche con puntadas y botón.
  { outline: 'M36 18 L264 18 Q282 18 282 36 L282 260 Q282 278 264 278 L36 278 Q18 278 18 260 L18 36 Q18 18 36 18 Z', seam: 'M30 46 V248 M270 46 V248 M48 266 H252', detail: 'M126 45 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0 M142 39 h1 M157 39 h1 M142 51 h1 M157 51 h1' },
  // Hostelería: delantal con peto y tirantes.
  { outline: 'M65 15 L235 15 Q236 69 280 84 L280 278 L20 278 L20 84 Q64 69 65 15 Z', seam: 'M78 28 Q77 80 35 94 M222 28 Q223 80 265 94 M37 261 H263', detail: 'M115 15 Q115 58 150 58 Q185 58 185 15' },
  // Local: cortina con pliegues y bajo.
  { outline: 'M20 20 Q47 34 74 20 Q101 34 128 20 Q155 34 182 20 Q209 34 236 20 Q263 34 280 20 L280 278 L20 278 Z', seam: 'M34 48 V257 M266 48 V257 M35 260 H265', detail: 'M74 25 V63 M128 25 V63 M182 25 V63 M236 25 V63' },
  // Confección: patrón de pieza de manga.
  { outline: 'M18 91 Q35 48 82 25 Q150 -2 218 25 Q265 48 282 91 L263 278 L37 278 Z', seam: 'M36 96 Q55 55 90 39 Q150 16 210 39 Q245 55 264 96 M52 260 H248', detail: 'M150 31 V74 M144 38 L150 31 L156 38' },
  // Urgencias: reloj con agujas.
  { outline: 'M150 8 Q224 8 268 63 Q284 83 284 112 L284 256 Q284 278 260 278 L40 278 Q16 278 16 256 L16 112 Q16 83 32 63 Q76 8 150 8 Z', seam: 'M29 114 V252 M271 114 V252 M46 263 H254', detail: 'M126 50 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0 M150 34 V50 L160 56' },
]

function PatternShape({ index }: { index: number }) {
  const shape = patternShapes[index % patternShapes.length]
  const gradientId = `pattern-glass-${index}`
  const textureId = `pattern-texture-${index}`
  return <svg className="pattern-shape" viewBox="0 0 300 290" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fff" stopOpacity=".98" /><stop offset="52%" stopColor="#f3faf5" stopOpacity=".92" /><stop offset="100%" stopColor="#fff" stopOpacity=".88" /></linearGradient><pattern id={textureId} width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 3h7 M4 9h6" stroke="#315d4c" strokeOpacity=".1" strokeWidth=".4" /></pattern></defs><path className="pattern-paper" d={shape.outline} style={{ fill: `url(#${gradientId})` }} /><path d={shape.outline} fill={`url(#${textureId})`} /><path className="pattern-seam" d={shape.seam} /><path className="pattern-grain" d={shape.detail} /></svg>
}

function Prices() {
  const pricesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = pricesRef.current
    if (!element || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    element.classList.add('rates-animate')
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        element.classList.add('is-visible')
        observer.disconnect()
      }
    }, { threshold: .12 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return <div ref={pricesRef} className="prices-grid services-prices"><div className="rates-intro"><p className="eyebrow">Tarifas orientativas B2B</p><h2>Claridad antes de empezar.</h2><p>Precios desde los que valorar cada trabajo, siempre con presupuesto previo.</p></div><div><table><caption className="visually-hidden">Tarifas orientativas de costura</caption><tbody>{prices.map(([service, price], index) => <tr key={service} style={{ transitionDelay: `${index * 65}ms` }}><th scope="row">{service}</th><td>{price}</td></tr>)}</tbody></table><p className="fine">Precios orientativos «desde». El precio final se confirma tras revisar la prenda, el tejido y la complejidad del trabajo.</p></div></div>
}

function WorkSteps() {
  const stepsRef = useRef<HTMLDivElement>(null)
  const [activeStep, setActiveStep] = useState(0)

  useEffect(() => {
    const element = stepsRef.current
    if (!element) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let moving = false
    let unlockTimer = 0
    let touchStartY: number | null = null
    let touchDirection = 0

    const position = () => {
      const track = element.closest('.process-track')
      const sticky = element.closest('.process-sticky')
      if (!track || !sticky) return null
      const rect = track.getBoundingClientRect()
      const distance = Math.max(1, rect.height - sticky.getBoundingClientRect().height)
      return { rect, distance, progress: Math.max(0, Math.min(1, -rect.top / distance)) }
    }
    const update = () => {
      frame = 0
      if (reducedMotion.matches) {
        element.style.setProperty('--thread-progress', '1')
        setActiveStep(steps.length - 1)
        return
      }
      const state = position()
      if (state) {
        element.style.setProperty('--thread-progress', String(state.progress))
        setActiveStep(Math.min(steps.length - 1, Math.floor(state.progress * (steps.length - 1) + .015)))
      }
    }
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update) }
    const moveStep = (direction: number) => {
      const state = position()
      if (!state || reducedMotion.matches || state.rect.top > 2 || state.rect.top < -state.distance - 2) return false
      if (moving) return true
      const step = Math.round(state.progress * (steps.length - 1))
      if ((direction > 0 && step === steps.length - 1) || (direction < 0 && step === 0)) return false
      const nextStep = Math.max(0, Math.min(steps.length - 1, step + direction))
      moving = true
      window.scrollTo({ top: window.scrollY + state.rect.top + state.distance * nextStep / (steps.length - 1), behavior: 'smooth' })
      unlockTimer = window.setTimeout(() => { moving = false }, 850)
      return true
    }
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY) return
      if (moveStep(Math.sign(event.deltaY))) event.preventDefault()
    }
    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || (event.target instanceof Element && event.target.closest('button, a, input, textarea, select'))) return
      touchStartY = event.touches[0].clientY
      touchDirection = 0
    }
    const onTouchMove = (event: TouchEvent) => {
      if (touchStartY === null || event.touches.length !== 1) return
      const delta = touchStartY - event.touches[0].clientY
      if (Math.abs(delta) < 12) return
      if (!touchDirection && moveStep(Math.sign(delta))) touchDirection = Math.sign(delta)
      if (touchDirection) event.preventDefault()
    }
    const onTouchEnd = () => { touchStartY = null; touchDirection = 0 }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd)
    window.addEventListener('touchcancel', onTouchEnd)
    reducedMotion.addEventListener('change', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      reducedMotion.removeEventListener('change', schedule)
      if (frame) window.cancelAnimationFrame(frame)
      window.clearTimeout(unlockTimer)
    }
  }, [])

  return <div className="steps-animation" ref={stepsRef}>
    <div className="thread-path" aria-hidden="true"><div className="thread-fill" /><span className="needle"><svg viewBox="0 0 56 14" focusable="false"><path d="M4 5.2 50 6.1 55 7l-5 .9L4 8.8C-.1 8.7-.1 5.3 4 5.2Z" fill="#d5ded8" stroke="#4b6155" strokeWidth="1" /><ellipse cx="5" cy="7" rx="2.3" ry=".9" fill="#18372e" /></svg></span></div>
    <ol className="steps">{steps.map((step, index) => <li key={step} className={index <= activeStep ? 'step-reached' : undefined}><span className="step-number">{index + 1}</span><span className="step-description">{step}</span></li>)}</ol>
  </div>
}

function WhatsAppButton({ children = 'Hablar por WhatsApp' }: { children?: string }) {
  return <a className="button primary" href={whatsapp}>{children}</a>
}

function Header() {
  return <header><nav className="container nav" aria-label="Navegación principal">
    <a className="brand" href="#inicio" aria-label="Luma Taller Textil, ir al inicio"><img src="/1A931AC8-4B81-4F30-BFDB-C8059DC86045.PNG" alt="Luma Taller Textil" /></a>
    <div className="nav-links"><a href="#servicios">Servicios</a><a href="#proceso">Cómo funciona</a><a href="#empresas">Empresas</a></div>
  </nav></header>
}

function HeroBackground() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [motionAllowed, setMotionAllowed] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setMotionAllowed(!preference.matches)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!motionAllowed || videoFailed || !video) return
    let visible = false
    const syncPlayback = () => {
      if (visible && !document.hidden) void video.play().catch(() => {})
      else video.pause()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncPlayback()
    }, { threshold: 0.01 })
    observer.observe(video)
    document.addEventListener('visibilitychange', syncPlayback)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncPlayback)
      video.pause()
    }
  }, [motionAllowed, videoFailed])

  return <div className="hero-background" aria-hidden="true">
      <img className="hero-photo hero-poster" src="/uniformes-maquina-portada.png" alt="" />
      {motionAllowed && !videoFailed && <video ref={videoRef} className={`hero-video${videoReady ? ' is-ready' : ''}`} autoPlay muted loop playsInline preload="metadata" onPlaying={() => setVideoReady(true)} onError={() => setVideoFailed(true)}><source src="/Luma.MP4" type="video/mp4" /></video>}
    </div>
}

function HeroTrust() {
  return <div className="hero-trust" aria-label="Ventajas del servicio"><div className="hero-trust-track">{[0, 1].map(copy => <ul className="hero-trust-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>{trustMessages.map(message => <li key={message}>{message}</li>)}</ul>)}</div></div>
}

function App() {
  return <><Header /><main>
    <section id="inicio" className="hero"><HeroBackground /><div className="container hero-grid"><div className="hero-copy">
      <h1>Uniformes y textiles siempre a punto.</h1>
      <p className="lead">Costura profesional para hoteles, restaurantes y comercios.</p>
      <p className="eyebrow">En Barcelona, Ciutat Vella</p>
      <div className="actions"><WhatsAppButton>Solicitar presupuesto por WhatsApp</WhatsAppButton><a className="button outline" href="#servicios">Ver servicios</a></div>
    </div></div><HeroTrust /></section>
    <section id="servicios" className="section"><div className="container"><p className="eyebrow">Servicios</p><h2>Lo esencial, bien rematado.</h2><p className="section-intro">Arreglos y soluciones textiles para hoteles, restaurantes y comercios, con atención directa por WhatsApp y recogida y entrega en su establecimiento.</p><div className="service-grid">{services.map(([title, description], index) => <article className="card" key={title}><PatternShape index={index} /><div className="pattern-content"><span>{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{description}</p></div></article>)}</div><Prices /></div></section>
    <section id="proceso" className="section process"><div className="process-track"><div className="process-sticky"><div className="container"><p className="eyebrow">Cómo trabajamos</p><h2>De la consulta al último hilo.</h2><p className="section-intro">Un proceso claro para que su equipo no tenga que detenerse.</p><WorkSteps /></div></div></div></section>
    <section id="empresas" className="section company"><div className="container company-grid"><div><p className="eyebrow">Para empresas</p><h2>Un taller de proximidad para su negocio</h2><p>Arreglamos uniformes y textiles para hoteles, restaurantes y comercios. Contacto directo por WhatsApp, presupuesto previo y recogida y entrega en su establecimiento para que su equipo pueda centrarse en el negocio.</p><WhatsAppButton>Consultar por WhatsApp</WhatsAppButton></div><aside><h3>Una relación práctica, sin complicaciones.</h3><ul><li>Prueba de servicio sin permanencia.</li><li>Primer lote de hasta 10 prendas o piezas textiles con presupuesto previo.</li><li>Descuento del 10 % en arreglos sencillos para lotes de 10 a 25 prendas.</li><li>Factura mensual para clientes recurrentes.</li><li>Atención prioritaria para urgencias puntuales.</li></ul></aside></div></section>
    <section className="cta"><div className="container"><p className="eyebrow">Estamos cerca</p><h2>¿Necesita un arreglo, un lote de uniformes o una solución textil para su local?</h2><WhatsAppButton /></div></section>
  </main><footer><div className="container footer"><div><a className="brand" href="#inicio" aria-label="Luma Taller Textil, ir al inicio"><img src="/1A931AC8-4B81-4F30-BFDB-C8059DC86045.PNG" alt="Luma Taller Textil" /></a></div><div><a href={whatsapp}>WhatsApp +34 679 73 98 33</a><p>Barri Gòtic · Ciutat Vella · Barcelona</p><a href="/privacidad">Política de privacidad</a></div></div></footer></>
}

export default App

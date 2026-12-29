import { useEffect, useRef, useState } from 'react'
import { bookById, gradeName } from '../lib.js'
import Book3D from './Book3D.jsx'
import { Icon } from './ui.jsx'

const DWELL = 3200 // المدة اللي كل مذكرة بتقفها قدام

/* المذكرات واقفة على دايرة بتلف: لوحدها، أو بالسحب، أو بالأسهم */
export default function Turntable({ ids }) {
  const books = ids.map(bookById)
  const gap = 360 / books.length
  const stage = useRef(), ring = useRef()
  const s = useRef({ angle: 70, speed: 0, target: 0, wait: 0, tiltX: 0, tiltY: 0, drag: null, hover: false }).current
  const [front, setFront] = useState(0)

  const show = (target) => {
    s.target = target
    s.wait = 0
    const n = books.length
    setFront((((Math.round(-target / gap)) % n) + n) % n)
  }

  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame, last = 0
    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.04) || 0
      last = now
      if (!s.drag) {
        if (still) s.angle = s.target
        else {
          s.speed += ((s.target - s.angle) * 26 - s.speed * 9.5) * dt
          s.angle += s.speed * dt
          s.wait += s.hover ? 0 : dt * 1000
          if (s.wait > DWELL) show(s.target - gap)
        }
      }
      const sway = still ? 14 : Math.sin(now / 1300) * 9 + s.tiltY
      ring.current.style.transform = `translateZ(calc(var(--r) * -1)) rotateX(${-7 + s.tiltX}deg) rotateY(${s.angle + sway}deg)`
      frame = requestAnimationFrame(draw)
    }
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame)
      if (e.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(draw) }
    })
    seen.observe(stage.current)
    return () => { seen.disconnect(); cancelAnimationFrame(frame) }
  }, [])

  const move = (e) => {
    if (s.drag) {
      const dx = e.clientX - s.drag.x
      if (Math.abs(dx) > 6 && !s.drag.moved) { s.drag.moved = true; stage.current.setPointerCapture(e.pointerId) }
      if (s.drag.moved) { s.speed = (e.clientX - s.drag.last) * 14; s.angle = s.drag.angle + dx * 0.4 }
      s.drag.last = e.clientX
    } else if (e.pointerType === 'mouse') {
      const r = stage.current.getBoundingClientRect()
      s.tiltY = ((e.clientX - r.left) / r.width - 0.5) * 22
      s.tiltX = -((e.clientY - r.top) / r.height - 0.5) * 12
    }
  }
  const drop = () => {
    if (!s.drag) return
    if (s.drag.moved) { s.block = true; setTimeout(() => { s.block = false }); show(Math.round((s.angle + s.speed * 0.12) / gap) * gap) }
    s.drag = null
  }
  const now = books[front]

  return (
    <div className="turntable">
      <div className="stage" ref={stage} onPointerDown={(e) => { s.drag = { x: e.clientX, last: e.clientX, angle: s.angle } }} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}
        onPointerEnter={(e) => { s.hover = e.pointerType === 'mouse' }} onPointerLeave={() => { s.hover = false; s.tiltX = s.tiltY = 0; if (!s.drag?.moved) s.drag = null }}
        onClickCapture={(e) => { if (s.block) { e.preventDefault(); e.stopPropagation() } }}>
        <div className="floor" aria-hidden="true" />
        <div className="ring" ref={ring}>
          {books.map((b, i) => <a key={b.id} href={`#${b.id}`} tabIndex={-1} aria-hidden="true" draggable="false" style={{ '--a': `${i * gap}deg` }}><Book3D book={b} /></a>)}
        </div>
      </div>
      <div className="now">
        <button type="button" aria-label="المذكرة اللي قبلها" onClick={() => show(s.target + gap)}><Icon name="prev" /></button>
        <a href={`#${now.id}`} key={now.id}><b>{gradeName(now)}</b><span>{now.title} ({now.lang})</span></a>
        <button type="button" aria-label="المذكرة اللي بعدها" onClick={() => show(s.target - gap)}><Icon name="next" /></button>
      </div>
    </div>
  )
}

import Book3D from './Book3D.jsx'
import { TYPES } from '../data/books.js'
import { gradeName, orderOne, useShop, whatsapp } from '../lib.js'

const PATHS = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  bag: 'M6 8h12l1 12H5L6 8ZM9 8V7a3 3 0 0 1 6 0v1',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  down: 'm6 9 6 6 6-6',
  next: 'm15 6-6 6 6 6',
  prev: 'm9 6 6 6-6 6',
  sun: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400',
  moon: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z',
  zoom: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm5 12 4 4M11 8v6M8 11h6',
}
export const Icon = ({ name, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
)
export const WhatsAppIcon = ({ size = 21 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.01c-.25.7-1.44 1.34-2 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.02-1.31-4.99-4.35-5.14-4.55-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38.2 0 .4 0 .58.01.19.01.44-.07.69.52.25.61.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.39-.45.53-.15.15-.31.32-.13.62.18.3.78 1.29 1.68 2.09 1.16 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.07.13.07.73-.18 1.43z" /></svg>
)
export const WhatsApp = ({ href, children, className = '' }) => (
  <a className={`btn wa ${className}`} href={href} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />{children}</a>
)

export const Cover = ({ book, alt = '' }) => <img className="cover" src={`covers/${book.cover}`} alt={alt} width="913" height="1291" draggable="false" />

/* الكتاب بيبص ناحية الماوس */
const look = (e) => {
  if (e.pointerType !== 'mouse') return
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 46}deg`)
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  e.currentTarget.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 18}deg`)
}
const rest = (e) => { e.currentTarget.style.removeProperty('--ry'); e.currentTarget.style.removeProperty('--rx') }

/* الغلاف بيطير من الكارت لزرار «طلبي» */
function fly(card) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const cover = card.querySelector('.front'), a = cover.getBoundingClientRect(), b = document.querySelector('.mine').getBoundingClientRect()
  const ghost = cover.cloneNode()
  ghost.className = 'ghost'
  Object.assign(ghost.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` })
  document.body.append(ghost)
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2
  ghost.animate([
    { transform: 'none' },
    { transform: `translate(${x * 0.35}px, ${y * 0.5 - 60}px) rotateY(200deg) scale(0.7)`, offset: 0.5 },
    { transform: `translate(${x}px, ${y}px) rotateY(360deg) scale(0.1)`, opacity: 0.6 },
  ], { duration: 750, easing: 'cubic-bezier(0.4, 0, 0.3, 1)' }).finished.finally(() => ghost.remove())
}

export function BookCard({ book, onSample }) {
  const { cart, change } = useShop()
  const n = cart[book.id] || 0
  const name = `${book.title}، ${gradeName(book)} (${book.lang})`
  return (
    <article className={`card ${TYPES[book.type]}`} id={book.id} onPointerMove={look} onPointerLeave={rest}>
      <div className="card-top">
        <div className="pose"><Book3D book={book} alt={`غلاف ${name}`} /></div>
        <div>
          <p className="tags"><span className="type">{book.type}</span>{book.isNew && <span className="new">أحدث نسخة</span>}</p>
          <h4>{name}</h4>
          <p className="dim">{book.desc}</p>
        </div>
      </div>
      <ul className="chips"><li>{gradeName(book)}</li><li>{book.lang}</li>{book.pages && <li>{book.pages} صفحة</li>}</ul>
      <ul className="has">{book.has.map((h) => <li key={h}>{h}</li>)}</ul>
      {book.price && <p className="price">{book.price} جنيه</p>}
      <div className="card-btns">
        <WhatsApp href={orderOne(book)}>اطلب على واتساب</WhatsApp>
        {book.sample
          ? <button type="button" className="btn line" onClick={() => onSample(book)}>شوف عينة</button>
          : <a className="btn line" target="_blank" rel="noopener noreferrer" href={whatsapp(`السلام عليكم، ممكن أشوف عينة من ${book.title} - ${gradeName(book)}؟`)}>اطلب عينة</a>}
        <button type="button" className="add" aria-pressed={n > 0} aria-label={n ? `شيل ${name} من طلبي` : `ضيف ${name} لطلبي`} title={n ? 'في طلبي' : 'ضيف لطلبي'} onClick={(e) => { if (!n) fly(e.currentTarget.closest('.card')); change(book.id, n ? -n : 1) }}><Icon name={n ? 'check' : 'plus'} /></button>
      </div>
    </article>
  )
}

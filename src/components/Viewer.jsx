import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { orderOne, useSwipe } from '../lib.js'
import { Icon, WhatsApp } from './ui.jsx'

const cache = new Map()
const load = (src) => {
  if (!cache.has(src)) { const img = new Image(); img.src = src; cache.set(src, img) }
  return cache.get(src)
}

/* الصفحة بتترسم على canvas من غير لينك تحميل. الملف الكامل للمذكرة مش مرفوع على الموقع أصلًا */
function Leaf({ src, label }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const img = load(src)
    const draw = () => ref.current?.getContext('2d').drawImage(img, 0, 0, 913, 1291)
    if (img.complete && img.naturalWidth) draw()
    else img.addEventListener('load', draw)
    return () => img.removeEventListener('load', draw)
  }, [src])
  return <canvas ref={ref} width="913" height="1291" role="img" aria-label={label} />
}

const useWide = () => {
  const [wide, setWide] = useState(() => matchMedia('(min-width: 760px)').matches)
  useEffect(() => {
    const m = matchMedia('(min-width: 760px)')
    const on = () => setWide(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return wide
}

/* العينة كتاب بيتقلب: الورقة بتلف حوالين النص، وعلى الموبايل صفحة واحدة بتتقلب من الكعب */
export default function Viewer({ book }) {
  const { name, count } = book.sample
  const { pages } = book
  const ltr = book.lang === 'لغات' // الكتاب الإنجليزي بيتقلب من الشمال لليمين
  const wide = useWide()
  const step = wide ? 2 : 1
  const slots = [...Array.from({ length: count }, (_, i) => i + 1), 'end']
  if (wide && slots.length % 2) slots.push('back')
  const [at, setAt] = useState(0)
  const [turn, setTurn] = useState(null) // { a, b, dir }: الصفحات قبل وبعد القلبة
  const [big, setBig] = useState(null)
  const dialog = useRef()
  const start = at - (at % step)
  const last = start + step >= slots.length
  const real = (n) => book.sample.at?.[n - 1] ?? n // رقم الصفحة في المذكرة نفسها
  const src = (n) => `pages/${name}-${n}.webp`

  useEffect(() => { for (let i = 1; i <= count; i++) load(`pages/${name}-${i}.webp`) }, [name, count])
  useEffect(() => { if (big) dialog.current.showModal() }, [big])

  const go = (to) => {
    if (turn || to < 0 || to >= slots.length) return
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setTurn(to > start ? { a: start, b: to, dir: 'fwd' } : { a: to, b: start, dir: 'rev' })
    setAt(to)
  }
  const back = () => go(start - step), forward = () => go(start + step)
  const swipe = useSwipe(ltr ? forward : back, ltr ? back : forward)
  useEffect(() => {
    const key = (e) => { if (e.key === 'ArrowLeft') (ltr ? back : forward)(); if (e.key === 'ArrowRight') (ltr ? forward : back)() }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })

  const page = (n) => {
    if (n === 'end') return (
      <div className="leaf end" dir="rtl">
        <strong>لسه {pages - count} صفحة</strong>
        <p>الصفحات دي للمعاينة بس. باقي المذكرة في النسخة الكاملة.</p>
        <WhatsApp href={orderOne(book)}>اطلب على واتساب</WhatsApp>
      </div>
    )
    if (n === 'back') return <div className="leaf cover-back"><img src="img/logo.webp" alt="" /></div>
    return <button type="button" className="leaf" aria-label={`كبّر صفحة ${real(n)}`} onClick={() => setBig(n)}><Leaf src={src(n)} label={`صفحة ${real(n)}`} /></button>
  }
  const shown = slots.slice(start, start + step)
  const numbers = shown.filter((n) => typeof n === 'number')
  const under = !turn ? shown : wide ? [slots[turn.a], slots[turn.b + 1]] : [slots[turn.b]]

  return (
    <div className="viewer" onContextMenu={(e) => e.preventDefault()}>
      <div className={wide ? 'spread' : 'spread one'} dir={ltr ? 'ltr' : 'rtl'} {...swipe}>
        {under.map((n, i) => <div key={`${i}-${n}`} className="side">{page(n)}</div>)}
        {turn && (
          <div key={`${turn.a}-${turn.dir}`} className={`sheet ${turn.dir}`} aria-hidden="true" onAnimationEnd={(e) => e.target === e.currentTarget && setTurn(null)}>
            <div>{page(slots[wide ? turn.a + 1 : turn.a])}</div>
            {wide && <div>{page(slots[turn.b])}</div>}
          </div>
        )}
      </div>
      <div className="turn" dir={ltr ? 'ltr' : 'rtl'}>
        <button type="button" onClick={back} disabled={!start} aria-label="الصفحة اللي قبلها"><Icon name={ltr ? 'next' : 'prev'} /></button>
        <p aria-live="polite" dir="rtl">{numbers.length ? `صفحة ${numbers.map(real).join(' و')} من ${pages}` : 'آخر العينة'}</p>
        <button type="button" onClick={forward} disabled={last} aria-label="الصفحة اللي بعدها"><Icon name={ltr ? 'prev' : 'next'} /></button>
      </div>
      <p className="hint"><Icon name="zoom" size={18} />دوس على الصفحة تكبر</p>
      <dialog ref={dialog} className="zoom" aria-label="صفحة مكبرة" onClose={() => setBig(null)} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <button type="button" className="zoom-x" aria-label="اقفل" onClick={() => dialog.current.close()}><Icon name="close" /></button>
        {big && <Leaf src={src(big)} label={`صفحة ${real(big)}`} />}
      </dialog>
    </div>
  )
}

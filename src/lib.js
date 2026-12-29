import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { SITE, GRADES } from './data/site.js'
import { BOOKS } from './data/books.js'

export const bookById = (id) => BOOKS.find((b) => b.id === id)
export const gradeName = (b) => GRADES.find((g) => g.id === b.grade).name

export const whatsapp = (text) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`

const line = (b, n = 1) => `• ${b.title} - ${gradeName(b)} (${b.lang})${n > 1 ? ` × ${n}` : ''}`

export const orderOne = (b) =>
  whatsapp(`السلام عليكم، ده طلبي من سلسلة SY:\n${line(b)}\n\nممكن أعرف ${b.price ? '' : 'السعر و'}طريقة الاستلام؟`)

export const orderMany = (items, { name, city, note }) => {
  const total = items.every((i) => i.book.price) ? items.reduce((s, i) => s + i.book.price * i.n, 0) : null
  return whatsapp(
    [
      'السلام عليكم، ده طلبي من سلسلة SY:',
      ...items.map((i) => line(i.book, i.n)),
      name && `الاسم: ${name}`,
      city && `المحافظة: ${city}`,
      note && `ملاحظة: ${note}`,
      total ? `الإجمالي: ${total} جنيه` : 'ممكن أعرف السعر وطريقة الاستلام؟',
    ].filter(Boolean).join('\n'),
  )
}

/* روابط بسيطة بالـ hash عشان الموقع يشتغل على أي استضافة من غير إعدادات.
   كل مذكرة ليها لينك مباشر، مثال: #m1-en */
const read = () => (location.hash === '#/order' ? { page: 'order' } : { page: 'home', anchor: location.hash.slice(1) })
export function useRoute() {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const on = () => setRoute(read())
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return route
}

const Store = createContext()
export const StoreProvider = Store.Provider
export const useShop = () => useContext(Store)

const saved = () => {
  try { return JSON.parse(localStorage.getItem('sy-order-2')) || {} } catch { return {} }
}
export function useShopState() {
  const [cart, setCart] = useState(saved) // { 'm1-en': 2 }
  useEffect(() => { try { localStorage.setItem('sy-order-2', JSON.stringify(cart)) } catch { /* وضع خاص */ } }, [cart])
  const change = useCallback((id, by) => setCart((c) => {
    const next = { ...c, [id]: (c[id] || 0) + by }
    if (next[id] < 1) delete next[id]
    return next
  }), [])
  const clear = useCallback(() => setCart({}), [])
  const items = useMemo(() => Object.entries(cart).map(([id, n]) => ({ n, book: bookById(id) })).filter((i) => i.book), [cart])
  return { cart, items, change, clear, count: items.reduce((s, i) => s + i.n, 0) }
}

/* الوضع الفاتح والغامق. index.html بيحدد أول قيمة قبل ما الصفحة ترسم */
export function useMode() {
  const [mode, setMode] = useState(document.documentElement.dataset.mode || 'light')
  const toggle = () => {
    const next = mode === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.mode = next
    try { localStorage.setItem('sy-books-mode', next) } catch { /* وضع خاص */ }
    setMode(next)
  }
  return [mode, toggle]
}

/* السحب بالصباع لتقليب صفحات العينة */
export function useSwipe(toLeft, toRight) {
  const start = useRef(null)
  return {
    onTouchStart: (e) => { start.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null },
    onTouchEnd: (e) => {
      if (!start.current) return
      const x = e.changedTouches[0].clientX - start.current[0], y = e.changedTouches[0].clientY - start.current[1]
      start.current = null
      if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5) (x > 0 ? toRight : toLeft)()
    },
  }
}

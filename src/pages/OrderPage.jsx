import { useState } from 'react'
import { gradeName, orderMany, useShop } from '../lib.js'
import { Cover, Icon, WhatsApp } from '../components/ui.jsx'

export default function OrderPage() {
  const { items, change, clear } = useShop()
  const [form, setForm] = useState({ name: '', city: '', note: '' })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  if (!items.length) return <section><div className="wrap empty"><h1>طلبك لسه فاضي</h1><p className="dim">ضيف المذكرات اللي محتاجها، وابعتهم كلهم في رسالة واحدة.</p><a className="btn primary" href="#notes">شوف المذكرات</a></div></section>
  const priced = items.every((i) => i.book.price)
  return (
    <section className="order">
      <div className="wrap">
        <h1>طلبي</h1>
        <div className="order-cols">
          <div>
            <ul className="lines">
              {items.map(({ book, n }) => (
                <li key={book.id}>
                  <a href={`#${book.id}`} aria-label={book.title}><Cover book={book} /></a>
                  <div><h2>{book.title}</h2><p className="dim">{gradeName(book)}، نسخة {book.lang}</p>{book.price && <strong>{book.price} جنيه</strong>}</div>
                  <div className="qty">
                    <button type="button" aria-label={`زوّد ${book.title}`} onClick={() => change(book.id, 1)}><Icon name="plus" size={18} /></button>
                    <output>{n}</output>
                    <button type="button" aria-label={n > 1 ? `قلل ${book.title}` : `شيل ${book.title}`} onClick={() => change(book.id, -1)}><Icon name={n > 1 ? 'minus' : 'close'} size={18} /></button>
                  </div>
                </li>
              ))}
            </ul>
            <p className="order-links"><a className="link" href="#notes">ضيف مذكرة تانية</a><button type="button" className="link" onClick={clear}>فضّي الطلب</button></p>
          </div>
          <form className="send" onSubmit={(e) => e.preventDefault()}>
            <h2>بياناتك</h2>
            <label>الاسم<input value={form.name} onChange={set('name')} autoComplete="name" /></label>
            <label>المحافظة<input value={form.city} onChange={set('city')} autoComplete="address-level1" /></label>
            <label>ملاحظة (اختياري)<textarea rows="3" value={form.note} onChange={set('note')} /></label>
            {priced && <p className="total"><span>الإجمالي</span><strong>{items.reduce((s, i) => s + i.book.price * i.n, 0)} جنيه</strong></p>}
            <WhatsApp href={orderMany(items, form)}>ابعت الطلب على واتساب</WhatsApp>
            <p className="dim small">هيفتح واتساب بالرسالة جاهزة، دوس إرسال وهنرد عليك بالتفاصيل.</p>
          </form>
        </div>
      </div>
    </section>
  )
}

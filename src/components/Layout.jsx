import { useEffect, useState } from 'react'
import { SITE } from '../data/site.js'
import { useMode, useShop, whatsapp } from '../lib.js'
import { Icon } from './ui.jsx'

const LINKS = [['#notes', 'المذكرات'], ['#inside', 'فيها إيه؟'], ['#how', 'طريقة الطلب'], ['#faq', 'أسئلة']]

export function Header() {
  const { count } = useShop()
  const [open, setOpen] = useState(false)
  const [mode, toggle] = useMode()
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [])
  return (
    <header className="header">
      <div className="wrap bar">
        <a className="logo" href="#top" onClick={() => setOpen(false)}><img src="img/logo.webp" alt="" width="46" height="46" /><span>{SITE.name}</span></a>
        <nav id="nav" className={open ? 'open' : ''} aria-label="التنقل الرئيسي">
          {LINKS.map(([href, t]) => <a key={href} href={href} onClick={() => setOpen(false)}>{t}</a>)}
        </nav>
        <button type="button" className="mode" aria-label={mode === 'dark' ? 'الوضع الفاتح' : 'الوضع الغامق'} onClick={toggle}><Icon name={mode === 'dark' ? 'sun' : 'moon'} /></button>
        <a className="mine" href="#/order" aria-label={`طلبي، ${count} مذكرة`}><Icon name="bag" /><span>طلبي</span>{count > 0 && <b key={count}>{count}</b>}</a>
        <button type="button" className="burger" aria-label={open ? 'اقفل القايمة' : 'افتح القايمة'} aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} /></button>
      </div>
    </header>
  )
}

export const Footer = () => (
  <footer className="footer">
    <div className="wrap">
      <div><b>{SITE.name}</b><p>إعداد {SITE.teacher}</p></div>
      <nav aria-label="روابط آخر الصفحة">
        {LINKS.map(([href, t]) => <a key={href} href={href}>{t}</a>)}
        <a href={whatsapp('السلام عليكم، عندي سؤال عن مذكرات سلسلة SY')} target="_blank" rel="noopener noreferrer">كلمنا على واتساب</a>
      </nav>
    </div>
  </footer>
)

import { useEffect, useRef } from 'react'
import { StoreProvider, useRoute, useShopState, whatsapp } from './lib.js'
import { scrollToEl, scrollToTop } from './scroll.js'
import { SITE } from './data/site.js'
import { Footer, Header } from './components/Layout.jsx'
import { WhatsAppIcon } from './components/ui.jsx'
import Home from './pages/Home.jsx'
import OrderPage from './pages/OrderPage.jsx'

export default function App() {
  const shop = useShopState()
  const { page, anchor } = useRoute()
  const first = useRef(true)

  useEffect(() => {
    document.title = `${page === 'order' ? 'طلبي' : 'مذكرات البرمجة والذكاء الاصطناعي'} | ${SITE.name}`
    const target = anchor && document.getElementById(anchor)
    if (target) scrollToEl(target)
    else if (!first.current) scrollToTop()
    first.current = false
  }, [page, anchor])

  return (
    <StoreProvider value={shop}>
      <div className="progress" aria-hidden="true" />
      <Header />
      <main id="top">{page === 'order' ? <OrderPage /> : <Home />}</main>
      <Footer />
      <a className="float" href={whatsapp('السلام عليكم، عندي سؤال عن مذكرات سلسلة SY')} target="_blank" rel="noopener noreferrer" aria-label="كلمنا على واتساب"><WhatsAppIcon size={30} /></a>
    </StoreProvider>
  )
}

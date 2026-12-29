/*
  السكرول الناعم (Lenis): الصفحة بتكمّل بعد ما تسيب العجلة وتهدى بالراحة.
  SOFT : كل ما يقل السكرول يبقى أنعم وأطول (من 0.04 لـ 0.15)
  على الموبايل بنسيب سكرول الجهاز نفسه، ولو الزائر مقفّل الحركة من جهازه مش بنشغله.
*/
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

const SOFT = 0.065
const ease = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2) // يبدأ براحة ويقف براحة
let lenis = null

export function startScroll() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const sync = () => {
    lenis?.destroy()
    lenis = reduce.matches ? null : new Lenis({ lerp: SOFT, autoRaf: true, prevent: (node) => Boolean(node.closest?.('dialog')) })
  }
  sync()
  reduce.addEventListener('change', sync)

  // لينكات أقسام الصفحة: بننزل للقسم بنفس النعومة
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    const hash = e.target.closest?.('a[href^="#"]:not([target])')?.getAttribute('href')
    const target = hash?.length > 1 && document.getElementById(hash.slice(1))
    if (!lenis || !target) return
    e.preventDefault()
    if (location.hash !== hash) history.pushState(null, '', hash)
    scrollToEl(target)
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1
    target.focus({ preventScroll: true })
  })
}

export function scrollToEl(el) {
  if (!lenis) return el.scrollIntoView()
  lenis.resize() // طول الصفحة بيتغير لما ننقل بين الرئيسية و«طلبي»
  let y = 0 // offsetTop مش بيتأثر بحركة ظهور الكروت
  if (el.id !== 'top') {
    for (let n = el; n; n = n.offsetParent) y += n.offsetTop
    y -= parseFloat(getComputedStyle(el).scrollMarginTop)
  }
  const far = Math.abs(y - lenis.scroll) / innerHeight // المشوار الطويل ياخد وقت أطول شوية
  lenis.scrollTo(y, { duration: Math.min(1 + far * 0.2, 2), easing: ease, force: true })
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  else scrollTo({ top: 0, behavior: 'instant' })
}

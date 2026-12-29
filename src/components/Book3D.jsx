/* كتاب مجسم: غلاف وضهر وكعب وورق. السُمك على حسب عدد الصفحات، والكعب شمال في نسخة اللغات */
export default function Book3D({ book, alt = '' }) {
  const thick = 0.075 + Math.min(book.pages || 50, 160) / 1700
  return (
    <span className={book.lang === 'لغات' ? 'b3 en' : 'b3'} style={{ '--k': thick }}>
      <i className="back"><img src="img/logo.webp" alt="" loading="lazy" draggable="false" /></i>
      <i className="spine" /><i className="paper" /><i className="top" /><i className="bottom" />
      <img className="front" src={`covers/${book.cover}`} alt={alt} width="640" height="905" draggable="false" />
    </span>
  )
}

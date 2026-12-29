import { useEffect, useRef, useState } from 'react'
import { BOOKS } from '../data/books.js'
import { FAQ, GRADES, HERO_BOOKS, SITE } from '../data/site.js'
import { gradeName, whatsapp } from '../lib.js'
import Viewer from '../components/Viewer.jsx'
import Turntable from '../components/Turntable.jsx'
import { BookCard, Icon, WhatsApp } from '../components/ui.jsx'

const ASK = whatsapp('السلام عليكم، عايز أعرف المذكرة المناسبة لصفي')

const Hero = () => (
  <section className="hero">
    <div className="wrap">
      <div className="intro">
        <p className="series">{SITE.name}</p>
        <h1>مذكرات البرمجة والذكاء الاصطناعي</h1>
        <p className="lead">من أولى إعدادي لتانية بكالوريا، عربي ولغات. ملخص كل درس وبعده أسئلته، من إعداد {SITE.teacher}.</p>
        <div className="btns"><WhatsApp href={ASK}>اطلب على واتساب</WhatsApp><a className="btn line" href="#notes">شوف المذكرات<Icon name="down" size={20} /></a></div>
      </div>
      <Turntable ids={HERO_BOOKS} />
    </div>
  </section>
)

function Filter({ label, value, set, options }) {
  return (
    <div className="filter" role="group" aria-label={label}>
      <span>{label}</span>
      <div>{options.map(([id, name]) => <button key={id} type="button" aria-pressed={id === value} onClick={() => set(id)}>{name}</button>)}</div>
    </div>
  )
}

function Notes() {
  const [grade, setGrade] = useState('')
  const [lang, setLang] = useState('')
  const [sample, setSample] = useState(null)
  const dialog = useRef()
  useEffect(() => { if (sample) dialog.current.showModal() }, [sample])
  const groups = GRADES.filter((g) => !grade || g.id === grade)
    .map((g) => [g, BOOKS.filter((b) => b.grade === g.id && (!lang || b.lang === lang))])
    .filter(([, books]) => books.length)
  return (
    <section id="notes">
      <div className="wrap">
        <div className="center"><h2>المذكرات</h2><p className="dim">اختار صفك ولغة المذكرة</p></div>
        <div className="filters">
          <Filter label="الصف" value={grade} set={setGrade} options={[['', 'الكل'], ...GRADES.map((g) => [g.id, g.name])]} />
          <Filter label="اللغة" value={lang} set={setLang} options={[['', 'الكل'], ['عربي', 'عربي'], ['لغات', 'لغات']]} />
        </div>
        {groups.map(([g, books]) => (
          <div key={g.id} className="group">
            <h3>{g.name}</h3>
            <div className="grid">{books.map((b) => <BookCard key={b.id} book={b} onSample={setSample} />)}</div>
          </div>
        ))}
        {!groups.length && (
          <div className="empty"><p>مفيش نسخة لغات للصف ده على الموقع دلوقتي.</p><button type="button" className="btn line" onClick={() => setLang('')}>شوف نسخة العربي</button></div>
        )}
      </div>
      <dialog ref={dialog} className="sample" aria-label="عينة من المذكرة" onClose={(e) => e.target === dialog.current && setSample(null)} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        {sample && (
          <div>
            <header><h2>{sample.title}، {gradeName(sample)} ({sample.lang})</h2><button type="button" className="mode" aria-label="اقفل العينة" onClick={() => dialog.current.close()}><Icon name="close" /></button></header>
            <Viewer book={sample} />
          </div>
        )}
      </dialog>
    </section>
  )
}

const Inside = () => (
  <section id="inside" className="soft">
    <div className="wrap">
      <div className="center"><h2>ملخص الدرس، وبعده أسئلته</h2><p className="dim">الصفحتين دول من مذكرة أولى إعدادي</p></div>
      <div className="pair">
        <div className="panel">
          <img src="pages/m1-2.webp" alt="صفحة ملخص درس التكنولوجيا الخضراء" width="913" height="1291" loading="lazy" draggable="false" />
          <div><h3>الأول تفهم</h3><ul><li>الدرس متلخص في صفحة</li><li>كل فكرة في مربع لوحدها</li><li>الكلمات المهمة ملونة</li></ul></div>
        </div>
        <div className="panel">
          <img src="pages/m1-3.webp" alt="صفحة أسئلة على درس التكنولوجيا الخضراء" width="913" height="1291" loading="lazy" draggable="false" />
          <div><h3>وبعدها تحل</h3><ul><li>صح وغلط</li><li>اختيار من متعدد</li><li>أسئلة مقالية ومكان لملاحظاتك</li><li>نموذج الإجابة في آخر المذكرة</li></ul></div>
        </div>
      </div>
    </div>
  </section>
)

export default function Home() {
  return (
    <>
      <Hero />
      <Notes />
      <Inside />
      <section id="how">
        <div className="wrap">
          <h2 className="center">تطلب إزاي؟</h2>
          <ol className="steps">
            <li><b>1</b><h3>اختار مذكرتك</h3><p className="dim">حدد صفك واللغة، وشوف العينة قبل ما تطلب.</p></li>
            <li><b>2</b><h3>ابعتلنا على واتساب</h3><p className="dim">الرسالة بتتكتب لوحدها. أو كلمنا على:</p><a className="phone" dir="ltr" href={ASK} target="_blank" rel="noopener noreferrer">{SITE.phone}</a></li>
            <li><b>3</b><h3>استلم مذكرتك</h3><p className="dim">بنأكد معاك السعر وطريقة الدفع والاستلام في نفس المحادثة.</p></li>
          </ol>
        </div>
      </section>
      <section className="soft">
        <div className="wrap about">
          <img src="img/shaimaa.webp" alt="م/ شيماء ياسر" width="536" height="820" loading="lazy" />
          <div>
            <h2>مين اللي كاتب المذكرات؟</h2>
            <p className="who">م/ شيماء ياسر، مهندسة Full Stack ومدرّبة برمجة وذكاء اصطناعي</p>
            <p className="dim">بشرح البرمجة والذكاء الاصطناعي لطلبة المرحلة الثانوية، وبكتب مذكرات سلسلة SY بنفسي.</p>
            <a className="btn line" href={SITE.portfolio} target="_blank" rel="noopener noreferrer">اعرف أكتر عني</a>
          </div>
        </div>
      </section>
      <section id="faq">
        <div className="wrap narrow">
          <h2 className="center">أسئلة بتتكرر</h2>
          <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}<Icon name="plus" /></summary><p>{a}</p></details>)}</div>
        </div>
      </section>
      <section className="closing">
        <div className="wrap">
          <h2>مش عارف تختار أنهي مذكرة؟</h2>
          <p>ابعتلنا صفك ونوع مدرستك، وهنقولك المناسبة ليك.</p>
          <WhatsApp href={ASK}>اسألنا على واتساب</WhatsApp>
        </div>
      </section>
    </>
  )
}

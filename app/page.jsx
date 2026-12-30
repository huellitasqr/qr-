import Link from 'next/link'

const categories = [
  {icon:'🐾',title:'Mascotas',desc:'Un QR para ayudar a que vuelvan a casa.',category:'mascota'},
  {icon:'🧳',title:'Equipajes',desc:'Identificá valijas y bolsos con tus datos de contacto.',category:'equipaje'},
  {icon:'🔑',title:'Objetos personales',desc:'Protegé lo que llevás todos los días.',category:'objeto'},
  {icon:'▦',title:'QR personalizados',desc:'Identificá tus objetos con datos de contacto actualizables.',category:'otro'},
  {icon:'✚',title:'Salud',desc:'Identificación de emergencia con privacidad reforzada.'},
  {icon:'♡',title:'Adultos mayores',desc:'Identificación y contacto con personas de confianza.'},
  {icon:'▤',title:'Comercios',desc:'Soluciones QR para productos y negocios.'},
]
export default function Home(){
  return <div className="home click-home">
    <section className="click-hero">
      <div className="hero-copy">
        <h1>Lo importante,<br/>siempre <em>identificado.</em></h1>
        <p>Conectá mascotas, equipajes y objetos con sus dueños a través de un código QR. Activá tu identificación ClickID y mantené sus datos actualizados.</p>
        <div className="hero-actions"><Link className="button primary" href="#activacion">Activar mi QR <span aria-hidden="true">→</span></Link><a className="button secondary" href="#soluciones">Ver soluciones</a></div>
      </div>
      <div className="hero-art" aria-label="Representación ilustrativa de una etiqueta ClickID" role="img">
        <div className="art-ring ring-one"/><div className="art-ring ring-two"/>
        <div className="hero-tag">
          <span className="hero-tag-hole"/>
          <span className="hero-tag-scan"><i/><i/><i/><i/></span>
          <div className="hero-tag-name">Click<span>ID</span></div>
        </div>
        <div className="art-caption">Identificación inteligente</div>
      </div>
    </section>
    <section id="soluciones" className="solutions">
      <div className="section-heading"><h2>Encontrá tu solución</h2><p>Un lugar para gestionar tus identificaciones.</p></div>
      <div className="solution-grid">
        {categories.map(item => item.category ?
          <Link key={item.title} className="solution-card" href='#activacion'>
            <span className="solution-icon" aria-hidden="true">{item.icon}</span>
            <h3>{item.title}</h3><p>{item.desc}</p>
            <span className="solution-action">Cómo activar <span aria-hidden="true">→</span></span>
          </Link> :
          <article key={item.title} className="solution-card future">
            <span className="solution-icon" aria-hidden="true">{item.icon}</span>
            <h3>{item.title}</h3><p>{item.desc}</p>
            <span className="coming-soon">Próximamente</span>
          </article>
        )}
      </div>
    </section>
    <section id="activacion" className="how-it-works">
      <h2>¿Cómo funciona?</h2>
      <div className="how-grid">
        <article><span aria-hidden="true">＋</span><h3>Escaneá tu QR</h3><p>Usá la cámara del celular para escanear tu medallita o etiqueta ClickID.</p></article>
        <article><span aria-hidden="true">▦</span><h3>Activá tu identificación</h3><p>Ingresá a tu cuenta y usá el código privado que recibiste con el producto.</p></article>
        <article><span aria-hidden="true">↗</span><h3>Completá tu perfil</h3><p>Cargá los datos y elegí cuáles compartir. Podés actualizarlos cuando quieras.</p></article>
      </div>
    </section>
  </div>
}

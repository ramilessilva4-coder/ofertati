import Link from "next/link";
import { ArrowRight, BarChart3, BrainCircuit, CheckCircle2, ClipboardCheck, FileSearch, ShieldAlert, Sparkles, Target, TimerReset } from "lucide-react";

export default function HomePage() {
  return (
    <>
      <header className="topbar">
        <div className="container nav">
          <Link href="/" className="brand"><span className="brandmark">O</span> OfertaTI</Link>
          <nav className="navlinks"><a href="#como-funciona">Cómo funciona</a><a href="#funciones">Funciones</a><a href="#planes">Planes</a></nav>
          <div className="navcta"><Link href="/login" className="btn btn-secondary btn-small">Iniciar sesión</Link><Link href="/analisis-gratis" className="btn btn-primary btn-small">Analizar bases <ArrowRight size={15}/></Link></div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <div className="eyebrow"><span className="dot"/> Para empresas de software y servicios TI en Chile</div>
              <h1>Deja de leer bases a ciegas. <span className="gradient">Decide qué licitaciones vale la pena disputar.</span></h1>
              <p className="hero-copy">OfertaTI analiza las bases de licitaciones públicas, detecta requisitos obligatorios, identifica riesgos y contrasta el proceso con las capacidades de tu empresa antes de que inviertas horas preparando una oferta.</p>
              <div className="hero-actions"><Link href="/analisis-gratis" className="btn btn-primary">Analizar bases gratis <ArrowRight size={16}/></Link><a href="#como-funciona" className="btn btn-secondary">Ver cómo funciona</a></div>
              <div className="microproof"><span><CheckCircle2 size={14}/> Sin tarjeta de crédito</span><span><ShieldAlert size={14}/> Hallazgos vinculados al documento</span><span><TimerReset size={14}/> Primera lectura en minutos</span></div>
            </div>

            <div className="mock-wrap" aria-label="Vista previa del análisis de una licitación">
              <div className="mock-glow"/>
              <div className="mock">
                <div className="mock-top"><div className="mock-title">OFERTATI / ANÁLISIS DE OPORTUNIDAD</div><div className="mock-lights"><i/><i/><i/></div></div>
                <div className="mock-kpis">
                  <div className="kpi"><small>COMPATIBILIDAD</small><strong>82<span style={{fontSize:11,color:"#8da5bd"}}>/100</span></strong></div>
                  <div className="kpi"><small>RIESGOS ALTOS</small><strong style={{color:"#ffbd74"}}>02</strong></div>
                  <div className="kpi"><small>REQUISITOS</small><strong>18</strong></div>
                </div>
                <div className="mock-section">
                  <div className="mock-section-head"><b>Resumen de la oportunidad</b><span className="tag">REVISAR</span></div>
                  <div className="mock-row"><b>Desarrollo y mantenimiento de software</b><span>TI / Software</span><span className="tag">Activa</span></div>
                  <div className="mock-row"><span>Experiencia específica en proyectos</span><span>Obligatorio</span><span className="tag tag-orange">Validar</span></div>
                  <div className="mock-row"><span>Garantía de seriedad</span><span>No indicada</span><span className="tag tag-orange">Revisar</span></div>
                  <div className="mock-row"><span>Certificación requerida</span><span>ISO 27001</span><span className="tag">Evidencia</span></div>
                </div>
                <div className="mock-section">
                  <div className="mock-section-head"><b>Riesgos que requieren atención</b><span style={{color:"#93a9bf"}}>2 hallazgos</span></div>
                  <div style={{display:"flex",gap:9,alignItems:"center",fontSize:10,color:"#bacbdd",padding:"7px 0"}}><span style={{width:7,height:7,borderRadius:8,background:"#ffbd74"}}/> Experiencia mínima: falta evidencia en el perfil de empresa</div>
                  <div style={{display:"flex",gap:9,alignItems:"center",fontSize:10,color:"#bacbdd",padding:"7px 0"}}><span style={{width:7,height:7,borderRadius:8,background:"#ff7b84"}}/> Plazo de implementación: confirmar capacidad del equipo</div>
                </div>
                <div style={{fontSize:9,color:"#718aa4",marginTop:13}}>Vista ilustrativa. La evaluación real depende de los documentos y datos aportados.</div>
              </div>
            </div>
          </div>
        </section>

        <section className="section section-muted" id="problema">
          <div className="container">
            <div className="section-head"><div className="eyebrow">El problema no es encontrar una licitación</div><h2>El problema es saber si tu empresa puede competir <span className="gradient">antes de perder tiempo y dinero.</span></h2><p>Una oportunidad puede parecer atractiva hasta que descubres una certificación excluyente, una experiencia mínima que no puedes acreditar o un plazo imposible de cumplir.</p></div>
            <div className="cards">
              <article className="feature-card"><div className="feature-icon"><FileSearch/></div><h3>Lectura manual interminable</h3><p>Las bases suelen repartir exigencias en anexos, formularios, aclaraciones y documentos técnicos. Los puntos críticos se pueden pasar por alto.</p></article>
              <article className="feature-card"><div className="feature-icon"><ShieldAlert/></div><h3>Riesgos descubiertos tarde</h3><p>Un requisito obligatorio no acreditado puede dejar fuera una propuesta después de horas de preparación.</p></article>
              <article className="feature-card"><div className="feature-icon"><Target/></div><h3>Postular sin estrategia</h3><p>Sin comparar lo solicitado con las capacidades reales, es fácil gastar recursos en procesos que no convienen.</p></article>
            </div>
          </div>
        </section>

        <section className="section" id="funciones">
          <div className="container">
            <div className="section-head"><div className="eyebrow">Una decisión mejor informada</div><h2>De las bases a una decisión <span className="gradient">GO / NO-GO.</span></h2><p>OfertaTI convierte documentos extensos en una primera evaluación estructurada para proveedores tecnológicos.</p></div>
            <div className="cards">
              <article className="feature-card"><div className="feature-icon"><BrainCircuit/></div><h3>Análisis de requisitos</h3><p>Separa requisitos obligatorios, criterios deseables y documentos que exige el proceso. Cada hallazgo debe mostrar su evidencia.</p></article>
              <article className="feature-card"><div className="feature-icon"><ShieldAlert/></div><h3>Mapa de riesgos</h3><p>Detecta puntos de exclusión, fechas críticas y antecedentes que la empresa necesita comprobar antes de decidir.</p></article>
              <article className="feature-card"><div className="feature-icon"><BarChart3/></div><h3>Compatibilidad empresarial</h3><p>Contrasta las condiciones de la licitación con servicios y experiencia que el proveedor declara en su perfil.</p></article>
              <article className="feature-card"><div className="feature-icon"><ClipboardCheck/></div><h3>Checklist documental</h3><p>Organiza los documentos requeridos y los antecedentes que faltan para preparar la oferta.</p></article>
              <article className="feature-card"><div className="feature-icon"><Sparkles/></div><h3>Radar de oportunidades TI</h3><p>Explora licitaciones activas de Mercado Público y filtra procesos relacionados con tecnología y software.</p></article>
              <article className="feature-card"><div className="feature-icon"><TimerReset/></div><h3>Menos trabajo repetido</h3><p>Construye un perfil empresarial reutilizable para que los próximos análisis partan de tus capacidades y experiencia.</p></article>
            </div>
          </div>
        </section>

        <section className="section section-muted" id="como-funciona">
          <div className="container">
            <div className="section-head"><div className="eyebrow">Simple de probar</div><h2>Una primera respuesta antes de preparar la oferta.</h2><p>Empieza con un documento real. Sin demo comercial ni reunión obligatoria.</p></div>
            <div className="how-grid">
              <div className="how-step"><div className="step-num">PASO 01</div><h3>Sube las bases</h3><p>Adjunta el PDF de la licitación o pega el texto disponible.</p></div>
              <div className="how-step"><div className="step-num">PASO 02</div><h3>Describe tu empresa</h3><p>Indica los servicios y la experiencia que puedes acreditar.</p></div>
              <div className="how-step"><div className="step-num">PASO 03</div><h3>Revisa el diagnóstico</h3><p>Obtén compatibilidad, requisitos, riesgos y fechas identificadas.</p></div>
              <div className="how-step"><div className="step-num">PASO 04</div><h3>Decide con criterio</h3><p>Verifica los hallazgos en la fuente oficial y define si conviene avanzar.</p></div>
            </div>
          </div>
        </section>

        <section className="section" id="planes">
          <div className="container">
            <div className="section-head"><div className="eyebrow">Precios objetivo para el piloto</div><h2>Paga por una mejor decisión, no por más pantallas.</h2><p>Estos valores son hipótesis comerciales para validar. La versión piloto permite analizar bases, guardar el perfil y conservar informes; el radar depende de activar el ticket oficial. No hay cobros ni suscripciones habilitadas.</p></div>
            <div className="pricing">
              <div className="price-card"><div className="price-label">SOLO</div><div className="price">1,5 UF <small>/ mes</small></div><div className="price-desc">Para un proveedor que analiza procesos por cuenta propia.</div><ul><li>Perfil de empresa</li><li>Análisis de bases por PDF o texto</li><li>Checklist y mapa de riesgos</li><li>Perfil reutilizable de empresa</li><li>Historial privado de informes</li></ul><Link href="/analisis-gratis" className="btn btn-secondary">Probar gratis</Link></div>
              <div className="price-card featured"><div className="price-label">PROFESSIONAL · RECOMENDADO</div><div className="price">3 UF <small>/ mes</small></div><div className="price-desc">Precio objetivo para proveedores TI con uso frecuente.</div><ul><li>Todo lo incluido en Solo</li><li>Radar de oportunidades TI</li><li>Radar de oportunidades TI (con API activa)</li><li>Contraste con perfil de empresa</li><li>Seguimiento y exportaciones: siguiente etapa</li></ul><Link href="/analisis-gratis" className="btn btn-primary">Analizar bases</Link></div>
              <div className="price-card"><div className="price-label">BUSINESS</div><div className="price">6 UF <small>/ mes</small></div><div className="price-desc">Precio objetivo para equipos de propuestas.</div><ul><li>Todo lo incluido en Professional</li><li>Acceso multiusuario: siguiente etapa</li><li>Perfiles de empresa múltiples: siguiente etapa</li><li>Seguimiento compartido: siguiente etapa</li><li>Flujos de aprobación: siguiente etapa</li></ul><Link href="/login" className="btn btn-secondary">Solicitar acceso piloto</Link></div>
            </div>
          </div>
        </section>

        <section className="section section-muted">
          <div className="container"><div className="cta-band"><div><h2>Antes de preparar otra propuesta, analiza si conviene.</h2><p>Sube una licitación real y recibe una primera lectura de requisitos, riesgos y compatibilidad. OfertaTI es una herramienta de apoyo; no garantiza adjudicaciones ni sustituye la revisión profesional de las bases.</p></div><Link href="/analisis-gratis" className="btn btn-primary">Analizar gratis <ArrowRight size={16}/></Link></div></div>
        </section>
      </main>

      <footer className="footer"><div className="container footer-inner"><div>© {new Date().getFullYear()} OfertaTI · Plataforma independiente para proveedores TI en Chile.</div><div className="footer-links"><Link href="/privacidad">Privacidad</Link><Link href="/terminos">Términos</Link><a href="https://www.chilecompra.cl/api/" target="_blank" rel="noreferrer">Fuente oficial: ChileCompra</a></div></div></footer>
    </>
  );
}

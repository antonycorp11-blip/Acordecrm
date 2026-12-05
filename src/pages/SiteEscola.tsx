import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, MapPin, Menu, Music2, Phone, X } from 'lucide-react';
import './site-escola.css';
import { ehDominioDoSite } from './siteConfig';

// Número localizado no código do CRM. Preencha quando o WhatsApp comercial estiver definido.
export const WHATSAPP_ESCOLA = '';
const TEXTO_WHATSAPP = 'Olá! Vim pelo site e quero minha aula gratuita no Studio Acorde.';
const HORARIOS_OUTROS_DIAS = 'Consulte os demais dias pelo WhatsApp.';
const whatsappLink = `https://wa.me/${WHATSAPP_ESCOLA}?text=${encodeURIComponent(TEXTO_WHATSAPP)}`;

const cursos = [
  ['Bateria', 'curso-bateria.webp', 'Pulso, coordenação e grooves brasileiros.'],
  ['Violão', 'curso-violao.webp', 'Acordes, levadas e canções que você escolhe.'],
  ['Guitarra', 'curso-guitarra.webp', 'Riffs, escalas e timbres para criar seu som.'],
  ['Teclado e piano', 'curso-piano.webp', 'Harmonia, leitura e independência das mãos.'],
  ['Baixo', 'curso-baixo.webp', 'Fundamentos do groove e da linha de baixo.'],
  ['Ukulelê', 'curso-ukulele.webp', 'Acordes e ritmos para tocar suas músicas.'],
  ['Canto e técnica vocal', 'curso-tecnica.webp', 'Respiração, afinação e cuidado com a voz.'],
  ['Musicalização infantil', 'curso-infantil.webp', 'Ritmo, escuta e música para descobrir brincando.'],
];

function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { node.classList.add('is-visible'); observer.disconnect(); }
    }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`site-reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

export default function SiteEscola() {
  const [menuAberto, setMenuAberto] = useState(false);
  const [videoVisivel, setVideoVisivel] = useState(false);
  const videoRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = videoRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setVideoVisivel(true); observer.disconnect(); } });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const fecharMenu = () => setMenuAberto(false);

  return <main className="site-escola">
    <header className="site-header">
      <a className="site-brand" href="#inicio" aria-label="Studio Acorde, início"><img src="/site/marca-laranja.webp" alt="Studio Acorde" /></a>
      <button className="site-menu-toggle" aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'} onClick={() => setMenuAberto(!menuAberto)}>{menuAberto ? <X /> : <Menu />}</button>
      <nav className={menuAberto ? 'site-nav is-open' : 'site-nav'}>
        <a href="#aulas" onClick={fecharMenu}>Aulas</a><a href="#cursos" onClick={fecharMenu}>Instrumentos</a><a href="#visite" onClick={fecharMenu}>Onde estamos</a>
        <a className="site-nav-cta" href={whatsappLink} target="_blank" rel="noreferrer">Agendar aula gratuita <ArrowRight size={16} /></a>
      </nav>
    </header>

    <section className="site-hero" id="inicio">
      <div className="site-hero-copy"><div className="site-eyebrow"><span /> Escola de música em Cuiabá</div>
        <h1>Sua música<br /><em>começa aqui.</em></h1>
        <p>Aprenda tocando as músicas que você ama. Aulas individuais, acolhedoras e feitas para o seu ritmo.</p>
        <a className="site-button" href={whatsappLink} target="_blank" rel="noreferrer">Quero minha aula gratuita <ArrowRight size={19} /></a>
        <div className="site-hero-note"><Music2 size={17} /> Primeiro encontro gratuito, sem compromisso</div>
      </div>
      <div className="site-hero-media" ref={videoRef}>
        <div className="site-video-frame site-video-desktop">{videoVisivel && <video autoPlay muted loop playsInline poster="/site/marca-desktop-poster.webp"><source src="/site/marca-desktop.mp4" type="video/mp4" /></video>}</div>
        <div className="site-video-frame site-video-mobile">{videoVisivel && <video autoPlay muted loop playsInline poster="/site/marca-mobile-poster.webp"><source src="/site/marca-mobile.mp4" type="video/mp4" /></video>}</div>
        <div className="site-stamp">TOQUE<br />DO SEU<br />JEITO</div>
      </div>
      <a className="site-scroll" href="#aulas"><ArrowDown size={17} /> Conheça a escola</a>
    </section>

    <div className="site-marquee" aria-label="Cursos de música"><div>{['Bateria','Violão','Guitarra','Piano','Baixo','Ukulelê','Canto','Musicalização'].map((x,i)=><span key={i}>{x}<i>✳</i></span>)}</div><div aria-hidden="true">{['Bateria','Violão','Guitarra','Piano','Baixo','Ukulelê','Canto','Musicalização'].map((x,i)=><span key={i}>{x}<i>✳</i></span>)}</div></div>

    <section className="site-how" id="aulas"><Reveal><div className="site-eyebrow">01 / O seu caminho</div><h2>Aprender música<br /><em>pode ser leve.</em></h2></Reveal>
      <div className="site-how-grid">
        {[
          ['01','Aula individual','Acompanhamento só seu, uma vez por semana, com 50 a 60 minutos.'],
          ['02','Do seu jeito','Você escolhe as músicas. A prática vem junto com teoria musical, incluída no curso.'],
          ['03','Tudo pronto','A escola empresta o instrumento durante a aula e tem estrutura preparada para receber você.'],
        ].map(([n,t,d],i)=><Reveal delay={i*100} key={n}><article className="site-how-card"><span>{n}</span><h3>{t}</h3><p>{d}</p><div className="site-card-note"><Music2 size={17}/><span>{i===0?'Seu tempo, seu pulso':i===1?'Ouvido e harmonia':'Espaço para experimentar'}</span></div></article></Reveal>)}
      </div>
    </section>

    <section className="site-courses" id="cursos"><div className="site-courses-heading"><Reveal><div className="site-eyebrow">02 / Encontre seu som</div><h2>Qual instrumento<br /><em>chama por você?</em></h2></Reveal><p>Comece pelo que desperta sua curiosidade. A gente acompanha os primeiros acordes e os próximos passos.</p></div>
      <div className="site-course-grid">{cursos.map(([nome,imagem,desc],i)=><Reveal delay={(i%4)*70} key={nome}><a href={whatsappLink} className="site-course-card" target="_blank" rel="noreferrer"><div className="site-course-art"><img src={`/site/${imagem}`} alt={`Arte do curso de ${nome}`} loading="lazy" /></div><div className="site-course-info"><span>CURSO</span><h3>{nome}</h3><p>{desc}</p><ArrowRight className="site-course-arrow" size={20}/></div></a></Reveal>)}</div>
    </section>

    <section className="site-free"><Reveal className="site-free-inner"><div><div className="site-eyebrow">03 / Primeiro passo</div><h2>Trinta minutos.<br /><em>Uma nova descoberta.</em></h2><p>Conheça a escola, experimente o instrumento e converse com a gente. Sua aula gratuita é simples assim:</p></div>
      <ol className="site-steps"><li><b>01</b><span><strong>Chama a gente</strong><small>Conte qual instrumento você quer conhecer.</small></span></li><li><b>02</b><span><strong>Marca um horário</strong><small>Combinamos o melhor momento para sua visita.</small></span></li><li><b>03</b><span><strong>Vem tocar</strong><small>São 30 minutos para sentir a música de perto.</small></span></li></ol>
      <a className="site-button site-button-light" href={whatsappLink} target="_blank" rel="noreferrer">Marcar minha aula gratuita <ArrowRight size={19}/></a>
    </Reveal></section>

    <section className="site-visit" id="visite"><Reveal><div className="site-eyebrow">04 / Venha conhecer</div><h2>A música mora<br /><em>no Pedra 90.</em></h2></Reveal><div className="site-visit-card"><div className="site-pin"><MapPin size={24}/></div><div><h3>Studio Acorde</h3><p>Av. Newton Rabello de Castro<br />Pedra 90, Cuiabá – MT<br />CEP 78099-005</p><p className="site-landmark">Em cima da Drogaria Ultra Popular, de frente à Igreja Assembleia de Deus.</p><div className="site-hours"><span>SEXTA-FEIRA</span><strong>8h às 22h</strong><small>{HORARIOS_OUTROS_DIAS}</small></div><a className="site-map-link" href="https://maps.app.goo.gl/CxSPyE3inDZNsJDWA" target="_blank" rel="noreferrer">Como chegar <ArrowRight size={17}/></a></div></div></section>

    <footer className="site-footer"><a href="#inicio" className="site-footer-logo"><img src="/site/marca-branca.webp" alt="Studio Acorde"/></a><p>Um espaço para descobrir e viver a música.</p><div className="site-footer-links"><a href="https://www.instagram.com/studioacorde/" target="_blank" rel="noreferrer">Instagram</a><a href={whatsappLink} target="_blank" rel="noreferrer"><Phone size={15}/> WhatsApp</a><a href="/login">Já sou cliente</a><a href="/privacidade">Privacidade</a></div><small>Studio Acorde · Cuiabá, Mato Grosso</small></footer>
  </main>;
}

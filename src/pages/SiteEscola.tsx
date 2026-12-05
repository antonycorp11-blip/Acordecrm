import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Clock3, Instagram, MapPin, Menu, X } from 'lucide-react';
import {
  motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion,
  useScroll, useSpring, useTransform, useVelocity,
} from 'motion/react';
import { HORARIOS_OUTROS_DIAS, INSTAGRAM_ESCOLA, MAPA_ESCOLA, linkAgendar } from './siteConfig';
import './site-escola.css';

const navegacao = [
  ['#aulas', 'Como funciona'],
  ['#cursos', 'Instrumentos'],
  ['#visite', 'Onde estamos'],
];

const cursos = [
  { nome: 'Bateria', imagem: 'bateria', tema: 'Pulso e coordenação', descricao: 'Aprenda a manter o tempo e a coordenar mãos e pés. Experimente viradas e levadas de rock, pop e ritmos brasileiros.' },
  { nome: 'Violão', imagem: 'violao', tema: 'Acordes e levadas', descricao: 'Toque as músicas que você gosta enquanto aprende acordes, batidas e dedilhados para acompanhar uma canção.' },
  { nome: 'Guitarra', imagem: 'guitarra', tema: 'Riffs e expressão', descricao: 'Aprenda riffs, explore escalas e timbres e experimente técnicas como bend e vibrato no seu repertório.' },
  { nome: 'Teclado e piano', imagem: 'piano', tema: 'Melodia e harmonia', descricao: 'Aprenda a combinar melodias e acordes, desenvolva a independência das mãos e pratique a leitura musical.' },
  { nome: 'Baixo', imagem: 'baixo', tema: 'Groove e linha de baixo', descricao: 'Descubra como o baixo liga o ritmo à harmonia e aprenda a criar linhas que conversam com a bateria.' },
  { nome: 'Ukulelê', imagem: 'ukulele', tema: 'Ritmos e canções', descricao: 'Experimente os primeiros acordes e aprenda batidas e dedilhados para acompanhar as suas canções favoritas.' },
  { nome: 'Canto e técnica vocal', imagem: 'tecnica', tema: 'Afinação e respiração', descricao: 'Trabalhe respiração, afinação e interpretação com exercícios e canções que ajudam você a conhecer a própria voz.' },
  { nome: 'Musicalização infantil', imagem: 'infantil', tema: 'Escuta e descobertas', descricao: 'As crianças descobrem o pulso, os timbres e a diferença entre sons graves e agudos com jogos, movimento e instrumentos.' },
];

const passos = [
  ['Experimente', 'Na primeira aula, conheça o professor e experimente o instrumento por 30 minutos.'],
  ['Monte seu repertório', 'Traga as músicas de que você gosta. Elas ajudam a guiar o que você vai aprender.'],
  ['Pratique com apoio', 'As aulas são individuais e semanais, com 50 a 60 minutos. O instrumento fica à sua disposição durante a aula.'],
  ['Entenda o que toca', 'A teoria está incluída. Ritmo, melodia e acordes ganham sentido nas músicas que você pratica.'],
];

const ease = [0.22, 1, 0.36, 1] as const;
const mola = { stiffness: 220, damping: 23, mass: 0.55 };

function Revelar({ children, className, atraso = 0 }: { children: ReactNode; className?: string; atraso?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const visivel = useInView(ref, { once: true, amount: 0.14 });
  const reduzir = useReducedMotion();

  return (
    <motion.div ref={ref} className={className} initial={reduzir ? false : { opacity: 0, y: 24 }}
      animate={visivel || reduzir ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: reduzir ? 0 : 0.65, delay: reduzir ? 0 : atraso, ease }}>
      {children}
    </motion.div>
  );
}

function Agendar({ children, claro = false, magnetico = false }: { children: ReactNode; claro?: boolean; magnetico?: boolean }) {
  const reduzir = useReducedMotion();
  const x = useSpring(0, mola);
  const y = useSpring(0, mola);

  function mover(evento: PointerEvent<HTMLSpanElement>) {
    if (!magnetico || reduzir || evento.pointerType !== 'mouse') return;
    const caixa = evento.currentTarget.getBoundingClientRect();
    x.set((evento.clientX - caixa.left - caixa.width / 2) * 0.14);
    y.set((evento.clientY - caixa.top - caixa.height / 2) * 0.24);
  }

  return (
    <span className="site-agendar" onPointerMove={mover} onPointerLeave={() => { x.set(0); y.set(0); }}>
      <motion.a className={`site-button ${claro ? 'site-button-light' : ''}`} href={linkAgendar()}
        style={magnetico && !reduzir ? { x, y } : undefined}>
        {children}<ArrowUpRight size={20} aria-hidden="true" />
      </motion.a>
    </span>
  );
}

function Cabecalho() {
  const menu = useRef<HTMLDialogElement>(null);
  const [compacto, setCompacto] = useState(() => window.scrollY > 32);
  const [aberto, setAberto] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', valor => {
    const encolher = valor > 32;
    if (encolher !== compacto) setCompacto(encolher);
  });

  return (
    <header className={`site-header ${compacto ? 'site-header-compact' : ''}`}>
      <div className="site-shell site-header-inner">
        <a href="#inicio" className="site-brand" aria-label="Studio Acorde, início">
          <img src="/site/marca-branca.webp" width="1000" height="155" alt="" />
        </a>
        <nav className="site-nav" aria-label="Navegação principal">
          {navegacao.map(([href, nome]) => <a key={href} href={href}>{nome}</a>)}
        </nav>
        <a className="site-header-cta" href={linkAgendar()}>Aula gratuita <ArrowUpRight size={16} aria-hidden="true" /></a>
        <button className="site-round site-menu-toggle" type="button" aria-label="Abrir menu"
          aria-controls="site-menu" aria-expanded={aberto} onClick={() => { menu.current?.showModal(); setAberto(true); }}>
          <Menu size={23} aria-hidden="true" />
        </button>
      </div>
      <dialog ref={menu} id="site-menu" className="site-menu" aria-label="Menu" onClose={() => setAberto(false)}>
        <div className="site-menu-top">
          <img className="site-brand-img" src="/site/marca-branca.webp" width="1000" height="155" alt="Studio Acorde" />
          <button className="site-round" type="button" aria-label="Fechar menu" autoFocus onClick={() => menu.current?.close()}>
            <X size={24} aria-hidden="true" />
          </button>
        </div>
        <nav className="site-menu-links" aria-label="Navegação no celular">
          {navegacao.map(([href, nome]) => (
            <a key={href} href={href} onClick={() => menu.current?.close()}>{nome}<ArrowUpRight size={24} aria-hidden="true" /></a>
          ))}
        </nav>
        <Agendar>Agendar aula gratuita</Agendar>
      </dialog>
    </header>
  );
}

function ArteHero({ ativa }: { ativa: boolean }) {
  return (
    <div className={`site-hero-art ${ativa ? 'site-hero-art-active' : ''}`} aria-hidden="true">
      <span className="site-art-orbit" />
      <div className="site-art-disc">
        <span className="site-art-groove" />
        <span className="site-art-groove" />
        <span className="site-art-groove" />
        <span className="site-art-groove" />
        <span className="site-art-label">
          <img src="/site/marca-icone-branco.webp" width="1000" height="1002" loading="lazy" alt="" />
        </span>
      </div>
      <svg className="site-art-staff" width="640" height="420" viewBox="0 0 640 420" fill="none">
        {Array.from({ length: 5 }, (_, i) => (
          <path key={i} transform={`translate(0 ${i * 10})`} d="M-12 314C91 321 106 236 208 241S330 305 418 237 545 122 653 134" />
        ))}
      </svg>
      <span className="site-art-dot site-art-dot-warm" />
      <span className="site-art-dot site-art-dot-light" />
      <span className="site-art-pulse">
        <svg width="32" height="20" viewBox="0 0 32 20" fill="none">
          <path d="M1 10h6l4-7 5 14 5-11 4 4h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const visivel = useInView(ref, { initial: true });
  const x = useSpring(0, mola);
  const y = useSpring(0, mola);
  const arteY = useTransform(() => y.get() + scrollYProgress.get() * 92);
  const marcaX = useTransform(x, valor => -valor * 0.65);
  const marcaY = useTransform(() => scrollYProgress.get() * 165 - y.get() * 0.8);

  function moverArte(evento: PointerEvent<HTMLElement>) {
    if (reduzir || evento.pointerType !== 'mouse') return;
    const caixa = evento.currentTarget.getBoundingClientRect();
    x.set((evento.clientX - caixa.left - caixa.width / 2) * 0.054);
    y.set((evento.clientY - caixa.top - caixa.height / 2) * 0.062);
  }

  return (
    <section className="site-hero" id="inicio" aria-labelledby="site-titulo" ref={ref}
      onPointerMove={moverArte} onPointerLeave={() => { x.set(0); y.set(0); }}>
      <motion.img className="site-hero-watermark" src="/site/marca-icone-branco.webp" width="1000" height="1002"
        alt="" loading="lazy" style={reduzir ? undefined : { x: marcaX, y: marcaY }} />
      <div className="site-shell site-hero-grid">
        <div className="site-hero-copy">
          <div className="site-kicker site-hero-intro">Escola de música em Cuiabá</div>
          <h1 id="site-titulo" aria-label="Sua música começa aqui.">
            {['Sua música', 'começa aqui.'].map((linha, i) => (
              <span className={`site-hero-line ${i ? 'site-accent' : ''}`} aria-hidden="true" key={linha}>
                {linha.split(' ').map((palavra, j) => (
                  <span className="site-word-mask" key={palavra}>
                    <motion.span initial={reduzir ? false : { y: '115%' }} animate={{ y: '0%' }}
                      transition={{ duration: reduzir ? 0 : 0.82, delay: reduzir ? 0 : 0.08 + (i * 2 + j) * 0.11, ease }}>
                      {palavra}
                    </motion.span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <div className="site-hero-action">
            <p>Toque as músicas que você ama. Aulas individuais no Pedra 90, do primeiro acorde ao seu próximo desafio.</p>
            <Agendar magnetico>Quero minha aula gratuita</Agendar>
          </div>
        </div>
        <motion.div className="site-hero-visual" style={reduzir ? undefined : { x, y: arteY }}>
          <ArteHero ativa={visivel && !reduzir} />
        </motion.div>
      </div>
      <div className={`site-shell site-hero-bottom ${visivel ? 'site-hero-bottom-active' : ''}`}>
        <a href="#aulas"><span className="site-round"><ArrowDown size={18} aria-hidden="true" /></span>Conheça a escola</a>
      </div>
    </section>
  );
}

const frases = [
  ['Violão', 'Bateria', 'Guitarra', 'Piano', 'Baixo', 'Ukulelê', 'Canto', 'Musicalização infantil'],
  ['Aulas individuais', 'Teoria incluída', 'Instrumento emprestado durante a aula'],
];

function Faixas() {
  const ref = useRef<HTMLDivElement>(null);
  const visivel = useInView(ref);
  const reduzir = useReducedMotion();
  const { scrollY } = useScroll();
  const velocidade = useVelocity(scrollY);
  const ritmo = useSpring(useTransform(velocidade, valor => 1 + Math.min(Math.abs(valor) / 850, 2)), { damping: 27, stiffness: 150 });
  useMotionValueEvent(ritmo, 'change', valor => {
    if (!visivel || reduzir) return;
    ref.current?.querySelectorAll('.site-ticker-track').forEach(faixa => {
      faixa.getAnimations?.().forEach(animacao => animacao.updatePlaybackRate?.(valor));
    });
  });

  return (
    <div ref={ref} className={`site-ticker ${visivel ? 'site-ticker-active' : ''}`} aria-label="Instrumentos e tipos de aula">
      {frases.map(linha => (
        <div className="site-ticker-row" key={linha[0]}>
          <div className="site-ticker-track">
            {[0, 1, 2, 3].map(copia => (
              <ul key={copia} aria-hidden={copia !== 0 || undefined}>
                {linha.map(frase => <li key={frase}>{frase}<span aria-hidden="true" /></li>)}
              </ul>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ComoFunciona() {
  const ref = useRef<HTMLOListElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 88%', 'end 55%'] });
  const progresso = useSpring(scrollYProgress, { stiffness: 150, damping: 36 });

  return (
    <section className="site-how site-section" id="aulas" aria-labelledby="site-titulo-aulas">
      <div className="site-shell">
        <Revelar className="site-split-heading">
          <div>
            <div className="site-kicker">Como funciona</div>
            <h2 id="site-titulo-aulas">Da primeira nota<br />ao seu <em>repertório.</em></h2>
          </div>
          <p>Aprender música fica mais gostoso quando você reconhece o que está tocando.</p>
        </Revelar>
        <ol className="site-timeline" ref={ref}>
          {passos.map(([titulo, descricao], i) => (
            <li key={titulo}>
              <Revelar atraso={i * 0.09}>
                <span className="site-step-number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>{titulo}</h3>
                <p>{descricao}</p>
              </Revelar>
            </li>
          ))}
          <li className="site-timeline-line" aria-hidden="true">
            <motion.span className="site-timeline-x" style={{ scaleX: reduzir ? 1 : progresso }} />
            <motion.span className="site-timeline-y" style={{ scaleY: reduzir ? 1 : progresso }} />
          </li>
        </ol>
      </div>
    </section>
  );
}

type Curso = typeof cursos[number];

function CardCurso({ curso, abrir }: { curso: Curso; abrir: () => void }) {
  const reduzir = useReducedMotion();
  const rotateX = useSpring(0, mola);
  const rotateY = useSpring(0, mola);

  function inclinar(evento: PointerEvent<HTMLDivElement>) {
    if (reduzir || evento.pointerType !== 'mouse' || evento.buttons) return;
    const caixa = evento.currentTarget.getBoundingClientRect();
    rotateX.set((0.5 - (evento.clientY - caixa.top) / caixa.height) * 11);
    rotateY.set(((evento.clientX - caixa.left) / caixa.width - 0.5) * 11);
  }

  return (
    <div className="site-course-perspective" onPointerMove={inclinar}
      onPointerLeave={() => { rotateX.set(0); rotateY.set(0); }}>
      <motion.button className="site-course-card" type="button" aria-haspopup="dialog" onClick={abrir}
        style={reduzir ? undefined : { rotateX, rotateY }}>
        <span className="site-course-art"><img src={`/site/curso-${curso.imagem}.webp`} width="675" height="1200" loading="lazy" decoding="async" alt="" draggable={false} /></span>
        <span className="site-course-copy">
          <span><strong>{curso.nome}</strong><small>{curso.tema}</small></span>
          <span className="site-round"><ArrowUpRight size={19} aria-hidden="true" /></span>
        </span>
      </motion.button>
    </div>
  );
}

function Instrumentos() {
  const trilho = useRef<HTMLUListElement>(null);
  const painel = useRef<HTMLDialogElement>(null);
  const arraste = useRef({ x: 0, scroll: 0, ativo: false, moveu: false });
  const [curso, setCurso] = useState<Curso | null>(null);
  const [bordas, setBordas] = useState({ inicio: true, fim: false });
  const reduzir = useReducedMotion();

  function atualizarBordas() {
    const lista = trilho.current;
    if (!lista) return;
    const inicio = lista.scrollLeft <= 2;
    const fim = lista.scrollLeft + lista.clientWidth >= lista.scrollWidth - 2;
    setBordas(anterior => anterior.inicio === inicio && anterior.fim === fim ? anterior : { inicio, fim });
  }

  useEffect(() => {
    const lista = trilho.current;
    if (!lista) return;
    const observar = new ResizeObserver(atualizarBordas);
    observar.observe(lista);
    return () => observar.disconnect();
  }, []);

  function avancar(direcao: number) {
    const lista = trilho.current;
    const primeiro = lista?.firstElementChild;
    const segundo = primeiro?.nextElementSibling;
    if (!lista || !primeiro || !segundo) return;
    const distancia = segundo.getBoundingClientRect().left - primeiro.getBoundingClientRect().left;
    lista.scrollBy({ left: distancia * direcao, behavior: reduzir ? 'auto' : 'smooth' });
  }

  function pressionar(evento: PointerEvent<HTMLUListElement>) {
    arraste.current = { x: evento.clientX, scroll: evento.currentTarget.scrollLeft, ativo: evento.pointerType === 'mouse' && evento.button === 0, moveu: false };
  }

  function arrastar(evento: PointerEvent<HTMLUListElement>) {
    const estado = arraste.current;
    if (!estado.ativo || !evento.buttons) return;
    const dx = evento.clientX - estado.x;
    if (!estado.moveu && Math.abs(dx) < 7) return;
    const lista = evento.currentTarget;
    if (!estado.moveu) {
      estado.moveu = true;
      lista.setPointerCapture(evento.pointerId);
      lista.classList.add('site-course-dragging');
    }
    lista.scrollLeft = estado.scroll - dx;
  }

  function soltar(evento: PointerEvent<HTMLUListElement>) {
    arraste.current.ativo = false;
    evento.currentTarget.classList.remove('site-course-dragging');
  }

  return (
    <section className="site-courses site-section" id="cursos" aria-labelledby="site-titulo-cursos">
      <div className="site-shell">
        <Revelar className="site-course-heading">
          <div>
            <div className="site-kicker">Instrumentos e voz</div>
            <h2 id="site-titulo-cursos">Encontre <em>seu som.</em></h2>
            <p>Deslize para explorar e abra um curso para descobrir o que você pode aprender.</p>
          </div>
          <div className="site-carousel-controls" aria-label="Controles do carrossel">
            <button type="button" className="site-round" aria-label="Curso anterior" disabled={bordas.inicio} onClick={() => avancar(-1)}><ArrowLeft size={21} /></button>
            <button type="button" className="site-round" aria-label="Próximo curso" disabled={bordas.fim} onClick={() => avancar(1)}><ArrowRight size={21} /></button>
          </div>
        </Revelar>
        <Revelar className="site-carousel-window">
          <ul ref={trilho} className="site-course-track" onScroll={atualizarBordas}
            onPointerDown={pressionar} onPointerMove={arrastar} onPointerUp={soltar} onPointerCancel={soltar} onLostPointerCapture={soltar}
            onClickCapture={evento => {
              if (arraste.current.moveu && evento.detail) { evento.preventDefault(); evento.stopPropagation(); }
              arraste.current.moveu = false;
            }}>
            {cursos.map(item => (
              <li key={item.imagem}>
                <CardCurso curso={item} abrir={() => { setCurso(item); painel.current?.showModal(); }} />
              </li>
            ))}
          </ul>
        </Revelar>
      </div>
      <dialog ref={painel} className="site-course-dialog" aria-labelledby="site-curso-titulo"
        onClick={evento => { if (evento.target === evento.currentTarget) painel.current?.close(); }}>
        <div className="site-course-panel">
          <button type="button" className="site-round site-panel-close" aria-label="Fechar detalhes do curso"
            autoFocus onClick={() => painel.current?.close()}><X size={22} aria-hidden="true" /></button>
          {curso && <>
            <span className="site-kicker">{curso.tema}</span>
            <h2 id="site-curso-titulo">{curso.nome}</h2>
            <p>{curso.descricao}</p>
            <Agendar>Agendar aula gratuita</Agendar>
          </>}
        </div>
      </dialog>
    </section>
  );
}

function AulaGratuita() {
  const ref = useRef<HTMLElement>(null);
  const visivel = useInView(ref);

  return (
    <section ref={ref} className="site-free site-section" aria-labelledby="site-titulo-gratuita">
      <div className={`site-waves ${visivel ? 'site-waves-active' : ''}`} aria-hidden="true"><span /><span /><span /><span /></div>
      <Revelar className="site-shell site-free-copy">
        <div className="site-kicker">Sua primeira aula é gratuita</div>
        <h2 id="site-titulo-gratuita">Que tal <em>tocar?</em></h2>
        <p>Em 30 minutos, você conhece a escola, conversa com o professor e põe a mão no instrumento. Vem experimentar.</p>
        <Agendar claro>Quero minha aula gratuita</Agendar>
      </Revelar>
    </section>
  );
}

function OndeEstamos() {
  return (
    <section className="site-visit site-section" id="visite" aria-labelledby="site-titulo-visite">
      <div className="site-shell site-visit-grid">
        <Revelar>
          <div className="site-kicker">Onde estamos</div>
          <h2 id="site-titulo-visite">A música mora<br />no <em>Pedra 90.</em></h2>
          <div className="site-visit-pin" aria-hidden="true"><MapPin size={45} strokeWidth={1.5} /></div>
        </Revelar>
        <Revelar atraso={0.12} className="site-visit-card">
          <address>
            <strong>Studio Acorde</strong>
            <p>Av. Newton Rabello de Castro<br />Pedra 90, Cuiabá – MT · 78099-005</p>
            <p>Em cima da Drogaria Ultra Popular, de frente à Igreja Assembleia de Deus.</p>
          </address>
          <div className="site-hours">
            <Clock3 size={19} aria-hidden="true" />
            <div><strong>Segunda a sexta, das 8h às 22h</strong><p>{HORARIOS_OUTROS_DIAS}</p></div>
          </div>
          <a className="site-button" href={MAPA_ESCOLA} target="_blank" rel="noreferrer">Como chegar <ArrowUpRight size={20} aria-hidden="true" /></a>
        </Revelar>
      </div>
    </section>
  );
}

function Rodape() {
  return (
    <footer className="site-footer">
      <Revelar className="site-shell site-footer-inner">
        <div>
          <a href="#inicio" className="site-brand"><img src="/site/marca-branca.webp" alt="Studio Acorde, voltar ao início" width="1000" height="155" loading="lazy" /></a>
          <p>Escola de música no Pedra 90, Cuiabá.</p>
        </div>
        <nav aria-label="Links do rodapé">
          <a href={INSTAGRAM_ESCOLA} target="_blank" rel="noreferrer"><Instagram size={16} aria-hidden="true" /> Instagram <ArrowUpRight size={14} aria-hidden="true" /></a>
          <a href="/login">Já sou cliente <ArrowUpRight size={14} aria-hidden="true" /></a>
          <a href="/privacidade">Privacidade <ArrowUpRight size={14} aria-hidden="true" /></a>
        </nav>
      </Revelar>
    </footer>
  );
}

export default function SiteEscola() {
  return (
    <div className="site-escola">
      <a className="site-skip" href="#conteudo">Ir para o conteúdo</a>
      <Cabecalho />
      <main id="conteudo" tabIndex={-1}>
        <Hero />
        <Faixas />
        <ComoFunciona />
        <Instrumentos />
        <AulaGratuita />
        <OndeEstamos />
      </main>
      <Rodape />
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { MessageCircle, Check, Copy, Download, Pencil, RotateCcw, Search, BellRing, Upload, ChevronDown, Target, Plus, Inbox } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { toast } from 'sonner';
import { apiFetch } from '../services/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { DivulgacaoDoDia } from '../components/DivulgacaoDoDia';
import { useCrmTheme } from '../components/layout/MainLayout';
import '../styles/area-app.css';
import './Remarketing.css';

// Remarketing para tablet e PC: abas no topo, lista à esquerda e mensagem à direita
// (no celular/tablet em pé a mensagem fica em cima). Um toque no verde abre o WhatsApp
// com a mensagem pronta; o envio é sempre manual, um por um.

type Aba = 'missao' | 'aviso_asaas' | 'campanha_indicacao' | 'aula_marcada' | 'em_atendimento' | 'ex_alunos' | 'sem_interesse';
type Grupo = Exclude<Aba, 'missao'>;
type Modelo = { titulo: string; texto: string };

const ABAS: { id: Aba; titulo: string; descricao: string }[] = [
  { id: 'missao', titulo: 'Missão do dia', descricao: 'Sem resposta, tente novamente depois de 3 dias. São até 2 tentativas por número.' },
  { id: 'aviso_asaas', titulo: 'Aviso: cobrança Asaas', descricao: 'Alunos ativos com mensalidade em aberto daqui para frente (ou o responsável, quando há). O check vale só no mês: no mês seguinte a lista volta inteira para você avisar de novo.' },
  { id: 'campanha_indicacao', titulo: 'Campanha: Indicação', descricao: 'Só alunos ativos (ou o responsável, quando o aluno é menor). A cada indicado que se matricular, o aluno ganha R$ 15 de desconto na mensalidade. Cada um recebe uma vez: o check verde fica salvo.' },
  { id: 'aula_marcada', titulo: 'Fez aula, não fechou', descricao: 'Marcaram aula experimental e não se matricularam.' },
  { id: 'em_atendimento', titulo: 'Conversou e sumiu', descricao: 'Chamaram, mas pararam de responder há mais de 2 dias.' },
  { id: 'ex_alunos', titulo: 'Ex-alunos', descricao: 'Saíram da escola e não têm dívida.' },
  { id: 'sem_interesse', titulo: 'Disseram não', descricao: 'Marcados como sem interesse.' }
];

// {saudacao} = Bom dia / Boa tarde / Boa noite · {nome} = primeiro nome · {instrumento}
const MODELOS: Record<string, Modelo[]> = {
  // {vencimento} = próxima mensalidade em aberto do aluno (dd/mm)
  aviso_asaas: [
    { titulo: 'Completa', texto: '{saudacao}, {nome}! Aqui é do Estúdio Acorde 🎶\n\nA partir de janeiro, as mensalidades serão cobradas pelo Asaas, nossa nova plataforma de pagamentos. Perto do vencimento, você vai receber uma mensagem no WhatsApp, que pode vir de um número diferente do nosso, com as opções de pagar por Pix, boleto ou cartão. Pode confiar: é o Asaas cobrando em nome da escola. Não precisa mais mandar comprovante, porque o pagamento é confirmado automaticamente.\n\nQualquer dúvida, é só chamar a gente por aqui. Obrigado pela confiança! 💙' },
    { titulo: 'Lembrete curto', texto: '{saudacao}, {nome}! Lembrete do Estúdio Acorde 🎶 A cobrança da mensalidade agora chega pelo WhatsApp do Asaas, que pode vir de um número diferente do nosso, com Pix, boleto ou cartão. Pode confiar, é da escola. Qualquer dúvida, é só chamar aqui 💙' }
  ],
  // {aluno} vira "você" ou o nome do filho(a) quando a mensagem vai para o responsável · {link} = cadastro já marcado como indicação
  campanha_indicacao: [
    { titulo: 'Completa', texto: '{saudacao}, {nome}! 🎶 Que alegria ter {aluno} com a gente no Studio Acorde!\n\nEstamos com uma campanha de indicação: a cada pessoa que você indicar e que se matricular, você ganha *R$ 15 de desconto* na sua mensalidade. Indicou 2? São R$ 30. E não tem limite!\n\nÉ só me mandar o nome e o WhatsApp de quem você quer indicar, ou enviar este link para a pessoa se cadastrar:\n{link}' },
    { titulo: 'Curta', texto: '{saudacao}, {nome}! Conhece alguém que quer aprender música? 🎶 Cada pessoa indicada por você que se matricular no Studio Acorde vale *R$ 15 de desconto* na sua mensalidade, sem limite. Me manda o contato aqui ou compartilha o link: {link}' },
    { titulo: 'Amigos e família', texto: '{saudacao}, {nome}! Música fica ainda melhor com amigos 🎸 Indique amigos ou familiares para o Studio Acorde: cada um que se matricular dá *R$ 15 de desconto* na sua mensalidade. Link para cadastro: {link}' }
  ],
  missao_1: [
    { titulo: 'Você ganhou uma aula', texto: '{saudacao}! Aqui é do Studio Acorde 🎶 Você ganhou uma aula gratuita de música! 🎁 É só responder esta mensagem que eu agendo o melhor dia e horário para você.' },
    { titulo: 'Retomar conversa', texto: '{saudacao}! Aqui é do Studio Acorde 🎶 Há um tempo você conversou com a gente sobre aulas de música. Abrimos novos horários e a aula experimental continua gratuita. Quer que eu te mande os horários livres?' },
    { titulo: 'Curta', texto: '{saudacao}! Tudo bem? Aqui é do Studio Acorde 🎶 Ainda tem vontade de aprender música? Temos horários novos essa semana.' },
    { titulo: 'Família', texto: '{saudacao}! Aqui é do Studio Acorde 🎶 Você já falou com a gente sobre aulas de música, para você ou para alguém da família. Ainda faz sentido? Posso te mandar horários e valores.' }
  ],
  missao_2: [
    { titulo: 'Sua aula ainda vale', texto: '{saudacao}! Passando só para avisar que a sua aula gratuita no Studio Acorde continua guardada 🎁 Responda aqui com o melhor dia e horário que eu agendo para você.' },
    { titulo: 'Segunda tentativa', texto: '{saudacao}! Passando só mais uma vez 😊 Se ainda quiser conhecer o Studio Acorde, a aula experimental é gratuita e sem compromisso. É só responder com um 👍 que eu te mando os horários.' },
    { titulo: 'Despedida leve', texto: '{saudacao}! Não quero incomodar 😊 Se um dia quiser aprender música, o Studio Acorde está de portas abertas. Fica o convite para uma aula experimental gratuita 🎶' }
  ],
  aula_marcada: [
    { titulo: 'Retomar', texto: '{saudacao}, {nome}! Tudo bem? Como foi a aula de {instrumento}? Ficou alguma dúvida sobre horários ou valores? Consigo segurar um horário para você essa semana.' },
    { titulo: 'Horário livre', texto: '{saudacao}, {nome}! Abriu um horário de {instrumento} que pode combinar com você. Quer que eu reserve antes que alguém pegue?' },
    { titulo: 'Condição especial', texto: '{saudacao}, {nome}! Este mês temos uma condição especial de matrícula para quem já fez a aula experimental. Posso te explicar rapidinho?' }
  ],
  em_atendimento: [
    { titulo: 'Retomar', texto: '{saudacao}, {nome}! Tudo bem? Ficamos de conversar sobre as aulas de {instrumento}. Ainda tem interesse? Posso te mandar os horários livres.' },
    { titulo: 'Aula grátis', texto: '{saudacao}, {nome}! Que tal fazer uma aula experimental de {instrumento} gratuita essa semana, sem compromisso? Me fala o melhor dia e horário.' },
    { titulo: 'Última chamada', texto: '{saudacao}, {nome}! Não quero te incomodar 😊 Se ainda quiser aprender {instrumento}, é só responder que eu te ajudo. Se não for o momento, tudo bem também!' }
  ],
  ex_alunos: [
    { titulo: 'Saudade', texto: '{saudacao}, {nome}! Que saudade de você aqui no Studio Acorde 🎶 Que tal voltar para as aulas de {instrumento}? Temos uma condição especial para ex-alunos.' },
    { titulo: 'Novos horários', texto: '{saudacao}, {nome}! Abrimos novos horários de {instrumento}. Se quiser voltar, consigo te encaixar no horário que for melhor para você.' }
  ],
  sem_interesse: [
    { titulo: 'Novidade', texto: '{saudacao}, {nome}! Passando só para avisar que abrimos novos horários de {instrumento}, com condição especial. Se fizer sentido agora, me chama!' },
    { titulo: 'Convite leve', texto: '{saudacao}, {nome}! Tudo bem? Se um dia quiser começar as aulas de {instrumento}, a aula experimental continua gratuita aqui no Studio Acorde. Fica o convite 🎶' }
  ]
};

const CHAVE = 'acorde_remarketing_v2';
const CHAVE_ENVIADOS = 'acorde_remarketing_enviados';
type Preferencias = { escolhido: Record<string, number>; editados: Record<string, string> };
const lerPreferencias = (): Preferencias => {
  try { return { escolhido: {}, editados: {}, ...JSON.parse(localStorage.getItem(CHAVE) || '{}') }; } catch { return { escolhido: {}, editados: {} }; }
};

type ContatoAntigo = {
  id: number; telefone: string; mes: string; primeira_conversa: string;
  status: string; tentativas: number; pode_contatar: boolean; lead_id: number | null; ultimo_contato_em?: string | null;
  ultima_conversa?: string;
};
type Missao = { hoje: string; contatos: ContatoAntigo[]; pendentes: number };

const RESULTADOS = [
  { valor: 'interessado', rotulo: 'Interessado' },
  { valor: 'respondeu', rotulo: 'Respondeu' },
  { valor: 'nao_respondeu', rotulo: 'Não respondeu' },
  { valor: 'nao_quer', rotulo: 'Não quer' },
  { valor: 'numero_invalido', rotulo: 'Nº inválido' }
];
const ROTULO_RESULTADO: Record<string, string> = Object.fromEntries(RESULTADOS.map(r => [r.valor, r.rotulo]));
const fuso = 'America/Cuiaba';
const formatoData = new Intl.DateTimeFormat('pt-BR', { timeZone: fuso });
const formatoHora = new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, hour: '2-digit', hourCycle: 'h23' });
const dataCuiaba = (data = new Date()) => formatoData.format(data);
const ehHoje = (iso: string | null) => !!iso && dataCuiaba(new Date(iso)) === dataCuiaba();
const diasNoCalendario = (iso: string) => {
  const hoje = dataCuiaba().split('/').reverse().join('-');
  const dia = iso.length === 10 ? iso : dataCuiaba(new Date(iso)).split('/').reverse().join('-');
  return Math.round((Date.parse(hoje) - Date.parse(dia)) / 86400000);
};
const quando = (iso: string | null) => {
  if (!iso) return 'Nunca contatado';
  const d = diasNoCalendario(iso);
  return d <= 0 ? 'Contatado hoje' : d === 1 ? 'Contatado ontem' : `Contatado há ${d} dias`;
};
const saudacao = () => {
  const h = Number(formatoHora.format(new Date()));
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
};
const primeiroNome = (nome: string) => { const p = String(nome || '').trim().split(/\s+/)[0] || ''; return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase(); };
const formatarTelefone = (t: string) => {
  const d = t.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return t;
};
const nomeMes = (mes: string) => {
  const [a, m] = mes.split('-');
  return `${['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][Number(m) - 1] || m}/${a}`;
};
const diasDesde = (iso: string) => {
  const d = diasNoCalendario(iso);
  return d <= 0 ? 'conversou hoje' : `conversou há ${d} ${d === 1 ? 'dia' : 'dias'}`;
};

function Esqueleto() {
  return (
    <div className="app-panel rm-skeleton" role="status">
      <span className="sr-only">Carregando contatos…</span>
      <div /><div /><div />
    </div>
  );
}

function EstadoLista({ texto, acao, onClick, erro = false }: {
  texto: string; acao: string; onClick: () => void; erro?: boolean;
}) {
  return (
    <div className="app-panel rm-state" role={erro ? 'alert' : undefined}>
      {erro ? <RotateCcw size={22} /> : <Inbox size={24} />}
      <p>{texto}</p>
      <button type="button" className="app-action rm-secondary" onClick={onClick}>{acao}</button>
    </div>
  );
}

export default function Remarketing() {
  const { user } = useAuth();
  const { theme, setTheme } = useCrmTheme();
  const reduzirMovimento = useReducedMotion();
  const [aba, setAba] = useState<Aba>('missao');
  const [dados, setDados] = useState<Record<Grupo, any[]> | null>(null);
  const [erroGrupos, setErroGrupos] = useState(false);
  const [missao, setMissao] = useState<Missao | null>(null);
  const [erroMissao, setErroMissao] = useState('');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [importando, setImportando] = useState(false);
  const [salvandoId, setSalvandoId] = useState<number | null>(null);
  const [abertos, setAbertos] = useState<Set<number>>(() => {
    try {
      const d = JSON.parse(localStorage.getItem(CHAVE_ENVIADOS) || '{}');
      return new Set(d.dia === dataCuiaba() || d.dia === new Date().toDateString() ? d.ids : []);
    } catch { return new Set(); }
  });
  const [contatadosAgora, setContatadosAgora] = useState<Set<string>>(new Set());
  const [busca, setBusca] = useState('');
  const [esconderHoje, setEsconderHoje] = useState(true);
  const [prefs, setPrefs] = useState<Preferencias>(lerPreferencias);
  const [editando, setEditando] = useState(false);
  const [mensagemAberta, setMensagemAberta] = useState(false);
  const [tentativaMissao, setTentativaMissao] = useState<1 | 2>(1);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [buscaNumero, setBuscaNumero] = useState('');
  const [resultadosBusca, setResultadosBusca] = useState<ContatoAntigo[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [erroBusca, setErroBusca] = useState(false);
  const ultimaBusca = React.useRef(0);
  const arquivoInput = React.useRef<HTMLInputElement>(null);
  const painelImportacao = React.useRef<HTMLDetailsElement>(null);
  const campoBusca = React.useRef<HTMLInputElement>(null);

  const marcarAberto = (id: number) => setAbertos(prev => {
    const novo = new Set(prev).add(id);
    try { localStorage.setItem(CHAVE_ENVIADOS, JSON.stringify({ dia: dataCuiaba(), ids: [...novo] })); } catch { /* ignora */ }
    return novo;
  });

  const carregar = async () => {
    setErroGrupos(false);
    try {
      const r = await apiFetch('/api/remarketing');
      if (!r.ok) throw new Error();
      setDados(await r.json());
    } catch { setErroGrupos(true); }
  };

  const buscarNumero = async (texto: string) => {
    setBuscaNumero(texto);
    const digitos = texto.replace(/\D/g, '');
    const minha = ++ultimaBusca.current;
    setErroBusca(false);
    setResultadosBusca([]);
    setBuscando(digitos.length >= 4);
    if (digitos.length < 4) return;
    try {
      const r = await apiFetch('/api/contatos-whatsapp/buscar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: digitos }) });
      if (!r.ok) throw new Error();
      const d = await r.json();
      if (minha === ultimaBusca.current) setResultadosBusca(d);
    } catch { if (minha === ultimaBusca.current) setErroBusca(true); }
    finally { if (minha === ultimaBusca.current) setBuscando(false); }
  };
  const carregarMissao = async (mais = false) => {
    setErroMissao('');
    try {
      const r = await apiFetch(`/api/contatos-whatsapp/missao${mais ? '?mais=1' : ''}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Não foi possível carregar a missão.');
      setMissao(d);
      return true;
    } catch {
      setErroMissao('Não foi possível carregar a missão.');
      return false;
    }
  };
  useEffect(() => { carregar(); carregarMissao(); }, []);

  // ---------- mensagens ----------
  const chaveModelos = aba === 'missao' ? `missao_${tentativaMissao}` : aba;
  const modelos = MODELOS[chaveModelos];
  const indice = Math.min(prefs.escolhido[chaveModelos] ?? 0, modelos.length - 1);
  const chaveTexto = `${chaveModelos}:${indice}`;
  const textoModelo = prefs.editados[chaveTexto] ?? modelos[indice].texto;

  const salvarPrefs = (p: Preferencias) => { setPrefs(p); try { localStorage.setItem(CHAVE, JSON.stringify(p)); } catch { /* ignora */ } };
  const escolherModelo = (i: number) => salvarPrefs({ ...prefs, escolhido: { ...prefs.escolhido, [chaveModelos]: i } });
  const editarTexto = (txt: string) => salvarPrefs({ ...prefs, editados: { ...prefs.editados, [chaveTexto]: txt } });
  const restaurarTexto = () => { const editados = { ...prefs.editados }; delete editados[chaveTexto]; salvarPrefs({ ...prefs, editados }); };

  const montarTexto = (base: string, p?: { nome?: string; instrumento?: string; aluno?: string | null; aluno_nome?: string; vencimento?: string }) => base
    .replace(/\{vencimento\}/g, p?.vencimento ? String(p.vencimento).slice(0, 10).split('-').reverse().slice(0, 2).join('/') : 'a data do seu vencimento')
    .replace(/\{link\}/g, `https://acordecrm.vercel.app/cadastro?origem=indicacao${p?.aluno_nome ? `&por=${encodeURIComponent(String(p.aluno_nome).trim())}` : ''}`)
    .replace(/\{aluno\}/g, p?.aluno ? primeiroNome(p.aluno) : 'você')
    .replace(/\{saudacao\}/g, saudacao())
    .replace(/,\s*\{nome\}/g, p?.nome ? `, ${primeiroNome(p.nome)}` : '')
    .replace(/\{nome\}/g, p?.nome ? primeiroNome(p.nome) : '')
    .replace(/\{instrumento\}/g, p?.instrumento ? String(p.instrumento).toLowerCase() : 'música');

  const textoContatoAntigo = (c: ContatoAntigo) => {
    const chave = `missao_${c.tentativas >= 1 ? 2 : 1}`;
    const i = Math.min(prefs.escolhido[chave] ?? 0, MODELOS[chave].length - 1);
    return montarTexto(prefs.editados[`${chave}:${i}`] ?? MODELOS[chave][i].texto);
  };

  // ---------- missão ----------
  const importarContatos = async () => {
    if (!arquivo) return;
    setImportando(true);
    try {
      const form = new FormData();
      form.append('arquivo', arquivo);
      const r = await apiFetch('/api/contatos-whatsapp/importar', { method: 'POST', body: form });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Falha na importação.');
      toast.success(`${d.importados} importados · ${d.ja_cadastrados} já eram alunos/leads · ${d.repetidos} repetidos · ${d.invalidos} inválidos`);
      setArquivo(null);
      if (arquivoInput.current) arquivoInput.current.value = '';
      await carregarMissao();
    } catch (e: any) { toast.error(e.message || 'Falha na importação.'); }
    finally { setImportando(false); }
  };

  const registrarResultado = async (contato: ContatoAntigo, resultado: string) => {
    setSalvandoId(contato.id);
    try {
      const r = await apiFetch(`/api/contatos-whatsapp/${contato.id}/resultado`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ resultado })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Não foi possível salvar.');
      toast.success(resultado === 'interessado' ? 'Lead criado no Atendimento.' : 'Resultado salvo.');
      setMissao(atual => atual ? {
        ...atual,
        contatos: atual.contatos.map(c => c.id === contato.id ? { ...c, ...d, pode_contatar: false } : c),
        pendentes: Math.max(0, atual.pendentes - Number(atual.contatos.some(c => c.id === contato.id && c.pode_contatar)))
      } : atual);
      setResultadosBusca(atuais => atuais.map(c => c.id === contato.id ? { ...c, ...d } : c));
    } catch (e: any) { toast.error(e.message || 'Não foi possível salvar.'); }
    finally { setSalvandoId(null); }
  };

  const contatosMissao = missao?.contatos || [];
  const pendentesMissao = contatosMissao.filter(c => c.pode_contatar);
  const feitosMissao = contatosMissao.filter(c => !c.pode_contatar);
  const concluidosMissao = feitosMissao.length;
  const progresso = contatosMissao.length ? Math.round((concluidosMissao / contatosMissao.length) * 100) : 0;

  // ---------- grupos ----------
  const grupo = aba === 'missao' ? null : aba;
  // na campanha o check vale para sempre; nos outros grupos, só no dia
  // no aviso do Asaas o check vale no mês (dá para mandar de novo no mês seguinte)
  const ehEsteMes = (iso: string | null) => !!iso && dataCuiaba(new Date(iso)).slice(3) === dataCuiaba().slice(3);
  const jaFeito = (g: Aba | null, p: any) => (g === 'campanha_indicacao' ? !!p.ultimo_contato : g === 'aviso_asaas' ? ehEsteMes(p.ultimo_contato) : ehHoje(p.ultimo_contato));
  const lista = useMemo(() => {
    if (!grupo) return [];
    const l = (dados?.[grupo] || []).filter(p => !busca || String(p.nome).toLowerCase().includes(busca.toLowerCase()));
    return esconderHoje ? l.filter(p => !jaFeito(grupo, p) || contatadosAgora.has(`${p.tipo}-${p.id}`)) : l;
  }, [dados, grupo, busca, esconderHoje, contatadosAgora]);
  const contatadosHoje = grupo ? (dados?.[grupo] || []).filter(p => jaFeito(grupo, p)).length : 0;

  const registrar = async (p: any) => {
    if (!grupo) return;
    try {
      const r = await apiFetch('/api/remarketing/contato', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: p.tipo, ref_id: p.id, grupo }) });
      if (!r.ok) throw new Error();
      const contato = await r.json();
      setContatadosAgora(s => new Set(s).add(`${p.tipo}-${p.id}`));
      const agora = new Date().toISOString();
      setDados(prev => prev ? { ...prev, [grupo]: prev[grupo].map(x => (x.tipo === p.tipo && x.id === p.id ? { ...x, ultimo_contato: agora, contatos: x.contatos + 1 } : x)) } : prev);
      toast.success(`${primeiroNome(p.nome)} marcado(a) como contatado(a)`, {
        action: { label: 'Desfazer', onClick: async () => { await apiFetch(`/api/remarketing/contato/${contato.id}`, { method: 'DELETE' }); carregar(); } }
      });
    } catch { toast.error('Não consegui registrar o contato.'); }
  };

  const copiarTelefones = () => {
    const tel = lista.map(p => p.whatsapp).join('\n');
    navigator.clipboard?.writeText(tel).then(() => toast.success(`${lista.length} telefone(s) copiados`)).catch(() => toast.error('Não consegui copiar.'));
  };

  const baixarCsv = () => {
    const linhas = [['nome', 'whatsapp', 'instrumento', 'dias_parado', 'ultimo_contato'], ...lista.map(p => [p.nome, p.whatsapp, p.instrumento || '', p.dias_parado ?? '', p.ultimo_contato || ''])];
    const csv = linhas.map(l => l.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `remarketing-${grupo}.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const testarAviso = async () => {
    try {
      const r = await apiFetch('/api/leads/teste-notificacao', { method: 'POST' });
      if (!r.ok) throw new Error();
      toast.success('Aviso de teste enviado. Deve chegar no celular em alguns segundos.');
    } catch { toast.error('Não foi possível enviar o teste.'); }
  };

  const contagem = (id: Aba) => id === 'missao'
    ? contatosMissao.length - concluidosMissao
    : (dados?.[id] || []).filter(p => !jaFeito(id, p)).length;
  const info = ABAS.find(a => a.id === aba)!;
  const exemplo = grupo ? lista[0] : undefined;

  const temMais = !!missao && missao.pendentes > pendentesMissao.length;
  const qtdDigitos = buscaNumero.replace(/\D/g, '').length;
  const textoFinal = montarTexto(textoModelo, exemplo);
  const bloqueado = salvandoId !== null || carregandoMais || importando;
  const maisContatos = async () => {
    setCarregandoMais(true);
    if (await carregarMissao(true)) toast.success('Lista atualizada.');
    setCarregandoMais(false);
  };
  const abrirImportacao = () => {
    setMensagemAberta(true);
    const painel = painelImportacao.current;
    if (!painel) return;
    painel.open = true;
    requestAnimationFrame(() => arquivoInput.current?.focus());
  };
  const botoesResultado = (c: ContatoAntigo, opcoes = RESULTADOS) => (
    <div className="rm-results" aria-label="Resultado do contato" role="group">
      {opcoes.map(r => (
        <button key={r.valor} type="button" className="rm-result" data-resultado={r.valor}
          disabled={bloqueado} onClick={() => registrarResultado(c, r.valor)}>
          {r.rotulo}
        </button>
      ))}
    </div>
  );

  return (
    <div className="area-app remarketing-screen" data-theme={theme}>
      <div className="rm-content">
        <header className="rm-page-header">
          <div>
            <h1>Remarketing</h1>
            <p>Abra a conversa no WhatsApp e volte para marcar o resultado.</p>
          </div>
          <div className="rm-toolbar">
            <button type="button" className="app-action rm-secondary" onClick={testarAviso}>
              <BellRing size={17} /> Testar aviso de lead
            </button>
            <button type="button" className="app-action rm-secondary" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
            </button>
          </div>
        </header>

        <nav className="rm-tabs" aria-label="Grupos de remarketing">
          {ABAS.map(a => (
            <button key={a.id} type="button" className="rm-pill" aria-pressed={aba === a.id}
              onClick={() => { setAba(a.id); setEditando(false); setBusca(''); }}>
              {a.titulo}<span className="rm-count">{a.id === 'missao' ? missao ? contagem(a.id) : '–' : dados ? contagem(a.id) : '–'}</span>
            </button>
          ))}
        </nav>

        {aba === 'missao' && (
          <div className="rm-overview">
            <section className="app-panel rm-progress" aria-labelledby="rm-mission-title">
              <div className="rm-row">
                <h2 id="rm-mission-title"><Target size={18} /> Missão do dia</h2>
                <button type="button" className="app-action" onClick={maisContatos} disabled={!temMais || bloqueado}>
                  <Plus size={17} /> {carregandoMais ? 'Carregando…' : 'Mais 10'}
                </button>
              </div>
              {missao ? (
                <>
                  <div className="rm-progress-copy" aria-live="polite">
                    <strong>{concluidosMissao} de {contatosMissao.length} contatados hoje</strong>
                    <span>{pendentesMissao.length === 1 ? 'Falta 1' : `Faltam ${pendentesMissao.length}`}</span>
                  </div>
                  <div className="rm-track" role="progressbar" aria-label="Progresso da missão"
                    aria-valuenow={progresso} aria-valuemin={0} aria-valuemax={100}>
                    <span style={{ width: `${progresso}%` }} />
                  </div>
                </>
              ) : <p className="app-subtle">{erroMissao ? 'Progresso indisponível.' : 'Carregando progresso…'}</p>}
            </section>
            <DivulgacaoDoDia naMissao />
          </div>
        )}

        <div className="rm-layout">
          <aside className="app-panel rm-message" aria-labelledby="rm-message-title">
            <div className="rm-row rm-message-heading">
              <h2 id="rm-message-title"><MessageCircle size={19} /> Mensagem</h2>
              <button type="button" className="app-action rm-secondary rm-toggle-message"
                aria-expanded={mensagemAberta} aria-controls="rm-message-body" onClick={() => setMensagemAberta(!mensagemAberta)}>
                {mensagemAberta ? 'Recolher' : 'Ver modelos'} <ChevronDown size={16} />
              </button>
            </div>
            <div id="rm-message-body" className={`rm-message-body ${mensagemAberta ? 'is-expanded' : ''}`}>
              {aba === 'missao' && (
                <div className="rm-switch" role="group" aria-label="Tentativa da mensagem">
                  {([1, 2] as const).map(t => (
                    <button key={t} type="button" aria-pressed={tentativaMissao === t} onClick={() => setTentativaMissao(t)}>
                      {t}ª tentativa
                    </button>
                  ))}
                </div>
              )}

              <div className="rm-models" role="group" aria-label="Modelos de mensagem">
                {modelos.map((m, i) => (
                  <button key={m.titulo} type="button" className="rm-pill" aria-pressed={i === indice} onClick={() => escolherModelo(i)}>
                    {m.titulo}{prefs.editados[`${chaveModelos}:${i}`] !== undefined && <Pencil size={13} aria-label="Editado" />}
                  </button>
                ))}
              </div>

              {editando && (
                <div className="rm-editor">
                  <label htmlFor="rm-message-text">Texto do modelo</label>
                  <textarea id="rm-message-text" className="rm-field" value={textoModelo} onChange={e => editarTexto(e.target.value)} rows={5} />
                  <p className="app-subtle">Use {'{saudacao}'}, {'{nome}'} e {'{instrumento}'} para preencher os dados disponíveis. As edições ficam salvas neste aparelho.</p>
                </div>
              )}
              <div className="rm-toolbar">
                <button type="button" className="app-action rm-secondary" onClick={() => setEditando(!editando)}
                  aria-expanded={editando}>
                  {editando ? <Check size={16} /> : <Pencil size={16} />} {editando ? 'Pronto' : 'Editar texto'}
                </button>
                {prefs.editados[chaveTexto] !== undefined && (
                  <button type="button" className="app-action rm-secondary" onClick={restaurarTexto}>
                    <RotateCcw size={16} /> Restaurar
                  </button>
                )}
              </div>
              <div className="rm-preview">
                <header className="rm-row">
                  <strong>{exemplo ? `Prévia para ${primeiroNome(exemplo.nome)}` : 'Prévia'}</strong>
                  <span>{Array.from(textoFinal).length} caracteres</span>
                </header>
                <p>{textoFinal}</p>
              </div>

              {aba === 'missao' && user?.role === 'admin' && (
                <details className="rm-import" ref={painelImportacao}>
                  <summary><Upload size={17} /> Importar contatos (CSV) <ChevronDown className="rm-chevron" size={16} /></summary>
                  <div className="rm-import-body">
                    <input ref={arquivoInput} type="file" aria-label="Arquivo CSV de contatos" accept=".csv,text/csv"
                      onChange={e => setArquivo(e.target.files?.[0] || null)} />
                    <button type="button" className="app-action" onClick={importarContatos} disabled={!arquivo || bloqueado}>
                      {importando ? 'Importando…' : 'Importar arquivo'}
                    </button>
                    <p className="app-subtle">Alunos, leads e números repetidos ficam de fora.</p>
                  </div>
                </details>
              )}
            </div>
          </aside>

          <section className="rm-list" aria-label={info.titulo}>
            {aba === 'missao' ? (
              <>
                <div className="rm-list-heading">
                  <div>
                    <h2>Contatos antigos</h2>
                    <p className="app-subtle">{info.descricao}</p>
                  </div>
                  <label className="rm-search">
                    <Search size={19} />
                    <input ref={campoBusca} className="rm-field" type="search" aria-label="Buscar por número"
                      value={buscaNumero} onChange={e => buscarNumero(e.target.value)} inputMode="numeric" placeholder="Buscar por número" />
                  </label>
                </div>

                {qtdDigitos > 0 && (
                  <section className="app-panel rm-search-results" aria-label="Resultado da busca por número">
                    {qtdDigitos < 4 && <p className="app-subtle">Digite pelo menos 4 dígitos.</p>}
                    {buscando && <p role="status">Buscando…</p>}
                    {erroBusca && (
                      <div className="rm-row" role="alert">
                        <p>Não foi possível buscar o número.</p>
                        <button type="button" className="app-action rm-secondary" onClick={() => buscarNumero(buscaNumero)}>Tentar de novo</button>
                      </div>
                    )}
                    {!buscando && !erroBusca && qtdDigitos >= 4 && resultadosBusca.length === 0 && <p>Nenhum contato com esse número.</p>}
                    {resultadosBusca.map(c => (
                      <div key={c.id} className="rm-search-contact">
                        <div className="rm-row">
                          <strong>{formatarTelefone(c.telefone)}</strong>
                          <span className="rm-badge">{ROTULO_RESULTADO[c.status] || 'Ainda não chamado'}{c.lead_id ? ' · Virou lead' : ''}</span>
                        </div>
                        {c.ultimo_contato_em && <p className="app-subtle">{quando(c.ultimo_contato_em)}</p>}
                        {!c.lead_id && botoesResultado(c, RESULTADOS.filter(r => r.valor !== 'nao_respondeu' && r.valor !== c.status))}
                      </div>
                    ))}
                  </section>
                )}

                {erroMissao && <EstadoLista erro texto={erroMissao} acao="Tentar de novo" onClick={() => carregarMissao()} />}
                {!missao && !erroMissao && <Esqueleto />}
                {missao && !contatosMissao.length && !erroMissao && (
                  <EstadoLista texto="Tudo tranquilo por aqui. Nenhum número disponível hoje."
                    acao={user?.role === 'admin' ? 'Importar contatos' : 'Buscar número'}
                    onClick={user?.role === 'admin' ? abrirImportacao : () => campoBusca.current?.focus()} />
                )}
                {contatosMissao.length > 0 && pendentesMissao.length === 0 && (
                  <div className="app-panel rm-complete"><Check size={21} /> Missão cumprida! O registro de hoje está abaixo.</div>
                )}
                {[...pendentesMissao, ...feitosMissao].map(c => {
                  const feito = !c.pode_contatar;
                  const aberto = abertos.has(c.id);
                  const tentativa = Math.min(2, feito ? Math.max(1, c.tentativas) : c.tentativas + 1);
                  const numero = c.telefone.length <= 11 ? `55${c.telefone}` : c.telefone;
                  return (
                    <motion.article key={c.id} layout={reduzirMovimento ? false : 'position'} transition={{ layout: { duration: .23 } }}
                      className={`app-panel rm-contact ${feito ? 'is-done' : ''} ${aberto && !feito ? 'is-open' : ''}`}>
                      <div className="rm-row rm-contact-header">
                        <div>
                          <h3>{feito && <Check size={21} className="rm-check" />} {formatarTelefone(c.telefone)}</h3>
                          <p className="app-subtle" title={c.ultima_conversa ? undefined : 'Data da primeira conversa'}>{diasDesde(c.ultima_conversa || c.primeira_conversa)} · {nomeMes(c.mes)}</p>
                        </div>
                        <span className="rm-badge">{feito ? ROTULO_RESULTADO[c.status] || 'Registrado' : `${tentativa}ª tentativa`}</span>
                      </div>
                      {feito ? (
                        <div className="rm-done-details">
                          {c.lead_id ? <p className="app-subtle">Virou lead</p> : c.status !== 'numero_invalido' && (
                            <details>
                              <summary>Atualizar resultado <ChevronDown className="rm-chevron" size={16} /></summary>
                              {botoesResultado(c, RESULTADOS.filter(r => !['nao_respondeu', 'numero_invalido', c.status].includes(r.valor)))}
                            </details>
                          )}
                        </div>
                      ) : (
                        <>
                          <a href={`https://wa.me/${numero}?text=${encodeURIComponent(textoContatoAntigo(c))}`} className="app-action rm-whatsapp"
                            target="_blank" rel="noopener noreferrer" onClick={() => marcarAberto(c.id)}>
                            <MessageCircle size={21} /> {aberto ? 'Reabrir WhatsApp' : 'Abrir no WhatsApp'}
                          </a>
                          {botoesResultado(c)}
                        </>
                      )}
                      {salvandoId === c.id && <p className="app-subtle" role="status">Salvando resultado…</p>}
                    </motion.article>
                  );
                })}
              </>
            ) : (
              <>
                <div className="rm-list-heading">
                  <div><h2>{info.titulo}</h2><p className="app-subtle">{info.descricao}</p></div>
                </div>
                <div className="rm-toolbar">
                  <label className="rm-search">
                    <Search size={19} />
                    <input className="rm-field" type="search" aria-label="Buscar nome" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar nome" />
                  </label>
                  <button type="button" className="app-action rm-secondary" aria-pressed={esconderHoje} onClick={() => setEsconderHoje(!esconderHoje)}>
                    {esconderHoje ? `Ocultando ${contatadosHoje} ${grupo === 'campanha_indicacao' ? 'já enviados' : grupo === 'aviso_asaas' ? 'avisados este mês' : 'de hoje'}` : 'Mostrando todos'}
                  </button>
                  <button type="button" className="app-action rm-secondary" onClick={copiarTelefones}><Copy size={17} /> Telefones</button>
                  <button type="button" className="app-action rm-secondary" onClick={baixarCsv}><Download size={17} /> CSV</button>
                </div>

                {erroGrupos ? <EstadoLista erro texto="Não foi possível carregar este grupo." acao="Tentar de novo" onClick={carregar} /> :
                  !dados ? <Esqueleto /> :
                  lista.length === 0 ? (
                    <EstadoLista texto={busca ? 'Nenhum contato com esse nome.' :
                      esconderHoje && contatadosHoje > 0 ? 'Todos deste grupo já foram contatados.' : 'Nenhum contato neste grupo por enquanto.'}
                      acao={busca ? 'Limpar busca' : esconderHoje && contatadosHoje > 0 ? 'Mostrar todos' : 'Atualizar lista'}
                      onClick={busca ? () => setBusca('') : esconderHoje && contatadosHoje > 0 ? () => setEsconderHoje(false) : carregar} />
                  ) : lista.map(p => {
                    const link = `https://wa.me/${p.whatsapp}?text=${encodeURIComponent(montarTexto(textoModelo, p))}`;
                    const feito = jaFeito(grupo, p);
                    return (
                      <article key={`${p.tipo}-${p.id}`} className={`app-panel rm-group-contact ${feito ? 'is-done' : ''}`}>
                        <div>
                          <h3>{p.nome}</h3>
                          <p className="app-subtle">
                            {p.aluno ? `Responsável por ${primeiroNome(p.aluno)} · ` : ''}{p.instrumento || 'Instrumento não informado'}
                            {p.dias_parado != null ? ` · há ${p.dias_parado} dias sem retorno` : ''}
                          </p>
                          <p className="app-subtle">{formatarTelefone(p.whatsapp)} · {quando(p.ultimo_contato)}{p.contatos > 1 ? ` · ${p.contatos} contatos` : ''}</p>
                        </div>
                        <div className="rm-toolbar">
                          <a href={link} target="_blank" rel="noopener noreferrer" onClick={() => registrar(p)} className="app-action rm-whatsapp">
                            <MessageCircle size={20} /> WhatsApp
                          </a>
                          <button type="button" onClick={() => registrar(p)} disabled={feito}
                            aria-label={feito ? 'Já contatado' : 'Marcar como contatado'} className="app-action rm-secondary rm-mark">
                            <Check size={21} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

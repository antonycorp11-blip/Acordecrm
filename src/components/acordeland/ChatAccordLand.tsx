import { useEffect, useRef, useState } from 'react';

import { Icone } from './Icone';
export type MensagemChat = {
  uid: string;
  autorId: string;
  nome: string;
  texto: string;
  soGrupo: boolean;
  em: number;
};

export const MAX_TAM_CHAT = 80;
export const MAX_HIST_CHAT = 6;
export const DURACAO_BALAO_MS = 5000;

export const MENSAGENS_PRONTAS_CHAT: readonly string[] = [
  'Oi!',
  'Tchau!',
  'Me segue!',
  'Bora lutar!',
  'Ajuda aqui!',
  'Vamos no boss?',
  'Valeu!',
  'Boa!',
  'Espera aí',
  'Vem pro grupo?',
];

const PALAVROES_BASE = [
  'porra',
  'caralho',
  'krl',
  'merda',
  'bosta',
  'puta',
  'puto',
  'putaria',
  'fdp',
  'filhodaputa',
  'arrombado',
  'arrombada',
  'cuzao',
  'cuzona',
  'viado',
  'bicha',
  'desgraca',
  'desgracado',
  'desgracada',
  'buceta',
  'xoxota',
  'pau',
  'piroca',
  'rola',
  'cacete',
  'foda',
  'fodase',
  'foder',
  'fudido',
  'fudida',
  'otario',
  'otaria',
  'babaca',
  'vagabundo',
  'vagabunda',
  'piranha',
  'corno',
  'corna',
  'vsf',
  'tnc',
  'pqp',
];

const SET_PALAVROES = new Set(PALAVROES_BASE);

function normalizarPalavra(p: string): string {
  return p
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export function limparTextoChat(bruto: string): string {
  const semHtml = String(bruto || '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_TAM_CHAT);
  if (!semHtml) return '';

  return semHtml
    .split(' ')
    .map(tok => {
      const norm = normalizarPalavra(tok);
      if (!norm) return tok;
      if (SET_PALAVROES.has(norm)) return '***';
      return tok;
    })
    .join(' ')
    .trim()
    .slice(0, MAX_TAM_CHAT);
}

// Desenha balão de fala leve sobre a cabeça de um personagem no canvas do jogo.
export function desenharBalaoChat(
  c: CanvasRenderingContext2D,
  x: number,
  yTopo: number,
  texto: string,
  restanteMs: number,
  soGrupo = false,
): void {
  if (!texto || restanteMs <= 0) return;
  const alpha = restanteMs < 600 ? Math.max(0, restanteMs / 600) : 1;

  c.save();
  c.globalAlpha = alpha;
  c.font = 'bold 6px sans-serif';
  c.textAlign = 'center';

  const prefixo = soGrupo ? '' : '';
  const completo = `${prefixo}${texto}`;

  // Quebra em no máximo 2 linhas compactas
  const linhas: string[] = [];
  const maxLarg = 96;
  if (c.measureText(completo).width <= maxLarg) {
    linhas.push(completo);
  } else {
    const palavras = completo.split(' ');
    let linhaAtual = '';
    for (const pal of palavras) {
      const teste = linhaAtual ? `${linhaAtual} ${pal}` : pal;
      if (c.measureText(teste).width <= maxLarg || !linhaAtual) {
        linhaAtual = teste;
      } else {
        linhas.push(linhaAtual);
        linhaAtual = pal;
        if (linhas.length === 1 && c.measureText(linhaAtual).width > maxLarg) {
          break;
        }
      }
    }
    if (linhaAtual && linhas.length < 2) linhas.push(linhaAtual);
    if (linhas.length === 2 && c.measureText(linhas[1]).width > maxLarg) {
      let s = linhas[1];
      while (s.length > 4 && c.measureText(`${s}…`).width > maxLarg) s = s.slice(0, -1);
      linhas[1] = `${s}…`;
    }
  }

  let largTexto = 0;
  for (const ln of linhas) {
    largTexto = Math.max(largTexto, c.measureText(ln).width);
  }
  const padX = 5;
  const padY = 3;
  const altLinha = 7.5;
  const bw = Math.max(22, Math.ceil(largTexto + padX * 2));
  const bh = Math.ceil(linhas.length * altLinha + padY * 2);
  const bx = Math.round(x - bw / 2);
  const by = Math.round(yTopo - bh - 4);

  // Borda escura + fundo do balão
  c.fillStyle = soGrupo ? '#14532d' : '#1d120d';
  c.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
  c.fillStyle = soGrupo ? '#dcfce7' : 'rgba(255,255,255,0.96)';
  c.fillRect(bx, by, bw, bh);

  // Pontinha apontando para o personagem
  const px = Math.round(x);
  c.fillStyle = soGrupo ? '#14532d' : '#1d120d';
  c.fillRect(px - 3, by + bh + 1, 6, 1.5);
  c.fillRect(px - 1.5, by + bh + 2.5, 3, 1.5);
  c.fillStyle = soGrupo ? '#dcfce7' : 'rgba(255,255,255,0.96)';
  c.fillRect(px - 2, by + bh, 4, 1.5);

  // Texto
  c.fillStyle = soGrupo ? '#052e16' : '#1d120d';
  linhas.forEach((ln, idx) => {
    c.fillText(ln, Math.round(x), by + padY + (idx + 1) * altLinha - 1.5);
  });
  c.restore();
}

export function ChatAccordLand({
  aberto,
  ocultarBotao,
  emGrupo,
  mensagens,
  onAbrir,
  onFechar,
  onEnviar,
}: {
  aberto: boolean;
  ocultarBotao: boolean;
  emGrupo: boolean;
  mensagens: MensagemChat[];
  onAbrir: () => void;
  onFechar: () => void;
  onEnviar: (texto: string, soGrupo: boolean) => boolean;
}) {
  const [texto, setTexto] = useState('');
  const [soGrupo, setSoGrupo] = useState<boolean>(emGrupo);
  const [mostrarFeed, setMostrarFeed] = useState(false);
  const [naoLidas, setNaoLidas] = useState(false);
  const eraGrupoRef = useRef<boolean>(emGrupo);
  const ultimoUidRef = useRef<string>('');
  const feedTimerRef = useRef<number | null>(null);

  // Quando entrar em grupo, "Só grupo" liga por padrão; quando sair, desliga.
  useEffect(() => {
    if (emGrupo && !eraGrupoRef.current) {
      setSoGrupo(true);
    } else if (!emGrupo) {
      setSoGrupo(false);
    }
    eraGrupoRef.current = emGrupo;
  }, [emGrupo]);

  // Mostra o histórico flutuante por ~8s quando chega nova mensagem
  useEffect(() => {
    const ultima = mensagens[mensagens.length - 1];
    if (!ultima || ultima.uid === ultimoUidRef.current) return;
    ultimoUidRef.current = ultima.uid;
    setMostrarFeed(true);
    if (!aberto) setNaoLidas(true);
    if (feedTimerRef.current) window.clearTimeout(feedTimerRef.current);
    feedTimerRef.current = window.setTimeout(() => {
      setMostrarFeed(false);
    }, 8500);
  }, [mensagens, aberto]);

  useEffect(() => {
    if (aberto) setNaoLidas(false);
  }, [aberto]);

  useEffect(() => {
    return () => {
      if (feedTimerRef.current) window.clearTimeout(feedTimerRef.current);
    };
  }, []);

  const enviarAgora = (msg: string, fecharApos = false) => {
    const limpo = limparTextoChat(msg);
    if (!limpo) return;
    const ok = onEnviar(limpo, emGrupo && soGrupo);
    if (ok) {
      setTexto('');
      if (fecharApos) onFechar();
    }
  };

  return (
    <>
      {/* Histórico compacto no canto esquerdo (acima do joystick), some sozinho */}
      {!ocultarBotao && !aberto && mostrarFeed && mensagens.length > 0 && (
        <div
          className="absolute z-20 pointer-events-none flex flex-col gap-1 max-w-[min(235px,42vw)]"
          style={{
            left: 'max(10px, env(safe-area-inset-left))',
            bottom: 'max(134px, calc(env(safe-area-inset-bottom) + 128px))',
          }}
        >
          {mensagens.slice(-MAX_HIST_CHAT).map(m => (
            <div
              key={m.uid}
              className={`px-2 py-0.5 rounded-lg backdrop-blur-sm border text-[10px] leading-tight shadow ${
                m.soGrupo
                  ? 'bg-[#052e16]/80 border-emerald-400/50 text-emerald-100'
                  : 'bg-[#140e0b]/72 border-white/10 text-white/95'
              }`}
            >
              {m.soGrupo && <span className="font-black text-emerald-300 mr-1">[PT]</span>}
              <b className={m.soGrupo ? 'text-emerald-300' : 'text-[#ffe066]'}>{m.nome}:</b>{' '}
              <span className="break-words">{m.texto}</span>
            </div>
          ))}
        </div>
      )}

 {/* Botão pequeno posicionado logo ACIMA do botão de Dash (sem cobrir outros botões) */}
      {!ocultarBotao && !aberto && (
        <button
          type="button"
          onClick={onAbrir}
          aria-label="Abrir chat"
          style={{
            right: 'max(34px, calc(env(safe-area-inset-right) + 20px))',
            bottom: 'max(176px, calc(env(safe-area-inset-bottom) + 164px))',
          }}
          className="absolute z-20 w-9 h-9 rounded-full bg-[#140e0b]/82 backdrop-blur-md border-2 border-white/40 shadow-[0_4px_12px_rgba(0,0,0,0.5)] flex items-center justify-center text-base active:scale-95 transition-transform"
        >
          <span><Icone n="balao" /></span>
          {naoLidas && (
            <span
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-[#052e16]"
              aria-hidden="true"
            />
          )}
        </button>
      )}

      {/* Painel compacto do Chat */}
      {aberto && (
        <div
          className="fixed inset-0 z-40 bg-black/55 flex items-end sm:items-center justify-center p-2"
          onClick={onFechar}
        >
          <div
            className="w-full max-w-lg max-h-[88vh] bg-[#1a120e] text-white rounded-3xl border-2 border-white/20 shadow-2xl flex flex-col overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Cabeçalho */}
            <div className="px-3.5 py-2 bg-[#261a14] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-base"><Icone n="balao" /></span>
                <h2 className="font-black text-sm truncate">Chat rápido</h2>
                {emGrupo && (
                  <button
                    type="button"
                    onClick={() => setSoGrupo(v => !v)}
                    className={`px-2.5 h-7 rounded-full text-[11px] font-black border flex items-center gap-1 shrink-0 transition active:scale-95 ${
                      soGrupo
                        ? 'bg-emerald-500 text-[#052e16] border-emerald-200'
                        : 'bg-white/10 text-white/80 border-white/15'
                    }`}
                  >
                    <span><Icone n="pessoas" /></span>
                    <span>{soGrupo ? 'Só grupo: ON' : 'Só grupo: OFF'}</span>
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={onFechar}
                aria-label="Fechar chat"
                className="w-8 h-8 rounded-xl bg-white/10 text-white font-bold text-sm shrink-0 active:scale-95"
              >
                ✕
              </button>
            </div>

            {/* Corpo rolável: histórico + chips grandes */}
            <div
              className="flex-1 overflow-y-auto overscroll-contain p-2.5 space-y-2.5"
              style={{ touchAction: 'pan-y' }}
            >
              {/* Histórico recente */}
              <div className="rounded-2xl bg-black/35 border border-white/10 p-2 space-y-1 max-h-24 overflow-y-auto">
                {mensagens.length === 0 ? (
                  <p className="text-[11px] text-white/55 text-center py-1">
                    Nenhuma mensagem ainda. Mande um oi! <Icone n="mao" />
                  </p>
                ) : (
                  mensagens.slice(-MAX_HIST_CHAT).map(m => (
                    <p key={m.uid} className="text-[11px] leading-snug break-words">
                      {m.soGrupo && <span className="text-emerald-300 font-black mr-1">[Grupo]</span>}
                      <b className={m.soGrupo ? 'text-emerald-300' : 'text-[#ffe066]'}>{m.nome}:</b>{' '}
                      <span className="text-white/95">{m.texto}</span>
                    </p>
                  ))
                )}
              </div>

              {/* Mensagens prontas em chips grandes */}
              <div className="flex flex-wrap gap-1.5">
                {MENSAGENS_PRONTAS_CHAT.map(msg => (
                  <button
                    key={msg}
                    type="button"
                    onClick={() => enviarAgora(msg, true)}
                    className="px-3 py-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-black text-white active:scale-95 transition"
                  >
                    {msg}
                  </button>
                ))}
              </div>
            </div>

            {/* Campo de texto + botão Enviar */}
            <form
              onSubmit={e => {
                e.preventDefault();
                enviarAgora(texto, true);
              }}
              className="p-2.5 bg-[#261a14] border-t border-white/10 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={texto}
                maxLength={MAX_TAM_CHAT}
                onChange={e => setTexto(e.target.value)}
                placeholder={emGrupo && soGrupo ? 'Falar só com o grupo...' : 'Digite uma mensagem...'}
                style={{ backgroundColor: '#120c09', color: '#ffffff' }}
                className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-white/20 text-xs font-semibold placeholder:text-white/45 focus:outline-none focus:border-[#ffcc22]"
              />
              <button
                type="submit"
                disabled={!texto.trim()}
                className={`px-4 h-10 rounded-xl font-black text-xs shrink-0 transition active:scale-95 ${
                  texto.trim()
                    ? emGrupo && soGrupo
                      ? 'bg-emerald-500 text-[#052e16]'
                      : 'bg-[#ff6b00] text-white'
                    : 'bg-white/10 text-white/40'
                }`}
              >
                Enviar
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

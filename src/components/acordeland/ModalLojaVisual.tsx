import { useEffect, useRef, useState } from 'react';
import {
  ABAS_LOJA_VISUAL,
  aplicarCosmeticoNoVisual,
  cosmeticoEstaEquipado,
  itensPorCategoria,
  type CategoriaCosmetico,
  type ItemCosmetico,
} from './cosmeticos';
import { desenharBoneco, type Visual } from './desenho';

import { Icone } from './Icone';
const ROTULOS_DIR = ['Frente', 'Esquerda', 'Costas', 'Direita'];

function PreviewBonecoLoja({ visual, dir }: { visual: Visual; dir: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const c = cv.getContext('2d');
    if (!c) return;
    c.imageSmoothingEnabled = false;
    let raf = 0;
    const tick = (t: number) => {
      c.clearRect(0, 0, cv.width, cv.height);
      desenharBoneco(c, visual, 48, 76, dir, t / 200, 2.5);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visual, dir]);

  return (
    <canvas
      ref={ref}
      width={96}
      height={92}
      className="w-28 h-28 block"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

export function ModalLojaVisual({
  visualAtual,
  moedas,
  cosmeticosComprados,
  onComprar,
  onEquipar,
  onFechar,
}: {
  visualAtual: Visual;
  moedas: number;
  cosmeticosComprados: string[];
  onComprar: (item: ItemCosmetico) => void;
  onEquipar: (item: ItemCosmetico) => void;
  onFechar: () => void;
}) {
  const [aba, setAba] = useState<CategoriaCosmetico>('pele');
  const [previewItem, setPreviewItem] = useState<ItemCosmetico | null>(null);
  const [dirPreview, setDirPreview] = useState<number>(0);

  const compradosSet = new Set(cosmeticosComprados);
  const itens = itensPorCategoria(aba);
  const visualPreview = previewItem ? aplicarCosmeticoNoVisual(visualAtual, previewItem) : visualAtual;

  const trocarAba = (nova: CategoriaCosmetico) => {
    setAba(nova);
    setPreviewItem(null);
    if (nova === 'costas') setDirPreview(2);
    else if (dirPreview === 2) setDirPreview(0);
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-2"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] bg-[#142019] text-white rounded-3xl border-2 border-emerald-400/55 shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="px-3.5 py-2 bg-[#1c3225] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg"><Icone n="sacola" /></span>
            <div className="min-w-0">
              <h2 className="font-black text-sm sm:text-base leading-tight truncate">
                Loja do Seu Zé · Visual
              </h2>
              <p className="text-[10px] text-emerald-200/80 truncate">
                Toque num item para experimentar · Itens comprados aparecem em <Icone n="camisa" /> Visual
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded-xl bg-amber-950/80 border border-amber-400/45 text-[#ffe066] font-black text-xs tabular-nums">
              <Icone n="moeda" /> {moedas.toLocaleString('pt-BR')}
            </span>
            <button
              type="button"
              onClick={onFechar}
              aria-label="Fechar Loja de Visual"
              className="w-8 h-8 rounded-xl bg-white/10 text-white font-bold text-sm active:scale-95"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Abas */}
        <div className="px-3 py-1.5 bg-black/25 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {ABAS_LOJA_VISUAL.map(a => (
            <button
              key={a.id}
              type="button"
              onClick={() => trocarAba(a.id)}
              className={`px-2.5 h-8 rounded-xl text-xs font-black flex items-center gap-1 shrink-0 transition ${
                aba === a.id
                  ? 'bg-emerald-500 text-[#052e16] shadow'
                  : 'bg-white/10 text-white/80 hover:bg-white/15'
              }`}
            >
              <span><Icone n={a.icone} /></span>
              <span>{a.nome}</span>
            </button>
          ))}
        </div>

        {/* Corpo: Preview à esquerda + Grade à direita */}
        <div className="flex-1 min-h-0 flex gap-2.5 p-2.5 overflow-hidden">
          {/* Coluna de Preview */}
          <div className="w-[144px] sm:w-[168px] shrink-0 flex flex-col gap-2">
            <div
              className="flex-1 min-h-[128px] rounded-2xl border border-white/15 flex flex-col items-center justify-center relative overflow-hidden p-2"
              style={{ background: 'radial-gradient(circle at 50% 65%, #347a49, #102016)' }}
            >
              <PreviewBonecoLoja visual={visualPreview} dir={dirPreview} />
              <span className="text-[10px] font-black text-white/90 text-center leading-tight mt-1 px-1 truncate max-w-full">
                {previewItem ? previewItem.nome : 'Seu visual'}
              </span>
              {previewItem?.descricao && (
                <span className="text-[9px] text-emerald-100/80 text-center leading-tight mt-0.5 line-clamp-2">
                  {previewItem.descricao}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setDirPreview(d => (d + 1) % 4)}
              className="h-8 rounded-xl bg-white/10 border border-white/15 text-[11px] font-black text-white flex items-center justify-center gap-1 active:scale-95 shrink-0"
            >
              <span><Icone n="ciclo" /></span>
              <span>Girar ({ROTULOS_DIR[dirPreview]})</span>
            </button>
          </div>

          {/* Lista de itens */}
          <div
            className="flex-1 min-w-0 overflow-y-auto overscroll-contain pr-0.5"
            style={{ touchAction: 'pan-y' }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {itens.map(item => {
                const comprado = compradosSet.has(item.id);
                const equipado = comprado && cosmeticoEstaEquipado(visualAtual, item);
                const selecionado = previewItem?.id === item.id;
                const podeComprar = moedas >= item.preco;

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setPreviewItem(item);
                      if (item.categoria === 'costas') setDirPreview(2);
                    }}
                    className={`rounded-2xl p-2 border flex flex-col justify-between gap-2 cursor-pointer transition ${
                      selecionado
                        ? 'bg-emerald-900/45 border-[#facc15]'
                        : item.especial
                          ? 'bg-purple-950/35 border-purple-400/40'
                          : 'bg-white/[0.06] border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {item.previewCor ? (
                        <span
                          className="w-9 h-9 rounded-xl border-2 border-white/40 shrink-0 shadow"
                          style={{ background: item.previewCor }}
                        />
                      ) : (
                        <span className="w-9 h-9 rounded-xl bg-black/35 border border-white/20 flex items-center justify-center text-lg shrink-0">
                          <Icone n={item.icone} />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <p className="font-black text-xs leading-tight truncate">{item.nome}</p>
                          {item.especial && (
                            <span className="px-1 py-[1px] rounded bg-amber-400/25 border border-amber-300/50 text-[#fde047] text-[8.5px] font-black shrink-0">
                              VIP
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] font-bold text-[#ffe066] mt-0.5 tabular-nums">
                          {comprado ? (equipado ? 'Equipado' : 'Comprado') : `${item.preco.toLocaleString('pt-BR')}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-white/10">
                      {comprado ? (
                        <button
                          type="button"
                          disabled={equipado}
                          onClick={e => {
                            e.stopPropagation();
                            onEquipar(item);
                          }}
                          className={`px-3 h-7 rounded-lg text-[11px] font-black transition active:scale-95 ${
                            equipado
                              ? 'bg-[#facc15] text-[#2b1a00]'
                              : 'bg-emerald-500 text-[#052e16]'
                          }`}
                        >
                          {equipado ? 'Equipado' : 'Equipar'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!podeComprar}
                          onClick={e => {
                            e.stopPropagation();
                            onComprar(item);
                          }}
                          className={`px-3 h-7 rounded-lg text-[11px] font-black transition active:scale-95 ${
                            podeComprar
                              ? 'bg-gradient-to-b from-[#ffe066] to-[#f59e0b] text-[#2b1a00] shadow'
                              : 'bg-white/10 text-white/40'
                          }`}
                        >
                          Comprar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

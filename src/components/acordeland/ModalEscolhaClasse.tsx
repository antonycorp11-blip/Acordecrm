import { useState } from 'react';
import { LISTA_CLASSES, armaInicialDaClasse, type ClasseId } from './classes';

import { Icone } from './Icone';
export function ModalEscolhaClasse({
  onEscolher,
}: {
  onEscolher: (classe: ClasseId) => void;
}) {
  const [selecionada, setSelecionada] = useState<ClasseId>('espada');

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2.5">
      <div className="w-full max-w-2xl max-h-[92vh] bg-[#1e140e] text-white rounded-3xl border-2 border-[#ffcc22]/60 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-4 py-2.5 bg-[#2a1b12] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xl"><Icone n="brilho" /></span>
            <div className="min-w-0">
              <h2 className="font-black text-sm sm:text-base leading-tight truncate">
                Escolha sua Classe de Combate
              </h2>
              <p className="text-[11px] text-white/70 truncate">
                Escolha uma vez o estilo da sua arma na Accord Land
              </p>
            </div>
          </div>
        </div>

        <div
          className="flex-1 overflow-y-auto overscroll-contain p-3 grid grid-cols-2 gap-2"
          style={{ touchAction: 'pan-y' }}
        >
          {LISTA_CLASSES.map(cl => {
            const ativa = selecionada === cl.id;
            const armaIni = armaInicialDaClasse(cl.id);
            return (
              <button
                key={cl.id}
                type="button"
                onClick={() => setSelecionada(cl.id)}
                className={`text-left rounded-2xl p-2.5 border-2 transition-colors flex flex-col gap-1.5 ${
                  ativa
                    ? 'bg-[#3b2412] border-[#ffcc22] shadow-lg'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-xl shrink-0 border border-white/15"
                      style={{ background: cl.corEscura }}
                    >
                      <Icone n={cl.icone} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-black text-sm leading-tight truncate" style={{ color: cl.cor }}>
                        {cl.nome}
                      </p>
                      <p className="text-[11px] font-bold text-white/85 truncate">
                        Arma: {cl.armaNome}
                      </p>
                    </div>
                  </div>
                  {ativa && (
                    <span className="px-2 py-0.5 rounded-lg bg-[#ffcc22] text-[#2b1a00] text-[10px] font-black shrink-0">
                      OK
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-white/80 leading-snug">{cl.resumo}</p>
                <p className="text-[10px] text-[#ffe066] font-bold truncate">
                  Inicial: {armaIni.nome}
                </p>
              </button>
            );
          })}
        </div>

        <div className="px-4 py-2.5 bg-[#2a1b12] border-t border-white/10 flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] text-white/70">
            Você desbloqueia novas magias e armas na <Icone n="orbe" /> Sala das Magias.
          </span>
          <button
            type="button"
            onClick={() => onEscolher(selecionada)}
            data-tutorial="classe"
            className="px-5 h-10 rounded-2xl bg-gradient-to-b from-[#ffe066] to-[#f9a825] text-[#2b1a00] font-black text-xs sm:text-sm shadow shrink-0"
          >
            Confirmar Classe <Icone n="play" />
          </button>
        </div>
      </div>
    </div>
  );
}

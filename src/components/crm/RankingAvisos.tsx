// Peças do Ranking no visual novo do CRM (tablet/PC): contagem da temporada e hora dupla.
// Mesma lógica dos componentes do jogo (SeasonCountdown / HoraDuplaBanner), só com outro visual.
import React, { useEffect, useState } from 'react';
import { Clock, Flame } from 'lucide-react';
import { getHoraDuplaClientInfo } from '../HoraDuplaBanner';

/** true quando a tela tem 768px ou mais (tablet/PC). */
export function useTelaGrande(): boolean {
  const consulta = '(min-width: 768px)';
  const [grande, setGrande] = useState<boolean>(() => typeof window !== 'undefined' && window.matchMedia(consulta).matches);
  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const mudar = () => setGrande(mq.matches);
    mudar();
    mq.addEventListener('change', mudar);
    return () => mq.removeEventListener('change', mudar);
  }, []);
  return grande;
}

const doisDigitos = (n: number) => String(n).padStart(2, '0');

/** Quanto falta para acabar a temporada. */
export function ContagemTemporadaCrm({ dataFim, nome }: { dataFim: string; nome: string }) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const resto = Math.max(0, new Date(dataFim).getTime() - agora);
  const dias = Math.floor(resto / 86400000);
  const horas = Math.floor((resto % 86400000) / 3600000);
  const min = Math.floor((resto % 3600000) / 60000);
  const seg = Math.floor((resto % 60000) / 1000);
  return (
    <section className="crm-card">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="crm-card-title"><Clock size={18} className="text-[#c95800]" /> {nome}</h2>
        <span className={`crm-pill ${resto > 0 ? 'crm-pill-green' : 'crm-pill-red'}`}>{resto > 0 ? 'Em andamento' : 'Encerrada'}</span>
      </div>
      {resto > 0 ? (
        <div className="grid grid-cols-4 gap-2 text-center">
          {[[dias, 'dias'], [horas, 'horas'], [min, 'min'], [seg, 'seg']].map(([v, r]) => (
            <div key={String(r)} className="rounded-[12px] bg-[#f1e8da] py-2">
              <div className="text-[1.5rem] font-extrabold leading-none [font-family:Manrope,sans-serif]">{doisDigitos(Number(v))}</div>
              <div className="text-[.75rem] text-[#6e5d4f] mt-1">{r}</div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-[#6e5d4f]">A temporada acabou. A próxima começa em breve.</p>
      )}
    </section>
  );
}

type InfoHora = ReturnType<typeof getHoraDuplaClientInfo>;

/** Hora dupla de XP (mesma API da faixa do jogo). */
export function HoraDuplaCrm() {
  const [info, setInfo] = useState<InfoHora>(() => getHoraDuplaClientInfo());
  const [segundos, setSegundos] = useState<number>(() => {
    const i = getHoraDuplaClientInfo();
    return i.isActive ? i.secondsRemaining : i.secondsUntilStart;
  });

  useEffect(() => {
    const buscar = async () => {
      try {
        const r = await fetch('/api/gamificacao/hora-dupla');
        if (r.ok) {
          const j = await r.json();
          if (j && j.formattedWindow) {
            setInfo(j);
            setSegundos(j.isActive ? j.secondsRemaining || 0 : j.secondsUntilStart || 0);
            return;
          }
        }
      } catch { /* usa o cálculo local */ }
      const l = getHoraDuplaClientInfo();
      setInfo(l);
      setSegundos(l.isActive ? l.secondsRemaining : l.secondsUntilStart);
    };
    buscar();
    const t = setInterval(buscar, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setSegundos((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;
  const tempo = h > 0 ? `${doisDigitos(h)}:${doisDigitos(m)}:${doisDigitos(s)}` : `${doisDigitos(m)}:${doisDigitos(s)}`;

  return (
    <section className={`crm-card ${info.isActive ? 'crm-card-dark' : ''}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="crm-card-title"><Flame size={18} className={info.isActive ? 'text-[#ff9b54]' : 'text-[#c95800]'} /> Hora dupla de XP</h2>
        <span className={`crm-pill ${info.isActive ? 'crm-pill-orange' : ''}`}>{info.formattedWindow}</span>
      </div>
      <p className={`text-sm mt-2 ${info.isActive ? 'text-[#f9f2e6cc]' : 'text-[#6e5d4f]'}`}>
        {info.isActive ? 'Agora os alunos ganham XP em dobro. Termina em ' : 'Próxima hora dupla começa em '}
        <strong className={info.isActive ? 'text-white' : 'text-[#21160f]'}>{tempo}</strong>
      </p>
    </section>
  );
}

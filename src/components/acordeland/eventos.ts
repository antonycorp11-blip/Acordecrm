// Agenda compartilhada sem servidor. Todas as datas usam o relógio de Cuiabá.
const formato = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Cuiaba', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export type AgendaMusical = {
  data: string;
  hora: number;
  minuto: number;
  horasXp: number[];
  xpDobrado: boolean;
  proximoXp: string;
  raidId: string | null;
  proximaRaid: string;
  avisoRaid: boolean;
};

export function obterAgendaMusical(agora = new Date()): AgendaMusical {
  const partes = Object.fromEntries(formato.formatToParts(agora).map(p => [p.type, p.value]));
  const data = `${partes.year}-${partes.month}-${partes.day}`;
  const hora = Number(partes.hour);
  const minuto = Number(partes.minute);
  // Hash da data: dois horários distintos entre 15h e 21h, iguais para todos.
  let semente = 2166136261;
  for (const char of data) semente = Math.imul(semente ^ char.charCodeAt(0), 16777619) >>> 0;
  const opcoes = [15, 16, 17, 18, 19, 20, 21];
  const primeira = opcoes.splice(semente % opcoes.length, 1)[0];
  const segunda = opcoes[((Math.floor(semente / 7) ^ (semente >>> 16)) >>> 0) % opcoes.length];
  const horasXp = [primeira, segunda].sort((a, b) => a - b);
  const xpDobrado = horasXp.includes(hora);
  const proximoXpHora = horasXp.find(h => h > hora);
  const proximoXp = proximoXpHora === undefined ? 'amanhã (sorteio diário)' : `${proximoXpHora}:00`;
  const horasRaid = [12, 19, 21];
  const raidHora = horasRaid.find(h => h === hora && minuto < 30);
  const proximaHora = horasRaid.find(h => h * 60 > hora * 60 + minuto);
  return {
    data, hora, minuto, horasXp, xpDobrado, proximoXp,
    raidId: raidHora === undefined ? null : `${data}_${raidHora}`,
    proximaRaid: proximaHora === undefined ? 'amanhã 12:00' : `${proximaHora}:00`,
    avisoRaid: proximaHora !== undefined && proximaHora * 60 - (hora * 60 + minuto) <= 15,
  };
}

// Montarias próprias da Accord Land: retângulos simples para celulares modestos.
export type MontariaId = 'corcel_baiao' | 'lobo_sincopa' | 'cervo_bossa';
export const MONTARIAS: Record<MontariaId, { nome: string; descricao: string; cor: string; detalhe: string }> = {
  corcel_baiao: { nome: 'Corcel do Baião', descricao: 'Galopa no 2/4: zabumba no tempo forte, triângulo no contratempo.', cor: '#d97706', detalhe: '#facc15' },
  lobo_sincopa: { nome: 'Lobo da Síncope', descricao: 'Acentua a parte fraca do pulso, como a síncope no samba.', cor: '#64748b', detalhe: '#a78bfa' },
  cervo_bossa: { nome: 'Cervo da Bossa', descricao: 'Passos suaves sobre acordes com sétima maior e nona.', cor: '#16a34a', detalhe: '#67e8f9' },
};
export function ehMontariaId(v: unknown): v is MontariaId { return typeof v === 'string' && v in MONTARIAS; }
export function desenharMontaria(c: CanvasRenderingContext2D, id: MontariaId | null | undefined, x: number, y: number, dir: number, passo: number) {
  if (!id || !MONTARIAS[id]) return;
  const { cor, detalhe } = MONTARIAS[id];
  const r = (dx: number, dy: number, w: number, h: number, color: string) => { c.fillStyle = color; c.fillRect(Math.round(x + dx), Math.round(y + dy), w, h); };
  const balanco = Math.floor(Math.sin(passo) * 2);
  r(-11, -8, 22, 11, '#21140f'); r(-10, -7, 20, 9, cor);
  r(-8, 1, 4, 8 + balanco, '#21140f'); r(5, 1, 4, 8 - balanco, '#21140f');
  const lado = dir === 1 ? -1 : 1;
  r(lado * 8 - (lado < 0 ? 7 : 0), -14, 7, 10, '#21140f');
  r(lado * 8 - (lado < 0 ? 6 : 0), -13, 6, 8, cor);
  r(lado * 10 - (lado < 0 ? 6 : 0), -11, 2, 2, detalhe);
  if (id === 'cervo_bossa') { r(-8, -19, 2, 7, detalhe); r(6, -19, 2, 7, detalhe); }
  if (id === 'lobo_sincopa') { r(-9, -17, 4, 5, detalhe); r(5, -17, 4, 5, detalhe); }
  if (id === 'corcel_baiao') { r(-10, -12, 3, 5, detalhe); r(8, -7, 4, 3, detalhe); }
}
export function concederMontaria(id: MontariaId): boolean {
  try {
    const salvo = JSON.parse(localStorage.getItem('accordland_v1') || '{}');
    const atuais: string[] = Array.isArray(salvo.montarias) ? salvo.montarias : [];
    if (atuais.includes(id)) return false;
    localStorage.setItem('accordland_v1', JSON.stringify({ ...salvo, montarias: [...atuais, id] }));
    window.dispatchEvent(new Event('accordland_montaria'));
    return true;
  } catch { return false; }
}

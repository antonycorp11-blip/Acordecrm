// Períodos em que a escola está fechada. Para um novo recesso, acrescente uma linha.
export const RECESSOS = [
  { inicio: '2026-12-23', fim: '2027-01-04', nome: 'Recesso escolar' },
];

/** Recesso em que a data (aaaa-mm-dd) cai, ou undefined. */
export const recessoDe = (data: string) => RECESSOS.find(r => data >= r.inicio && data <= r.fim);

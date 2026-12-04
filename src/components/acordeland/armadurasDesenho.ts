import { COR_RARIDADE, nivelArmadura, obterArmaduraPorId, type PecaArmadura } from './armaduras';

type Retangulo = (x: number, y: number, w: number, h: number, cor: string) => void;
const ESCURO = '#171422';
const PALETAS: Record<string, [string, string, string]> = {
  ensaio: ['#64748b','#cbd5e1','#334155'], samba: ['#e87927','#ffe483','#8f3f20'],
  folk: ['#885937','#e8b776','#4a2e24'], estudio: ['#4b6883','#a8e2e8','#26364d'],
  jazz: ['#45415f','#d8c298','#25233d'], rock: ['#9b263d','#f58870','#3c172a'],
  bossa: ['#358c8c','#b7f0dd','#1d525d'], blues: ['#2756a2','#8ed2f2','#182d61'],
  opera: ['#9b397a','#f5acd7','#4c1d54'], maestro: ['#302d52','#f4dfaf','#161729'],
  clave: ['#7645b7','#d8b4fe','#34205b'], ritual: ['#b14d41','#ffbc80','#582830'],
  orquestra: ['#c29330','#fff1a6','#67431b'], celestial: ['#6a9ada','#f6f7ff','#314576'],
  trovao: ['#4652b0','#f4ed85','#22265b'], tempo: ['#a36bba','#f4d2fb','#4c325e'],
};

// A mesma rotina desenha a peça no jogador e nas miniaturas da Armaria.
export function desenharPecaArmadura(R: Retangulo, id: string | undefined, peca: PecaArmadura, agora = 0): void {
  const a = obterArmaduraPorId(id);
  if (!a || a.peca !== peca) return;
  const [cor, luz, sombra] = PALETAS[a.tema];
  const n = nivelArmadura(id);
  const metal = COR_RARIDADE[a.raridade];
  const brilhante = a.raridade === 'epica' || a.raridade === 'lendaria';
  const varia = a.tema.charCodeAt(0) % 3;
  if (peca === 'capacete') {
    // Formatos distintos: cartola, coroa, fone, máscara, chapéu ou elmo.
    if (['maestro','jazz','folk','samba','blues'].includes(a.tema)) {
      R(-2,-2,16,2,ESCURO); R(-1,-1.5,14,1.4,luz);
      R(1,-7,10,6,ESCURO); R(2,-6,8,5,cor); R(2,-3,8,1,sombra);
      if (a.tema === 'maestro') { R(4,-6,4,3,luz); R(5,-5,2,2,metal); }
      else { R(2,-2.5,8,1,metal); R(4,-5,3,1,luz); }
    } else if (a.tema === 'estudio') {
      R(-2,-2,3,8,ESCURO); R(11,-2,3,8,ESCURO); R(-1,-1,2,6,cor); R(11,-1,2,6,cor);
      R(-1,0,2,3,luz); R(11,0,2,3,luz); R(0,-5,12,3,ESCURO); R(1,-4,10,2,metal);
    } else if (['rock','ritual','trovao'].includes(a.tema)) {
      R(-1,-3,14,5,ESCURO); R(0,-2,12,4,cor);
      for (let i=0;i<3;i++) { R(i*4,-5-(i===1?2:0),3,4,ESCURO); R(i*4+.5,-4-(i===1?2:0),2,3,luz); }
      R(2,0,8,1,metal);
    } else if (['orquestra','clave','tempo'].includes(a.tema)) {
      R(-1,-2,14,4,ESCURO); R(0,-1,12,3,cor);
      for (let i=0;i<4;i++) { R(i*3,-5-(i===1||i===2?2:0),2,5,ESCURO); R(i*3+.4,-4-(i===1||i===2?2:0),1.2,4,luz); }
      R(5,-3,2,3,metal);
    } else {
      R(-1,-3,14,5,ESCURO); R(0,-2,12,4,cor); R(2,-4,8,2,ESCURO); R(3,-3.5,6,1.5,luz);
      R(5,-2,2,3,metal);
    }
  } else if (peca === 'peito') {
    const ombro = ['opera','orquestra','celestial','trovao'].includes(a.tema) ? 3 : 1;
    R(-ombro,9,12+ombro*2,10,ESCURO); R(1,10,10,8,cor);
    R(-ombro+.5,10,2+ombro,4,sombra); R(10-ombro/2,10,1+ombro,4,sombra);
    R(2,10,8,1,luz); R(2,17,8,1,sombra);
    if (['maestro','jazz','bossa','blues','folk'].includes(a.tema)) {
      R(5,11,2,6,ESCURO); R(5.5,11,1,6,luz); R(3,13,1,1,metal); R(8,15,1,1,metal);
      if (a.tema === 'maestro') { R(2,18,8,2,ESCURO); R(3,18,6,1,metal); }
    } else if (['rock','trovao','ritual'].includes(a.tema)) {
      R(2,12,8,5,sombra); R(3,12,2,5,metal); R(7,12,2,5,metal);
      R(5,13,2,2,luz); R(0,16,12,2,ESCURO);
    } else if (a.tema === 'estudio') {
      R(3,12,6,5,ESCURO); R(4,13,4,3,luz); R(5,13.5,2,2,sombra);
      R(1,16,2,2,metal); R(9,16,2,2,metal);
    } else if (['clave','celestial','tempo','orquestra'].includes(a.tema)) {
      R(5,11,2,6,metal); R(3,13,6,1,luz); R(4,15,4,1,sombra);
      R(-1,12,2,6,luz); R(11,12,2,6,luz);
    } else {
      for (let i=0;i<3;i++) R(3+i*2,12+i%2,1,4,metal);
      R(2,17,8,1,luz);
    }
  } else {
    for (const x of [1,7]) {
      R(x,18,4,6,ESCURO); R(x+.5,18.5,3,4,cor);
      R(x-.5,22,5,2,ESCURO); R(x,22,4,1,luz);
      if (['rock','trovao','ritual'].includes(a.tema)) { R(x+1,19,2,1,metal); R(x+1,21,2,1,metal); }
      else if (['opera','celestial','orquestra'].includes(a.tema)) { R(x,19,1,3,luz); R(x+3,19,1,3,luz); R(x+1,21,2,1,metal); }
      else { R(x+1,19+varia%2,2,1,metal); }
    }
  }
  if (brilhante || n >= 7) {
    const yy = peca === 'capacete' ? -5 : peca === 'peito' ? 11 : 19;
    R(6,yy,1.5,1.5,metal);
    if (a.raridade === 'lendaria' || n >= 7) {
      const pulso = agora ? Math.sin(agora / 280 + a.tema.length) : 1;
      if (pulso > -.2) { R(-3,yy+2,1,1,luz); R(14,yy-1,1,1,luz); }
      if (n >= 7) { R(2,yy-1,1,1,'#ffffff'); R(10,yy+3,1,1,'#ffffff'); }
    }
  }
}

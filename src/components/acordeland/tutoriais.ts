// Guias locais: cada passo só avança quando a ação do jogo acontece.
export type TutorialId = 'combate' | 'magias' | 'atributos' | 'classe' | 'armaria' | 'bosses' | 'casa' | 'mundo';
export type PassoGuiado = { acao: string; alvo?: string; texto: string };
export type TutorialDef = { id: TutorialId; titulo: string; icone: string; passos: PassoGuiado[] };

export const TUTORIAIS: TutorialDef[] = [
  { id: 'combate', titulo: 'Primeiros passos', icone: 'espada', passos: [
    { acao: 'andar', alvo: 'joystick', texto: 'Arraste o joystick e caminhe. Em 4/4, o primeiro tempo inicia cada grupo de quatro pulsos.' },
    { acao: 'atacar', alvo: 'atacar', texto: 'Toque em Atacar perto do Desafinado. Um acento musical destaca uma nota com mais força.' },
    { acao: 'matar_monstro', alvo: 'atacar', texto: 'No Pântano ao Norte, derrote um Desafinado; é o objetivo do capítulo inicial. Dissonância cria tensão que pede resolução.' },
    { acao: 'dash', alvo: 'dash', texto: 'Toque em Dash e espere a recarga. Síncope desloca o acento para fora do tempo forte, como um avanço inesperado.' },
  ] },
  { id: 'magias', titulo: 'Magias e recarga', icone: 'orbe', passos: [
    { acao: 'skill1', alvo: 'skill1', texto: 'Use a primeira magia. Dó, Mi e Sol formam uma tríade maior: três sons com funções diferentes.' },
    { acao: 'skill2', alvo: 'skill2', texto: 'Use a segunda magia. Trocar Mi por Mi bemol forma uma tríade menor; aqui cada magia também tem efeito próprio.' },
    { acao: 'recarga', alvo: 'skill2', texto: 'Espere o número sumir e use a segunda magia outra vez. Na música, a pausa também ocupa tempo no compasso.' },
  ] },
  { id: 'atributos', titulo: 'Nível e atributos', icone: 'grafico', passos: [
    { acao: 'abrir_atributos', alvo: 'menu', texto: 'Ao subir de nível, abra Menu e Atributos. Andamento é a velocidade dos pulsos; seus pontos também mudam a velocidade do músico.' },
    { acao: 'distribuir_atributo', alvo: 'atributo', texto: 'Distribua um ponto e confirme. Força aumenta dano; Agilidade, velocidade; Vida, resistência; Ritmo, crítico e recarga.' },
  ] },
  { id: 'classe', titulo: 'Classe e Sala das Magias', icone: 'clave', passos: [
    { acao: 'escolher_classe', alvo: 'classe', texto: 'Escolha a classe e confirme. Timbre é o que faz violão e piano soarem diferentes mesmo na mesma nota.' },
    { acao: 'abrir_magias', alvo: 'npc_magias', texto: 'Na Sala das Magias, fale com Arquimaga Clave. Novas magias pedem nível e recursos.' },
    { acao: 'desbloquear_magia', alvo: 'desbloquear_magia', texto: 'Desbloqueie uma magia disponível e depois escolha seu botão. Como um acorde, cada nota ocupa um lugar.' },
    { acao: 'equipar_magia', alvo: 'equipar_magia', texto: 'Equipe a nova magia no botão 1 ou 2. A combinação de timbres muda seu combate.' },
    { acao: 'forjar_arma', alvo: 'forjar_arma', texto: 'Na aba Forja, forje uma arma quando tiver os requisitos. Ela já entra equipada.' },
    { acao: 'equipar_arma', alvo: 'equipar_arma', texto: 'Toque em Equipar para trocar de arma. Compare alcance e dano antes da próxima batalha.' },
  ] },
  { id: 'armaria', titulo: 'Armaria e fragmentos', icone: 'escudo', passos: [
    { acao: 'abrir_armaria', alvo: 'npc_armaria', texto: 'Fale com a Armaria. A caixa do violão amplifica a vibração das cordas; capacete, peito e botas defendem o músico.' },
    { acao: 'ver_fragmentos', alvo: 'armaria_bosses', texto: 'Abra Bosses na Armaria. Cada boss deixa fragmentos da sua coleção.' },
    { acao: 'forjar_armadura', alvo: 'forjar_armadura', texto: 'Na Forja, use fragmentos e moedas para criar uma peça quando tiver recursos.' },
    { acao: 'equipar_armadura', alvo: 'equipar_armadura', texto: 'Na Mochila, escolha a peça e toque em Equipar. Defesa reduz o dano recebido.' },
    { acao: 'aprimorar_armadura', alvo: 'aprimorar_armadura', texto: 'Aprimore a peça quando juntar mais fragmentos. A defesa cresce a cada nível.' },
  ] },
  { id: 'bosses', titulo: 'Bosses, runs e grupo', icone: 'coroa', passos: [
    { acao: 'entrar_land', alvo: 'portal', texto: 'Entre no Pântano pelo Norte ou use portais para Deserto e Picos. Os bosses ficam nas arenas dessas Lands.' },
    { acao: 'abrir_registro', alvo: 'menu', texto: 'Abra o Registro de Bosses no Menu. Cada Run cresce como um crescendo: volume aumentando aos poucos.' },
    { acao: 'abrir_grupo', alvo: 'menu', texto: 'Abra Grupo e convide músicos. Um conjunto forte enfrenta melhor o boss.' },
    { acao: 'abrir_bau', alvo: 'joystick', texto: 'Derrote um boss e aproxime-se do Baú Especial no chão. Ele guarda fragmentos para a Armaria.' },
  ] },
  { id: 'casa', titulo: 'Casa e decoração', icone: 'casa', passos: [
    { acao: 'comprar_lote', alvo: 'comprar_lote', texto: 'No Bosque das Cordas, compre um lote disponível. A casa começa como uma melodia em construção.' },
    { acao: 'abrir_construcao', alvo: 'construir', texto: 'Toque em Construir. Madeira e pedra sustentam cada etapa; na acústica, materiais também mudam a reverberação.' },
    { acao: 'iniciar_etapa', alvo: 'iniciar_etapa', texto: 'Inicie uma etapa quando tiver recursos. A construção segue por partes, como compassos.' },
    { acao: 'expandir_lote', alvo: 'expandir_lote', texto: 'Quando puder, expanda o lote para ganhar espaço para novas ideias.' },
    { acao: 'decorar', alvo: 'decorar', texto: 'Entre na casa pronta e toque em Decorar para colocar móveis. Faça seu próprio estúdio.' },
    { acao: 'colocar_movel', alvo: 'colocar_movel', texto: 'Escolha um móvel comprado e coloque dentro da casa. Monte um espaço para ensaiar.' },
  ] },
  { id: 'mundo', titulo: 'Missões e mundo online', icone: 'pergaminho', passos: [
    { acao: 'abrir_missoes', alvo: 'missoes', texto: 'Abra Missões. Praticar um pouco todo dia ajuda a sentir o pulso constante de uma música.' },
    { acao: 'ver_telao', alvo: 'telao', texto: 'Na praça, toque em um telão para ver o ranking de XP, poder, abates ou PVP.' },
    { acao: 'ver_arena', alvo: 'arena', texto: 'Abra a aba Arena no ranking. O Coliseu está em reforma, mas sua classificação continua visível.' },
    { acao: 'entrar_pvp', alvo: 'portal', texto: 'Entre em uma Land de combate: lá o PVP vale. Vila, salas e Bosque das Cordas são zonas seguras.' },
  ] },
];

export const CHAVE_TUTORIAIS = 'accordland_tutoriais_v1';
export function emitirAcaoTutorial(acao: string) {
  window.dispatchEvent(new CustomEvent('accordland_tutorial_acao', { detail: acao }));
}

// Save na nuvem da Accord Land: guarda o save (localStorage 'accordland_v1') no servidor
// para o jogador puxar a conta em outro aparelho (celular, tablet).
// Regra: se este aparelho não mudou desde a última sincronização e a nuvem é mais nova, puxa a nuvem.
// Se não há registro de sincronização (aparelho novo ou primeira vez), fica o save com mais progresso.

const CHAVE_SAVE = 'accordland_v1';
const CHAVE_SYNC = 'accordland_nuvem_sync';
type Sync = { em: string; hash: string };

let geracao = 0;
/** Muda quando um save da nuvem substitui o deste aparelho (o jogo antigo não pode mais gravar por cima). */
export const geracaoNuvem = () => geracao;

const token = () => { try { return localStorage.getItem('acorde_token') || ''; } catch { return ''; } };
function hash(s: string) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return `${s.length}:${h}`; }
function lerSync(): Sync | null { try { const x = JSON.parse(localStorage.getItem(CHAVE_SYNC) || 'null'); return x && x.em && x.hash ? x : null; } catch { return null; } }
function gravarSync(s: Sync) { try { localStorage.setItem(CHAVE_SYNC, JSON.stringify(s)); } catch { /* */ } }
function progresso(sv: { nivel?: unknown; xp?: unknown } | null) { return sv ? (Math.floor(Number(sv.nivel) || 1) * 1e9) + Math.floor(Number(sv.xp) || 0) : -1; }

/** Busca o save da nuvem. Devolve true quando trocou o save deste aparelho. */
export async function puxarSaveNuvem(): Promise<boolean> {
  const tk = token();
  if (!tk) return false;
  try {
    const r = await fetch('/api/accordland/save', { headers: { Authorization: `Bearer ${tk}` } });
    if (!r.ok) return false;
    const d = await r.json();
    if (!d?.save || typeof d.save !== 'object') return false;
    const localStr = localStorage.getItem(CHAVE_SAVE);
    let usarNuvem = false;
    if (!localStr) usarNuvem = true;
    else {
      const sync = lerSync();
      const localMudou = !sync || sync.hash !== hash(localStr);
      const nuvemMaisNova = !sync || new Date(d.salvo_em).getTime() > new Date(sync.em).getTime();
      if (!localMudou && nuvemMaisNova) usarNuvem = true;
      else if (localMudou && nuvemMaisNova) {
        let local: unknown = null; try { local = JSON.parse(localStr); } catch { /* */ }
        usarNuvem = progresso(d.save) > progresso(local as { nivel?: unknown; xp?: unknown });
      }
    }
    if (!usarNuvem) return false;
    const s = JSON.stringify(d.save);
    geracao++;
    localStorage.setItem(CHAVE_SAVE, s);
    gravarSync({ em: d.salvo_em || new Date().toISOString(), hash: hash(s) });
    return true;
  } catch { return false; }
}

let enviando = false;
/** Envia o save deste aparelho se ele mudou desde a última sincronização. */
export async function enviarSaveNuvem(): Promise<void> {
  const tk = token();
  if (!tk || enviando) return;
  try {
    const localStr = localStorage.getItem(CHAVE_SAVE);
    if (!localStr) return;
    const h = hash(localStr);
    if (lerSync()?.hash === h) return;
    enviando = true;
    const r = await fetch('/api/accordland/save', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tk}` },
      body: JSON.stringify({ save: JSON.parse(localStr) }), keepalive: localStr.length < 60_000,
    });
    if (r.status === 409) {
      // A nuvem tem nível maior: este aparelho está com save velho. Troca pelo da nuvem e recarrega.
      const n = await r.json().catch(() => null);
      if (n?.save && typeof n.save === 'object') {
        const s = JSON.stringify(n.save);
        geracao++;
        localStorage.setItem(CHAVE_SAVE, s);
        gravarSync({ em: n.salvo_em || new Date().toISOString(), hash: hash(s) });
        window.location.reload();
      }
      return;
    }
    if (!r.ok) return;
    const d = await r.json().catch(() => ({}));
    gravarSync({ em: d.salvo_em || new Date().toISOString(), hash: h });
  } catch { /* sem internet: tenta de novo depois */ }
  finally { enviando = false; }
}

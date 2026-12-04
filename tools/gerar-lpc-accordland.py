"""Extrai atlas compactos do Vaelmor para a Accord Land (Pillow).

Uso: python3 tools/gerar-lpc-accordland.py /caminho/para/vaelmof
Cada PNG tem 15 colunas x 4 direções: parado, 8 passos, 6 golpes.
"""
import json
import sys
from pathlib import Path

from PIL import Image

ORIGEM = Path(sys.argv[1]) / 'public/assets/sprites'
DESTINO = Path(__file__).resolve().parents[1] / 'public/accordland/lpc'
DESTINO.mkdir(parents=True, exist_ok=True)
TRAJES = (
    'squire', 'leather', 'hunter', 'plate', 'legion', 'arcane',
    'g_vestes-do-aprendiz', 'g_vestes-runicas', 'g_placas-runicas',
    'g_legionaria-do-sol', 'g_couraca-do-falcao',
    'g_manto-do-andarilho-eterno', 'g_armadura-do-dragao-negro',
)


def extrair(nome: str, golpe: str = 'slash') -> None:
    stem = ORIGEM / nome
    if not stem.with_suffix('.png').exists():
        return
    atlas = Image.open(stem.with_suffix('.png')).convert('RGBA')
    frames = json.loads(stem.with_suffix('.json').read_text())['frames']
    saida = Image.new('RGBA', (15 * 64, 4 * 64))
    direcoes = (2, 1, 3, 0)  # baixo, esquerda, direita, cima
    for d, lpc in enumerate(direcoes):
        indices = [(8 + lpc) * 13] + [(8 + lpc) * 13 + i for i in range(1, 9)]
        # O ataque usa seis quadros da mesma linha.
        linha = 12 if golpe == 'slash' else 4 if golpe == 'thrust' else 16
        indices = indices[:9] + [(linha + lpc) * 13 + i for i in range(6)]
        for col, numero in enumerate(indices):
            f = frames.get(str(numero))
            if not f:
                continue
            r, off = f['frame'], f['spriteSourceSize']
            recorte = atlas.crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h']))
            saida.alpha_composite(recorte, (col * 64 + off['x'], d * 64 + off['y']))
    saida.save(DESTINO / f'{nome}.png', optimize=True)


for traje in TRAJES:
    extrair(f'outfit-{traje}', 'slash')
    extrair(f'outfit-{traje}-back', 'slash')
for arma, golpe in [('sword', 'slash'), ('bow', 'shoot'), ('staff', 'thrust'), ('greatsword', 'slash')]:
    for lado in ('bg', 'fg'):
        extrair(f'wpn-{arma}-{lado}', golpe)

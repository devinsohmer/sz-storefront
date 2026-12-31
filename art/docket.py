"""The docket sheet: lit paper tile, torn top edge, the ink left on that edge, and a marker swipe.
python3 docket.py paper.png ../public/redline"""
import numpy as np, sys
from PIL import Image
from scipy.ndimage import gaussian_filter as g, gaussian_filter1d as g1
src, out = sys.argv[1:3]; r = np.random.default_rng(11)
P = np.asarray(Image.open(src).convert('RGB').resize((512, 512), Image.LANCZOS))/255.
n = np.dstack([(P[..., 0]-.5)*2, (P[..., 1]-.5)*2, np.ones((512, 512))]); n /= np.linalg.norm(n, axis=2, keepdims=True)
L = np.array([-.62, .55, .56]); lit = np.clip((n*L).sum(2), 0, None)/L[2]
base = np.array([.815, .745, .630])                       # lamp-warm rag paper, as in the opening
sheet = base*(.925+.075*lit[..., None])*(1+(P[..., 2:]-.5)*.07)
save = lambda a, f, q=84: Image.fromarray((np.clip(a, 0, 1)*255+.5).astype('uint8')).save(f'{out}/{f}', quality=q, method=6)
save(sheet, 'sheet.webp', 80)
W, H = 2048, 128
def line(s, a): x = g1(r.normal(size=W), s, mode='wrap'); return x/x.std()*a
e = 44+line(150, 11)+line(38, 5)+line(9, 2.4)+line(2.2, 1.3)+line(.7, .6)
core = 5+np.abs(line(26, 4))+np.abs(line(4, 1.6))
y = np.arange(H)[:, None]; tile = np.tile(sheet, (1, 4, 1))[-H:]
d = y-e[None]; a = np.clip(d+.5, 0, 1); f = np.tile(P[..., 2], (1, 4))[-H:]
k = np.clip(1-(d-core[None]+(f-.5)*7)/1.6, 0, 1)[..., None]
torn = np.array([.95, .915, .85])*(.80+.5*f[..., None])
rgb = tile*(1-k)+torn*k
rgb *= 1-.16*np.exp(-np.clip(d-core, 0, None)/7)[..., None]*(1-k)     # the sheet dips just behind the tear
save(np.dstack([rgb, a]), 'torn.webp', 86)
save(np.rot90(np.dstack([rgb, a])), 'torn-side.webp', 86)     # the same tear, down the left of the bill
# ink that was struck through before the page tore: sits on the face, never on the white core
fib = g(r.normal(size=(H, W)), (.7, 14), mode='wrap'); fib /= fib.std()
low = core+15+line(60, 2.5)+line(5, 1.1)
ink = np.clip((low-d)/1.5+.5+fib*.55, 0, 1)*(1-k[..., 0])*a
col = np.array([.94, .34, .09])*(1+fib[..., None]*.05)
save(np.dstack([col*np.ones((H, W, 1)), ink*.9]), 'torn-ink.webp', 86)
# one swipe of the same marker
W, H = 900, 132
def ln(m, s, a): x = g1(r.normal(size=m), s); return x/x.std()*a
yy, xx = np.mgrid[0:H, 0:W].astype(float)
bow = 5*np.sin(xx/W*2.4+.3)-7*(xx/W)+ln(W, 60, 1.2)[None]
t = yy-H/2-bow+4; half = 41+ln(W, 40, 1.6)+ln(W, 5, .7)
br = np.repeat(g1(r.normal(size=H*2), 1.1)[:H][:, None], W, 1); br /= br.std()
grain = g(r.normal(size=(H, W)), (.8, 20)); grain /= grain.std()
lean = t*.34; x0 = 16+lean+br*3; x1 = W-26+lean+br*13
A = np.clip(half-np.abs(t)+.5, 0, 1)*np.clip((xx-x0)/2, 0, 1)*np.clip((x1-xx)/4+grain*.4, 0, 1)
dry = np.clip((xx/W-.72)/.28, 0, 1); A *= 1-np.clip(dry*(br*.55+grain*.45-.15), 0, .85)
edge = np.exp(-np.clip(half-np.abs(t), 0, None)/4)
C = np.array([.965, .40, .13])*(1-.13*edge[..., None])*(1+(br*.028+grain*.03)[..., None])
save(np.dstack([C, A*.94]), 'swipe.webp', 88)

"""The rest of the page lies on the desk: tiling wood, thermal receipt paper, folder card.
python3 desk.py paper.png ../public/redline"""
import numpy as np, sys
from PIL import Image
from scipy.ndimage import gaussian_filter as g, map_coordinates
src, out = sys.argv[1:3]; r = np.random.default_rng(5)
save = lambda a, f, q: Image.fromarray((np.clip(a, 0, 1)*255+.5).astype('uint8')).save(f'{out}/{f}', quality=q, method=6)
H, W = 768, 1024
def n(sy, sx): x = g(r.normal(size=(H, W)), (sy, sx), mode='wrap'); return x/x.std()
# grain runs across and drifts around slow figure
yy, xx = np.mgrid[0:H, 0:W].astype(float)
bend = n(60, 190)*16
warp = lambda a: map_coordinates(a, [yy+bend, xx], order=1, mode='wrap')
bands, fine, pores = warp(n(9, 260)), warp(n(1.3, 90)), warp(n(.7, 16))
pore = np.clip(pores-1.25, 0, 1.2)
h = fine*.5+bands*.25-pore*1.6                          # height, lit from up and left
lit = -(np.roll(h, -1, 0)-np.roll(h, 1, 0))*.5
v = .5+bands*.13+fine*.085+n(90, 150)*.07
v = np.clip(v, 0, 1)[..., None]
dark, warm = np.array([.045, .026, .017]), np.array([.255, .135, .072])
wood = (dark+(warm-dark)*v)*(1-.55*pore[..., None])*(1+lit[..., None]*.30)
save(wood, 'desk.webp', 78)
P = np.asarray(Image.open(src).convert('RGB').resize((512, 512), Image.LANCZOS))/255.
q = ((P[..., 0]-.5)*-.8+(P[..., 1]-.5)*.7)[..., None]    # same fibre relief as the sheet, much smoother
save(np.array([.925, .915, .885])*(1+q*.10+(P[..., 2:]-.5)*.03), 'receipt.webp', 80)
m = np.dstack([(P[..., 2]-.5)])
fleck = np.clip(g(r.normal(size=(512, 512)), .8, mode='wrap')/.35-2.1, 0, 1)[..., None]
save(np.array([.80, .655, .435])*(1+q*.16+m*.10)*(1-fleck*.18), 'folder.webp', 80)

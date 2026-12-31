"""Tileable paper: RG = surface normal, B = fibre density (ink wicks along it), A unused. python3 paper.py out.png"""
import numpy as np, sys
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as g
N = 1024; r = np.random.default_rng(7)
def blur(a, s): return g(a, s, mode='wrap')
h = np.zeros((N, N))
SS = 1
for n, w, a in ((5200, 1, .5), (900, 2, 1.0)):
    im = Image.new('L', (N, N)); d = ImageDraw.Draw(im)
    for _ in range(n):
        x, y = r.uniform(0, N, 2); t = r.uniform(0, 6.28); pts = [(x, y)]
        for _ in range(9):
            t += r.normal(0, .28); x += np.cos(t)*6; y += np.sin(t)*6; pts.append((x, y))
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                if any(-9 < p[0]+ox < N+9 and -9 < p[1]+oy < N+9 for p in pts):
                    d.line([(p[0]+ox, p[1]+oy) for p in pts], fill=int(r.uniform(90, 255)), width=w)
    h += a*blur(np.asarray(im)/255., .8)
tooth = blur(r.normal(size=(N, N)), 1.4); tooth /= tooth.std()
cloud = blur(r.normal(size=(N, N)), 26); cloud /= cloud.std()
z = h*.9 + tooth*.16 + cloud*.10
gx = (np.roll(z, -1, 1)-np.roll(z, 1, 1)); gy = (np.roll(z, -1, 0)-np.roll(z, 1, 0))
f = blur(h, .7); f = (f-f.mean())/f.std()*.16+.5+cloud*.03
o = np.stack([np.clip(.5-gx*.42, 0, 1), np.clip(.5+gy*.42, 0, 1), np.clip(f, 0, 1)], -1)
Image.fromarray((o*255).astype('uint8')).save(sys.argv[1])

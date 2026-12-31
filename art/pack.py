"""Turn the renders into web files. python3 pack.py renders_dir ../public/redline"""
import sys, os
from PIL import Image
r, o = sys.argv[1:3]; os.makedirs(o, exist_ok=True)
for v in ('tallA','tallB','wideA','wideB'):
    if os.path.exists(f'{r}/{v}.png'): Image.open(f'{r}/{v}.png').convert('RGB').save(f'{o}/{v}.webp', quality=86, method=6)
Image.open(f'{r}/page.png').convert('L').convert('RGB').save(f'{o}/page.webp', quality=82, method=6)
Image.open(f'{r}/paper.png').save(f'{o}/paper.webp', quality=80, method=6)
Image.open(f'{r}/marker.png').resize((700, 700), Image.LANCZOS).save(f'{o}/marker.webp', quality=88, method=6)
for f in sorted(os.listdir(o)): print(f, os.path.getsize(f'{o}/{f}')//1024, 'KB')

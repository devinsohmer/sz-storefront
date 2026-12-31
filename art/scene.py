"""Desk + Strike the Schedules Tee, lit from two lamp positions. Top-down, so WebGL can lay paper over it.
   blender python: python3 scene.py out_dir print.png [scale] [samples] [wide|tall]
   Frames are centred on the print: wide = 1.70 x 1.00 m, print at 66% across; tall = 0.64 x 1.40 m, print at 41% down."""
import bpy, math, random, sys, os
out, art = sys.argv[1], sys.argv[2]
SC = float(sys.argv[3]) if len(sys.argv) > 3 else .3
SM = int(sys.argv[4]) if len(sys.argv) > 4 else 24
VIEW = sys.argv[5] if len(sys.argv) > 5 else 'wide'
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'; S.cycles.samples = SM; S.cycles.use_denoising = True
S.render.resolution_x, S.render.resolution_y = (2720, 1600) if VIEW == 'wide' else (1152, 2520)
S.render.resolution_percentage = int(SC * 100)
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
TX = 0.157                 # tee centre x

def nodes(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links

# ---- tee outline (metres, origin at print centre-ish) ----
half = [(0,.285),(.045,.287),(.085,.305),(.125,.318),(.20,.292),(.262,.258),(.40,.085),(.415,.06),
        (.325,-.012),(.300,-.018),(.282,.045),(.284,-.10),(.286,-.30),(.284,-.43),(.14,-.436),(0,-.437)]
poly = half + [(-x, y) for x, y in reversed(half[1:-1])]
def inside(x, y):
    c = False; n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i+1) % n]
        if (y1 > y) != (y2 > y) and x < (x2-x1)*(y-y1)/(y2-y1)+x1: c = not c
    return c
st = .0055
import bmesh
from mathutils import noise, Vector
segs = [(Vector(poly[i]), Vector(poly[(i+1) % len(poly)])) for i in range(len(poly))]
def nearest(p):
    best = None
    for a, b in segs:
        d = b-a; t = max(0, min(1, (p-a).dot(d)/d.length_squared)); q = a+d*t
        if best is None or (p-q).length < best[0]: best = ((p-q).length, q)
    return best
# folds a dropped shirt really gets: long drags out of the armpits and shoulders, slack across the belly
random.seed(11)
folds = [  # x0,y0 -> x1,y1, width, height
 (.27,.04, .05,-.16, .016,.013), (-.27,.03, -.08,-.20, .017,.014), (.28,-.06, .11,-.30, .015,.012),
 (-.285,-.10, -.02,-.27, .014,.010), (.20,.27, .235,.02, .013,.010), (-.20,.27, -.24,.0, .013,.010),
 (.26,.20, .37,.05, .012,.009), (-.25,.21, -.36,.06, .012,.010), (.02,-.24, .26,-.38, .017,.013),
 (-.25,-.28, .04,-.36, .016,.012), (.10,.255, .17,.10, .011,.0055), (-.11,.26, -.17,.12, .011,.006),
 (.0,.10, .16,-.02, .020,.0045), (-.17,-.0, .03,-.09, .020,.0045), (.24,-.2, .27,-.42, .012,.010)]
def height(x, y, edge):
    w = Vector((x*4, y*4, 3.3)); x += noise.noise(w)*.022; y += noise.noise(w+Vector((7, 1, 0)))*.022
    z = .004
    for x0, y0, x1, y1, wd, h in folds:
        dx, dy = x1-x0, y1-y0; LL = dx*dx+dy*dy
        t = ((x-x0)*dx+(y-y0)*dy)/LL; d = ((x-x0)*dy-(y-y0)*dx)/math.sqrt(LL)
        k = max(0, 1-abs(t-.5)*1.75)**.8 if abs(t-.5) < .5715 else 0
        q = d/(wd*(1+.7*t))
        z += 1.9*h*k*(math.exp(-q*q) + .35*math.exp(-(q-2.3)**2))   # sharp ridge plus the slack beside it
    z += max(0, noise.noise(Vector((x*7, y*6, 9))))*.011
    return z*min(1, .25+edge/.03)
bm = bmesh.new(); idx = {}
nx = int(.44/st)
for i in range(-nx, nx+1):
    for j in range(-nx, nx):
        p = Vector((i*st, j*st)); d, q = nearest(p); ins = inside(*p)
        if not ins and d > .5*st: continue
        if d < .5*st: p, d = q, 0
        idx[i, j] = bm.verts.new((p.x, p.y, height(p.x, p.y, d)))
for (i, j), v in idx.items():
    q = [(i, j), (i+1, j), (i+1, j+1), (i, j+1)]
    k = [idx[t] for t in q if t in idx]
    if len(k) >= 3: bm.faces.new(k)
    if len(k) == 4 or (i, j) not in idx: continue
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
uv = bm.loops.layers.uv.new('u')
for f in bm.faces:
    for l in f.loops: l[uv].uv = (l.vert.co.x, l.vert.co.y)
me = bpy.data.meshes.new('tee'); bm.to_mesh(me); bm.free()
tee = bpy.data.objects.new('tee', me); S.collection.objects.link(tee)
for p in me.polygons: p.use_smooth = True
bpy.ops.mesh.primitive_plane_add(size=4); desk = bpy.context.object
tee.location = (TX, 0, 0)
sm = tee.modifiers.new('s', 'SMOOTH'); sm.iterations = 3; sm.factor = .5
sd = tee.modifiers.new('sd', 'SUBSURF'); sd.levels = sd.render_levels = 1
so = tee.modifiers.new('so', 'SOLIDIFY'); so.thickness = .0035; so.offset = 1
tee.location = (TX, 0, 0)

# ---- cotton with the real print file on it ----
m, N, L = nodes('cotton'); b = N['Principled BSDF']
b.inputs['Roughness'].default_value = .93; b.inputs['Sheen Weight'].default_value = .35; b.inputs['Sheen Roughness'].default_value = .5
uvn = N.new('ShaderNodeUVMap'); uvn.uv_map = 'u'
mp = N.new('ShaderNodeMapping'); PW = .41; PH = PW*4800/3720     # print size on the shirt, matched to the store mockup
mp.inputs['Scale'].default_value = (1/PW, 1/PH, 1); mp.inputs['Location'].default_value = (.5, .5+(.0/PH)-.02, 0)
im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.abspath(art)); im.extension = 'CLIP'; im.interpolation = 'Cubic'
L.new(uvn.outputs[0], mp.inputs[0]); L.new(mp.outputs[0], im.inputs[0])
base = N.new('ShaderNodeRGB'); base.outputs[0].default_value = (.017, .017, .019, 1)
mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
L.new(im.outputs['Alpha'], mix.inputs[0]); L.new(base.outputs[0], mix.inputs[6]); L.new(im.outputs['Color'], mix.inputs[7])
L.new(mix.outputs[2], b.inputs['Base Color'])
wx = N.new('ShaderNodeTexWave'); wx.inputs['Scale'].default_value = 330; wx.bands_direction = 'X'; wx.inputs['Distortion'].default_value = 1.2
wy = N.new('ShaderNodeTexWave'); wy.inputs['Scale'].default_value = 260; wy.bands_direction = 'Y'; wy.inputs['Distortion'].default_value = 1.2
nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 420
for t in (wx, wy, nz): L.new(uvn.outputs[0], t.inputs['Vector'])
a1 = N.new('ShaderNodeMath'); a1.operation = 'ADD'; L.new(wx.outputs['Fac'], a1.inputs[0]); L.new(wy.outputs['Fac'], a1.inputs[1])
a2 = N.new('ShaderNodeMath'); a2.operation = 'ADD'; L.new(a1.outputs[0], a2.inputs[0]); L.new(nz.outputs['Fac'], a2.inputs[1])
bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .32; bp.inputs['Distance'].default_value = .0006
L.new(a2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
tee.data.materials.clear(); tee.data.materials.append(m)

# collar rib, laid on the shirt
def tube(pts, r, mat):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u = True
    for q, p in zip(sp.points, pts): q.co = (*p, 1)
    o = bpy.data.objects.new('t', cu); S.collection.objects.link(o); cu.materials.append(mat); return o
o = tube([(TX+x, y, .010) for x, y in [(-.088,.304),(-.055,.283),(0,.272),(.055,.283),(.088,.304)]], .009, m); o.scale.z = .5

# ---- dark oiled walnut ----
w, N, L = nodes('walnut'); b = N['Principled BSDF']
tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.0, 6, 1); L.new(tc.outputs['Object'], mp.inputs[0])
n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 3.2; n1.inputs['Detail'].default_value = 9; n1.inputs['Distortion'].default_value = 1.1
mp2 = N.new('ShaderNodeMapping'); mp2.inputs['Scale'].default_value = (6, 240, 1); L.new(tc.outputs['Object'], mp2.inputs[0])
n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 2; n2.inputs['Detail'].default_value = 5
L.new(mp.outputs[0], n1.inputs[0]); L.new(mp2.outputs[0], n2.inputs[0])
r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
e[0].position = .33; e[0].color = (.012, .0075, .005, 1); e[1].position = .68; e[1].color = (.058, .030, .017, 1)
L.new(n1.outputs['Fac'], r.inputs[0])
r2 = N.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = .36; r2.color_ramp.elements[0].color = (.35,.35,.35,1); r2.color_ramp.elements[1].position = .5
L.new(n2.outputs['Fac'], r2.inputs[0])
mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
L.new(r.outputs[0], mx.inputs[6]); L.new(r2.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], b.inputs['Base Color'])
b.inputs['Roughness'].default_value = .36
bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .0008
L.new(r2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
desk.data.materials.append(w)

cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 1.70 if VIEW == 'wide' else 1.40
co = bpy.data.objects.new('c', cam); PY = .016   # print centre
co.location = (TX-.272, PY, 2) if VIEW == 'wide' else (TX, PY-.126, 2); S.collection.objects.link(co); S.camera = co
wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True
wd.node_tree.nodes['Background'].inputs[0].default_value = (.55, .68, 1, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = .045
def lamp(x, y, z=.46):
    l = bpy.data.lights.new('l', 'SPOT'); l.energy = 38; l.color = (1, .86, .69); l.shadow_soft_size = .045
    l.spot_size = math.radians(140); l.spot_blend = .9
    o = bpy.data.objects.new('l', l); o.location = (x, y, z)
    o.rotation_euler = (Vector((TX, -.02, 0))-Vector(o.location)).to_track_quat('-Z', 'Y').to_euler()
    S.collection.objects.link(o); return o
S.render.image_settings.file_format = 'PNG'
for name, x in (('A', TX-.52), ('B', TX+.52)):
    o = lamp(x, .42); S.render.filepath = f'{out}/{VIEW}{name}.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)

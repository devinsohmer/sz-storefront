"""The orange paint marker you hold. Transparent PNG; the tip sits at a known pixel. python3 marker.py out.png [samples]"""
import bpy, math, sys
from mathutils import Vector
out = sys.argv[1]; SM = int(sys.argv[2]) if len(sys.argv) > 2 else 32
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
S.render.engine = 'CYCLES'; S.cycles.samples = SM; S.cycles.use_denoising = True; S.render.film_transparent = True
S.render.resolution_x = S.render.resolution_y = 900
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
def mat(n, c, r, coat=0, metal=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Metallic'].default_value = metal; return m
black = mat('b', (.014,.014,.015), .34, .5); orange = mat('o', (.9,.13,.012), .38, .4); bone = mat('w', (.80,.74,.62), .5)
felt = mat('f', (.85,.10,.008), .55, .6); alu = mat('a', (.75,.75,.76), .28, 0, 1)
root = bpy.data.objects.new('r', None); S.collection.objects.link(root)
def lathe(prof, m, seg=96):
    vs, fs = [], []
    for z, r in prof:
        for i in range(seg):
            a = i/seg*2*math.pi; vs.append((r*math.cos(a), r*math.sin(a), z))
    for k in range(len(prof)-1):
        for i in range(seg):
            j = (i+1) % seg; fs.append((k*seg+i, k*seg+j, (k+1)*seg+j, (k+1)*seg+i))
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('l', me); S.collection.objects.link(o); o.parent = root
    e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(35); return o
# chisel nib
import bmesh
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
for v in bm.verts:
    top = v.co.z > 0; v.co.x *= .62; v.co.y *= .30 if top else .20
    v.co.z = 1.0 if top else (0 if v.co.x < 0 else .22)
bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.05, segments=3, affect='EDGES')
me = bpy.data.meshes.new('n'); bm.to_mesh(me); me.materials.append(felt)
nib = bpy.data.objects.new('n', me); S.collection.objects.link(nib); nib.parent = root
lathe([(.8,0),(.8,.42),(1.0,.46),(1.35,.50),(1.36,.62)], alu)
lathe([(1.36,.62),(1.5,.66),(2.2,.80),(2.35,.82)], black)
lathe([(2.35,.82),(2.36,.86),(2.62,.86),(2.63,.82)], orange)
lathe([(2.63,.82),(7.6,.82)], black)
lathe([(3.6,.826),(3.61,.828),(6.3,.828),(6.31,.826)], bone)      # label
lathe([(7.6,.82),(7.62,.85),(8.7,.83),(8.9,.74),(8.96,0)], orange)
# the boxed 0 from the logo, wrapped on the label
def ring(z0, z1, a0, a1, m, r=.834, t=.045):
    for (za, zb, aa, ab) in ((z0,z0+t,a0,a1),(z1-t,z1,a0,a1),(z0,z1,a0,a0+t/r),(z0,z1,a1-t/r,a1)):
        n = 14; vs = []; fs = []
        for i in range(n+1):
            a = aa+(ab-aa)*i/n; vs += [(r*math.cos(a), r*math.sin(a), za), (r*math.cos(a), r*math.sin(a), zb)]
        fs = [(2*i, 2*i+2, 2*i+3, 2*i+1) for i in range(n)]
        me = bpy.data.meshes.new('q'); me.from_pydata(vs, [], fs); me.materials.append(m)
        o = bpy.data.objects.new('q', me); S.collection.objects.link(o); o.parent = root
c = math.radians(-90)
ring(4.45, 5.45, c-.6, c+.6, orange); ring(4.68, 5.22, c-.20, c+.20, black, t=.12)
# lean it like a hand would, tip on the paper at the origin, body running up and to the right
lean = Vector((.60, -.22, .77)).normalized() if False else Vector((.62, .50, .60)).normalized()
root.rotation_mode = 'QUATERNION'; root.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(lean)
cam = bpy.data.cameras.new('c'); cam.lens = 85; co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
co.location = (3.1, 2.5, 24); cam.sensor_width = 36; cam.lens = 98
wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True
wd.node_tree.nodes['Background'].inputs[0].default_value = (.6,.7,1,1); wd.node_tree.nodes['Background'].inputs[1].default_value = .12
def area(loc, e, col, sz):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.color = col; l.size = sz; o = bpy.data.objects.new('l', l); o.location = loc
    o.rotation_euler = (Vector((2.5,2,2))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
area((-9, 9, 11), 3600, (1,.80,.58), 2.2); area((10,-6,10), 260, (.7,.8,1), 5)
from bpy_extras.object_utils import world_to_camera_view as wv
bpy.context.view_layer.update(); p = wv(S, co, Vector((0,0,0))); print('TIP', p.x, 1-p.y)
S.render.filepath = out; S.render.image_settings.color_mode = 'RGBA'; bpy.ops.render.render(write_still=True)

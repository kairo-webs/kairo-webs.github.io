"""The carved jaali block that turns in the air. Renders to tools/out/taamir/block/ (run from the repo folder).

    ..\\ai-studio\\blender-venv\\Scripts\\python real-estate/taamir/blender/block.py [frame ...]

Stone and sky are from Poly Haven (CC0): sandstone_cracks and belfast_sunset_puresky, in tools/out/taamir/.
"""
import bpy, math, os, sys
from mathutils import Vector
IN = os.path.abspath('tools/out/taamir'); OUT = os.path.join(IN, 'block'); os.makedirs(OUT, exist_ok=True); N = 48

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene


def inset(p, d):       # moves every edge of a closed outline inwards by d
    n, a, out = len(p), sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p))), []
    if a < 0: p = p[::-1]
    for i in range(n):
        (x0, y0), (x1, y1), (x2, y2) = p[i - 1], p[i], p[(i + 1) % n]; u, v = Vector((x1 - x0, y1 - y0)).normalized(), Vector((x2 - x1, y2 - y1)).normalized()
        nu, nv = Vector((-u.y, u.x)), Vector((-v.y, v.x)); m = nu + nv; m = m / max(.2, m.length_squared) * 2; out.append((x1 + m.x * d, y1 + m.y * d))
    return out


r = .5 * math.cos(math.pi / 4) / math.cos(math.pi / 8); C, R = 5, 3
arc = lambda cx, cy, a0, k: [(cx + (r if i % 2 else .5) * math.cos(a0 + i * math.pi / 8), cy + (r if i % 2 else .5) * math.sin(a0 + i * math.pi / 8)) for i in k]
holes = [inset(arc(x, y, 0, range(16)), .05) for x in range(C) for y in range(R)]
for x in range(C - 1):
    for y in range(R - 1):      # the cross between four stars
        q = []
        for cx, cy, a in ((x, y, 0), (x + 1, y, .5), (x + 1, y + 1, -1), (x, y + 1, -.5)): q += arc(cx, cy, a * math.pi, range(4, 0, -1))
        holes.append(inset(q, .05))
e = .72; box = [(-e, -e), (C - 1 + e, -e), (C - 1 + e, R - 1 + e), (-e, R - 1 + e)]


def plate(name, outlines, depth, bevel):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = depth; c.bevel_depth = bevel; c.bevel_resolution = 2
    for o in outlines:
        s = c.splines.new('POLY'); s.points.add(len(o) - 1); s.use_cyclic_u = True
        for p, (x, y) in zip(s.points, o): p.co = (x - (C - 1) / 2, y - (R - 1) / 2, 0, 1)
    ob = bpy.data.objects.new(name, c); sc.collection.objects.link(ob); return ob


grid = plate('grid', [box] + holes, .26, .022); k = .6; rim = plate('rim', [box, [(-k, -k), (C - 1 + k, -k), (C - 1 + k, R - 1 + k), (-k, R - 1 + k)]], .36, .03)
turn = bpy.data.objects.new('turn', None); sc.collection.objects.link(turn); grid.parent = rim.parent = turn

m = bpy.data.materials.new('stone'); m.use_nodes = True; nt = m.node_tree; L = nt.links.new; bs = nt.nodes['Principled BSDF']
co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.34,) * 3; L(co.outputs['Object'], mp.inputs[0])
def tex(n, data=True):
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{IN}/stone-{n}.jpg'); t.projection = 'BOX'; t.projection_blend = .25; t.image.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; L(mp.outputs[0], t.inputs[0]); return t
hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .92; hs.inputs['Value'].default_value = .95; L(tex('diff', False).outputs[0], hs.inputs['Color']); tint = nt.nodes.new('ShaderNodeMix'); tint.data_type = 'RGBA'; tint.blend_type = 'MULTIPLY'; tint.inputs[0].default_value = 1; tint.inputs[7].default_value = (.74, .64, .40, 1); L(hs.outputs[0], tint.inputs[6]); L(tint.outputs[2], bs.inputs['Base Color'])
L(tex('rough').outputs[0], bs.inputs['Roughness']); bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .32; bu.inputs['Distance'].default_value = .06
L(tex('disp').outputs[0], bu.inputs['Height']); L(bu.outputs[0], bs.inputs['Normal'])
for o in (grid, rim): o.data.materials.append(m)

w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; e = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{IN}/sky.hdr'); w.node_tree.links.new(e.outputs[0], w.node_tree.nodes['Background'].inputs[0]); w.node_tree.nodes['Background'].inputs[1].default_value = .5
def sun(power, col, at, size):
    s = bpy.data.lights.new('s', 'SUN'); s.energy, s.color, s.angle = power, col, size; o = bpy.data.objects.new('s', s); o.rotation_euler = (-Vector(at)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
sun(4.2, (1, .72, .42), (3, -2.2, 2.2), .02); sun(2.6, (1, .6, .32), (-3, 4, 1.4), .05)      # low sun from the right, and the glow behind
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.lens = 70; cam.location = (0, -15.5, 0); cam.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(cam); sc.camera = cam

sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type = 'CUDA'; pr.get_devices()      # OptiX needs a newer driver than the owner's PC has
for d in pr.devices: d.use = d.type == 'CUDA'; print(d.name, d.type, d.use, flush=True)
if any(d.use for d in pr.devices): sc.cycles.device = 'GPU'
sc.cycles.samples = 28; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.max_bounces = 6; sc.render.use_persistent_data = True; sc.render.film_transparent = True; sc.render.threads_mode = 'FIXED'; sc.render.threads = 4
sc.render.resolution_x = sc.render.resolution_y = 760; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
turn.rotation_mode = 'XYZ'
for f in map(int, sys.argv[1:]) if sys.argv[1:] else range(N):
    t = f / (N - 1); out = f'{OUT}/{f:03}.png'
    if os.path.exists(out) and not sys.argv[1:]: continue
    turn.rotation_euler = (math.radians(118 - 38 * t), math.radians(-34 + 40 * t), math.radians(-62 + 150 * t)); sc.render.filepath = out; bpy.ops.render.render(write_still=True)

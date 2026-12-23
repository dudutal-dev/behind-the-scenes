# Tabletop-model world for the Iron Dome film: helpers, materials, landscape, town, battery, effects.
# Everything is modelled in code (no downloaded assets). Units: the model is a disc of radius 5; x right, y away, z up.
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler, noise

def clamp(x, a=0., b=1.): return max(a, min(b, x))
def lerp(a, b, u): return a + (b - a) * u
def seg(t, a, b): return clamp((t - a) / (b - a)) if b != a else float(t >= b)
def eo(u): return 1 - (1 - u) ** 3
def eio(u): return u * u * (3 - 2 * u)
def h1(i): x = math.sin(i * 127.1 + 311.7) * 43758.5453; return x - math.floor(x)
def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c)

def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o
def empty(name, parent=None): return link(bpy.data.objects.new(name, None), parent)

def mat(name, col, rough=.55, metal=0., coat=0., sss=0., emit=None, bump=None, spec=.5):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    c = srgb(col) if isinstance(col, str) else col
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .35, .2); b.inputs['Subsurface Scale'].default_value = .03
    if emit: b.inputs['Emission Color'].default_value = (*srgb(emit[0]), 1); b.inputs['Emission Strength'].default_value = emit[1]
    if bump:                                   # (kind, scale, strength): hand-made surface
        tc = nt.nodes.new('ShaderNodeTexCoord'); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump[2]; bp.inputs['Distance'].default_value = .01
        if bump[0] == 'knit':
            w = nt.nodes.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'X'; w.inputs['Scale'].default_value = bump[1]; w.inputs['Distortion'].default_value = 1.2; w.inputs['Detail'].default_value = 1; f = w.outputs['Fac']
        else:
            w = nt.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = bump[1]; w.inputs['Detail'].default_value = 3; f = w.outputs['Fac']
        nt.links.new(tc.outputs['Object'], w.inputs['Vector']); nt.links.new(f, bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m
def emat(name, col, k):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*srgb(col), 1); e.inputs['Strength'].default_value = k
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); return m
def set_em(m, k): m.node_tree.nodes['Emission'].inputs['Strength'].default_value = k

def finish(bm, name, mats, parent=None, smooth=True, recalc=True):
    if recalc: bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in (mats if isinstance(mats, (list, tuple)) else [mats]): me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return link(bpy.data.objects.new(name, me), parent)

def add_ball(bm, c, r, seg_=24, rings=14, rot=None, mi=0):
    r = r if isinstance(r, (tuple, list)) else (r, r, r)
    M = Matrix.Translation(c) @ (rot.to_matrix().to_4x4() if rot else Matrix()) @ Matrix.Diagonal((*r, 1))
    v = bmesh.ops.create_uvsphere(bm, u_segments=seg_, v_segments=rings, radius=1, matrix=M)['verts']
    for f in {f for q in v for f in q.link_faces}: f.material_index = mi
    return v
def add_box(bm, c, s, bev=.02, rot=None, mi=0, segs=2):
    b2 = bmesh.new(); bmesh.ops.create_cube(b2, size=1, matrix=Matrix.Diagonal((*s, 1)))
    if bev: bmesh.ops.bevel(b2, geom=b2.edges[:], offset=min(bev, min(s) * .45), segments=segs, profile=.5, affect='EDGES')
    M = Matrix.Translation(c) @ (rot.to_matrix().to_4x4() if rot else Matrix()); merge(bm, b2, M, mi)
def merge(bm, b2, M, mi=0):
    vs = {v: bm.verts.new(M @ v.co) for v in b2.verts}
    for f in b2.faces:
        n = bm.faces.new([vs[v] for v in f.verts]); n.material_index = mi
    b2.free()
def add_cyl(bm, a, b, r0, r1=None, n=20, mi=0):
    a, b = Vector(a), Vector(b); d = b - a; r1 = r0 if r1 is None else r1
    M = Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    v = bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=max(r0, 1e-4), radius2=max(r1, 1e-4), depth=d.length, matrix=M)['verts']
    for f in {f for q in v for f in q.link_faces}: f.material_index = mi
def tube_mesh(bm, pts, rad, n=14, caps=True, mi=0, flat=1.):
    """sweep a circle along points with parallel transport; round end caps"""
    P = [Vector(p) for p in pts]; R = list(rad)
    if caps:
        def cap(p, q, r):
            d = (p - q).normalized(); return [(p + d * r * math.sin(a), r * math.cos(a)) for a in (1.45, 1.05, .6)]
        A = cap(P[0], P[1], R[0]); B = cap(P[-1], P[-2], R[-1])
        P = [a[0] for a in A] + P + [b[0] for b in reversed(B)]; R = [a[1] for a in A] + R + [b[1] for b in reversed(B)]
    T = [(P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized() for i in range(len(P))]
    u = T[0].orthogonal().normalized(); rings = []
    for i, p in enumerate(P):
        u = (u - T[i] * u.dot(T[i])).normalized(); v = T[i].cross(u)
        rings.append([bm.verts.new(p + (u * math.cos(a) + v * math.sin(a) * flat) * R[i]) for a in [k / n * math.tau for k in range(n)]])
    for a, b in zip(rings, rings[1:]):
        for k in range(n): bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k])).material_index = mi
    bm.faces.new(rings[0][::-1]).material_index = mi; bm.faces.new(rings[-1]).material_index = mi
def add_torus(bm, c, R, r, axis=(0, 1, 0), sx=1., sz=1., n=40, m=10, mi=0):
    q = Vector(axis).to_track_quat('Z', 'Y'); c = Vector(c); g = []
    for i in range(n):
        a = i / n * math.tau; ring = []
        for j in range(m):
            b = j / m * math.tau; p = Vector(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
            p = q @ p; p.x *= sx; p.z *= sz; ring.append(bm.verts.new(c + p))
        g.append(ring)
    for i in range(n):
        for j in range(m): bm.faces.new((g[i][j], g[(i + 1) % n][j], g[(i + 1) % n][(j + 1) % m], g[i][(j + 1) % m])).material_index = mi
def lathe(bm, prof, n=40, sy=1., mi=0, c=(0, 0, 0), caps=True):
    c = Vector(c); g = [[bm.verts.new(c + Vector((r * math.cos(k / n * math.tau), r * sy * math.sin(k / n * math.tau), z))) for k in range(n)] for r, z in prof]
    for a, b in zip(g, g[1:]):
        for k in range(n): bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k])).material_index = mi
    if caps: bm.faces.new(g[0][::-1]).material_index = mi; bm.faces.new(g[-1]).material_index = mi
def bez(p0, p1, p2, p3, u): v = 1 - u; return p0 * v ** 3 + p1 * 3 * v * v * u + p2 * 3 * v * u * u + p3 * u ** 3

# ═════════ sky and light ═════════
def build_sky():
    sc = bpy.context.scene; w = bpy.data.worlds.new('sky'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    N = nt.nodes.new; L = nt.links.new
    tc = N('ShaderNodeTexCoord'); sep = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'], sep.inputs[0])
    ramp = N('ShaderNodeValToRGB'); mp = N('ShaderNodeMapRange'); mp.inputs[1].default_value = -.25; mp.inputs[2].default_value = .85
    L(sep.outputs['Z'], mp.inputs[0]); L(mp.outputs[0], ramp.inputs[0])
    cr = ramp.color_ramp; cr.elements[0].position = 0; cr.elements[0].color = (*srgb('#1b1f45'), 1); cr.elements[1].position = 1; cr.elements[1].color = (*srgb('#0a1030'), 1)
    for p, c in ((.2, '#e58a5e'), (.265, '#c4668a'), (.36, '#64509c'), (.55, '#25357a')): e = cr.elements.new(p); e.color = (*srgb(c), 1)
    # stars, only high up
    vo = N('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 95; L(tc.outputs['Generated'], vo.inputs['Vector'])
    st = N('ShaderNodeMapRange'); st.inputs[1].default_value = .045; st.inputs[2].default_value = .0; st.inputs[3].default_value = 0; st.inputs[4].default_value = 1; L(vo.outputs['Distance'], st.inputs[0])
    hi = N('ShaderNodeMapRange'); hi.inputs[1].default_value = .12; hi.inputs[2].default_value = .5; L(sep.outputs['Z'], hi.inputs[0])
    mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L(st.outputs[0], mu.inputs[0]); L(hi.outputs[0], mu.inputs[1])
    sepc = N('ShaderNodeSeparateColor'); L(vo.outputs['Color'], sepc.inputs[0]); m2 = N('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L(mu.outputs[0], m2.inputs[0]); L(sepc.outputs[0], m2.inputs[1])
    mix = N('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'ADD'; mix.inputs['Factor'].default_value = 1; L(ramp.outputs[0], mix.inputs['A'])
    vm = N('ShaderNodeCombineColor'); [L(m2.outputs[0], vm.inputs[k]) for k in range(3)]; L(vm.outputs[0], mix.inputs['B'])
    bg = N('ShaderNodeBackground'); bg.inputs['Strength'].default_value = .85; L(mix.outputs['Result'], bg.inputs['Color'])
    out = N('ShaderNodeOutputWorld'); L(bg.outputs[0], out.inputs[0])
def area(name, loc, tgt, size, power, col):
    l = bpy.data.lights.new(name, 'AREA'); l.size = size; l.energy = power; l.color = srgb(col); o = link(bpy.data.objects.new(name, l)); o.location = loc
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o
def point(name, loc, power, col, r=.1, parent=None):
    l = bpy.data.lights.new(name, 'POINT'); l.energy = power; l.color = srgb(col); l.shadow_soft_size = r; o = link(bpy.data.objects.new(name, l), parent); o.location = loc; o.visible_camera = False; return o

# ═════════ landscape ═════════
def ground_z(x, y):
    z = .05 * noise.noise(Vector((x * .5, y * .5, 1)))
    for cx, cy, r, h in ((-4.0, 2.1, 1.5, .85), (-2.7, 3.7, 1.6, .7), (-4.4, .2, 1.1, .35)):       # hills at the left rear
        d = math.hypot(x - cx, y - cy) / r; z += h * max(0, 1 - d * d) ** 2
    return z * clamp((5.0 - math.hypot(x, y)) / .5) ** .5
FIELD = Vector((-.7, 3.0, 0)); TOWN = Vector((2.35, 2.0, 0)); SITE = Vector((-3.7, 3.35, 0))
LAUNCH = Vector((-1.0, .35, 0)); RADAR = Vector((-2.75, -.2, 0)); CABIN = Vector((-2.3, 1.0, 0))
def build_land():
    grass = mat('grass', '#5e8a4c', .85, bump=('noise', 60, .5)); soil = mat('soil', '#7a5137', .9, bump=('noise', 25, .8)); wood = mat('wood', '#7d4f30', .4, coat=.4)
    road = mat('road', '#3d4452', .8); paint = mat('paint', '#e8e2d2', .7); wheat = mat('wheat', '#d9b04e', .85, bump=('noise', 90, .6)); wheat2 = mat('wheat2', '#b98a35', .85); sand = mat('sand', '#cdb083', .9, bump=('noise', 60, .5))
    bm = bmesh.new(); nr, na = 46, 128; g = []
    for i in range(nr + 1):
        r = 5.0 * i / nr; g.append([bm.verts.new((r * math.cos(a), r * math.sin(a), ground_z(r * math.cos(a), r * math.sin(a)))) for a in [k / na * math.tau for k in range(na)]])
    for a, b in zip(g, g[1:]):
        for k in range(na):
            if a is g[0]:
                continue
            bm.faces.new((a[k], b[k], b[(k + 1) % na], a[(k + 1) % na]))
    c = bm.verts.new((0, 0, ground_z(0, 0)))
    for k in range(na): bm.faces.new((c, g[1][k], g[1][(k + 1) % na]))
    finish(bm, 'grass', grass)
    bm = bmesh.new(); lathe(bm, [(5.0, 0), (5.02, -.1), (5.0, -.34)], 128, mi=0, caps=False); finish(bm, 'soil', soil)
    bm = bmesh.new(); lathe(bm, [(4.98, -.33), (5.16, -.33), (5.2, -.37), (5.2, -.68), (5.14, -.75), (4.9, -.75)], 128, caps=False); finish(bm, 'base', wood)
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=64, radius=60, matrix=Matrix.Translation((0, 0, -.76))); tm = mat('table', '#262b5a', .3, spec=.4); finish(bm, 'table', tm)
    nt = tm.node_tree; ge = nt.nodes.new('ShaderNodeNewGeometry'); ln = nt.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; mr = nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'
    mr.inputs[1].default_value = 6.5; mr.inputs[2].default_value = 26; mr.inputs[3].default_value = 1; mr.inputs[4].default_value = 0; nt.links.new(ge.outputs['Position'], ln.inputs[0]); nt.links.new(ln.outputs['Value'], mr.inputs[0]); nt.links.new(mr.outputs[0], nt.nodes['Principled BSDF'].inputs['Alpha'])   # the table melts into the sky
    # wheat field: raised rows
    bm = bmesh.new()
    for i in range(15):
        y = FIELD.y - .95 + i * .135; w = 1.05 * math.sqrt(max(0, 1 - ((y - FIELD.y) / 1.02) ** 2)) + .12
        pts = [(FIELD.x - w + 2 * w * k / 14, y, ground_z(FIELD.x - w + 2 * w * k / 14, y) + .02) for k in range(15)]; tube_mesh(bm, pts, [.055] * 15, 8, mi=i % 2)
    finish(bm, 'field', [wheat, wheat2])
    # road from the front to the town, a sandy pad under the battery
    def strip(pts, w, m, dz):
        bm = bmesh.new(); L_ = []
        for i, p in enumerate(pts):
            q, s = Vector(pts[max(0, i - 1)]), Vector(pts[min(len(pts) - 1, i + 1)]); d = (s - q).normalized(); n = Vector((-d.y, d.x)) * w / 2
            L_.append([bm.verts.new((p[0] + k * n.x, p[1] + k * n.y, ground_z(p[0] + k * n.x, p[1] + k * n.y) + dz)) for k in (-1, 0, 1)])
        for a, b in zip(L_, L_[1:]):
            for k in range(2): bm.faces.new((a[k], a[k + 1], b[k + 1], b[k]))
        finish(bm, 'strip', m)
    B = lambda a, b, c, d, n=50: [bez(Vector(a), Vector(b), Vector(c), Vector(d), i / n) for i in range(n + 1)]
    r1 = B((.55, -.95), (.7, .2), (.35, .9), (.8, 1.5)); strip(r1, .46, road, .02)
    for i in range(2, 48, 4): strip(r1[i:i + 3], .035, paint, .027)
    r2 = B((.62, .15), (.0, -.3), (-1.2, -.5), (-3.6, -.55)); strip(r2, .34, road, .018)
    bm = bmesh.new()
    for c_, r in ((LAUNCH, .95), (RADAR, .62), (CABIN, .6)):
        ring = [bm.verts.new((c_.x + r * (1 + .08 * math.sin(3 * a + r)) * math.cos(a), c_.y + r * .8 * math.sin(a), ground_z(c_.x + r * math.cos(a), c_.y + r * .8 * math.sin(a)) + .012)) for a in [k / 40 * math.tau for k in range(40)]]; bm.faces.new(ring)
    finish(bm, 'pads', sand)
    # trees: round and cypress, clay-like
    tr = [mat('leaf%d' % i, c, .8, bump=('noise', 45, .7)) for i, c in enumerate(('#3f7a4a', '#5b9a4e', '#2f6650'))]; trunk = mat('trunk', '#6a4630', .8)
    bm = bmesh.new(); rnd = random.Random(4); spots = []
    def ok(x, y):
        if math.hypot(x, y) > 4.65 or y < -1.0: return False
        if (Vector((x, y)) - FIELD.xy).length < 1.3 or (Vector((x, y)) - LAUNCH.xy).length < 1.15 or (Vector((x, y)) - RADAR.xy).length < .8 or (Vector((x, y)) - CABIN.xy).length < .75: return False
        if .85 < x < 4.2 and .55 < y < 3.7: return False
        if any((Vector((x, y)) - Vector(p[:2])).length < .24 for p in r1 + r2): return False
        return all(math.hypot(x - a, y - b) > .26 for a, b in spots)
    while len(spots) < 96:
        x, y = rnd.uniform(-4.7, 4.7), rnd.uniform(-1, 4.7)
        if not ok(x, y):
            if rnd.random() < .0002: break
            continue
        spots.append((x, y)); z = ground_z(x, y); s = rnd.uniform(.58, .98); k = rnd.randrange(3)
        add_cyl(bm, (x, y, z - .02), (x, y, z + .16 * s), .022 * s, .018 * s, 8, mi=3)
        if rnd.random() < .35: lathe(bm, [(.01, .1 * s), (.075 * s, .16 * s), (.085 * s, .28 * s), (.05 * s, .5 * s), (.008, .66 * s)], 12, mi=k, c=(x, y, z))
        else:
            for a in range(3): add_ball(bm, (x + rnd.uniform(-.05, .05) * s, y + rnd.uniform(-.05, .05) * s, z + (.2 + .07 * a) * s), (.13 - .02 * a) * s, 12, 8, mi=k)
    finish(bm, 'trees', tr + [trunk])

    # foreground life: grass tufts, tiny flowers, pebbles
    blade = [mat('blade0', '#6fa550', .8), mat('blade1', '#4c8a49', .8)]; fl = [mat('fl0', '#fff3e0', .6), mat('fl1', '#ff7f9f', .6), mat('fl2', '#ffd24a', .6)]; peb = mat('peb', '#b8a994', .8)
    out_, in_ = bmesh.new(), bmesh.new(); rnd = random.Random(9)      # in_ = tufts where the shelter will stand, hidden while it is there
    for i in range(760):
        a = rnd.uniform(math.pi * 1.0, math.pi * 2.0) if i % 5 else rnd.uniform(0, math.pi); q = 4.85 * math.sqrt(rnd.random()); x, y = q * math.cos(a), q * math.sin(a)
        if any((Vector((x, y)) - Vector(p[:2])).length < .27 for p in r1 + r2) or any((Vector((x, y)) - Vector(c_[:2])).length < .95 for c_ in (LAUNCH, RADAR, CABIN)) or (Vector((x, y)) - FIELD.xy).length < 1.25 or (.95 < x < 4 and .6 < y < 3.6): continue
        if abs(y + 2.85) < .22 and -.75 < x < .95: continue
        bm = in_ if abs(x) < 1.5 and -3.5 < y < -1.7 else out_; z = ground_z(x, y); s_ = rnd.uniform(.6, 1.25); k = rnd.randrange(2)
        for j in range(5):
            g_ = rnd.uniform(0, math.tau); o = Vector((math.cos(g_), math.sin(g_), 0)); b0 = Vector((x, y, z)) + o * .012; h_ = rnd.uniform(.05, .095) * s_; tube_mesh(bm, [b0 - Vector((0, 0, .01)), b0 + o * .01 + Vector((0, 0, h_ * .55)), b0 + o * .035 * s_ + Vector((0, 0, h_))], [.0085, .007, .0025], 5, caps=False, mi=k)
        if i % 6 == 0:
            c_ = Vector((x + .03, y - .02, z + .10 * s_)); add_cyl(bm, (c_.x, c_.y, z - .01), c_, .004, n=5, mi=1); m_ = 2 + rnd.randrange(3)
            for j in range(5): add_ball(bm, c_ + Vector((math.cos(j * 1.257), math.sin(j * 1.257), .15)) * .014, .011, 8, 6, mi=m_)
            add_ball(bm, c_ + Vector((0, 0, .008)), .008, 8, 6, mi=4 if m_ != 4 else 2)
        if i % 11 == 0: add_ball(bm, (x - .06, y, z + .008), (rnd.uniform(.02, .045), rnd.uniform(.02, .04), .018), 10, 7, mi=5)
    finish(out_, 'tufts', blade + fl + [peb]); finish(in_, 'tufts_in', blade + fl + [peb])

def build_town():
    walls = [mat('w%d' % i, c, .7) for i, c in enumerate(('#efe3cc', '#e2b48c', '#cfd9dc', '#d98f6c', '#f0d9a4'))]; roof = mat('roof', '#b9b2a6', .8); win_on = emat('winon', '#ff9f35', 2.4); win_off = mat('winoff', '#2b3a5e', .15, spec=.8)
    white = mat('tank', '#f4f4f0', .4); solar = mat('solar', '#1d2f5a', .15, coat=1); M = walls + [roof, win_on, win_off, white, solar]
    bm = bmesh.new(); rnd = random.Random(11); xs = (1.35, 2.05, 2.75, 3.45); ys = (.95, 1.65, 2.35, 3.05); tops = []
    for j, y in enumerate(ys):
        for i, x in enumerate(xs):
            if math.hypot(x, y) > 4.45: continue
            w, d = rnd.uniform(.46, .56), rnd.uniform(.42, .5); fl = rnd.choice((2, 3, 3, 4)) + (2 if (i, j) in ((1, 2), (2, 3), (2, 1)) else 0) + (0 if j else -0); fl = min(fl, 2 + j * 2)
            h = .235 * fl + .07; z = ground_z(x, y); k = rnd.randrange(5); add_box(bm, (x, y, z + h / 2 - .02), (w, d, h + .04), .025, mi=k)
            add_box(bm, (x, y, z + h + .012), (w + .035, d + .035, .035), .012, mi=5)
            tops.append((x, y, z + h))
            for f in range(fl):
                for n in range(3):
                    wx = x + (n - 1) * w * .29; wz = z + .15 + f * .235; on = rnd.random() < .62
                    add_box(bm, (wx, y - d / 2 - .001, wz), (w * .18, .012, .115), .004, mi=6 if on else 7, segs=1)
                    if n < 2:
                        for sx in (-1, 1): add_box(bm, (x + sx * (w / 2 + .001), y + (n - .5) * d * .45, wz), (.012, d * .2, .115), .004, mi=6 if rnd.random() < .5 else 7, segs=1)
            # Israeli roofs: a white water tank and a tilted solar panel
            add_cyl(bm, (x - .1, y + .06, z + h + .11), (x + .04, y + .06, z + h + .11), .042, n=14, mi=8)
            add_box(bm, (x - .03, y - .05, z + h + .075), (.17, .14, .012), .003, rot=Euler((.6, 0, 0)), mi=9, segs=1)
    finish(bm, 'town', M)
    # flat-shaded look is wrong for boxes: use angle-based smoothing
    for i, (x, y) in enumerate(((1.0, .6), (1.7, 1.3), (3.1, 1.3), (2.4, 2.0), (3.8, 2.0), (1.0, 2.3))): point('street%d' % i, (x, y, .42), 1.6, '#ffb060', .05)
    return tops

# ═════════ the battery ═════════
class Battery: pass
def build_battery():
    B = Battery(); olive = mat('olive', '#a39a72', .5, coat=.15); dark = mat('dark', '#4a4a40', .6); steel = mat('steel', '#c9ced4', .3, .7); cell = mat('cell', '#26261f', .7); cream = mat('cream', '#cfc7a2', .5)
    glow = emat('panelglow', '#57d7ff', 0); lampR = emat('lampr', '#ff5a3c', 0); B.glow = glow; B.lamp = lampR
    # launcher: 4 x 5 cells, tilted toward the threat (left rear)
    L = empty('launcher'); L.location = (LAUNCH.x, LAUNCH.y, ground_z(LAUNCH.x, LAUNCH.y)); L.rotation_euler = (0, 0, math.radians(20)); B.launcher = L
    bm = bmesh.new(); add_box(bm, (0, 0, .13), (.78, .56, .12), .03, mi=0)
    for sx in (-1, 1):
        for sy in (-1, 1): add_box(bm, (sx * .46, sy * .33, .1), (.3, .07, .06), .015, rot=Euler((0, 0, sx * sy * .5)), mi=1); add_cyl(bm, (sx * .57, sy * .39, 0), (sx * .57, sy * .39, .12), .05, .035, 14, mi=2)
        add_box(bm, (.06, sx * .24, .3), (.12, .05, .34), .015, mi=1)
    finish(bm, 'launcher_base', [olive, dark, steel], L)
    tilt = empty('tilt', L); tilt.location = (.06, 0, .42); tilt.rotation_euler = (0, -math.radians(30), 0); B.tilt = tilt
    bm = bmesh.new(); W, D, H = .56, .46, .98
    add_box(bm, (0, 0, .28), (W, D, H), .025, mi=0)
    for z in (-.12, .28, .66): add_box(bm, (0, 0, z), (W + .03, D + .03, .05), .012, mi=1)
    B.cells = []
    for i in range(5):
        for j in range(4):
            c = ((i - 2) * .104, (j - 1.5) * .104, .28 + H / 2); B.cells.append(Vector(c)); add_box(bm, (c[0], c[1], c[2] + .004), (.086, .086, .012), .004, mi=3, segs=1)
            if (i, j) != (2, 1): add_ball(bm, (c[0], c[1], c[2] + .004), (.026, .026, .05), 12, 8, mi=4)
    finish(bm, 'launcher_box', [olive, dark, steel, cell, cream], tilt); B.mouth = B.cells[2 * 4 + 1]
    # radar: a flat panel on a trailer, turned to the threat
    R = empty('radar'); R.location = (RADAR.x, RADAR.y, ground_z(RADAR.x, RADAR.y)); R.rotation_euler = (0, 0, math.radians(200)); B.radar = R; bm = bmesh.new()
    add_box(bm, (0, 0, .14), (.5, .44, .1), .025, mi=0); add_cyl(bm, (0, 0, .18), (0, 0, .4), .08, .06, 18, mi=1)
    for sx in (-1, 1):
        for sy in (-1, 1): add_cyl(bm, (sx * .2, sy * .26, .075), (sx * .2, sy * .2, .075), .075, n=18, mi=1)
    finish(bm, 'radar_base', [olive, dark], R)
    P = empty('radar_panel', R); P.location = (0, 0, .62); P.rotation_euler = (math.radians(18), 0, 0); B.panel = P; bm = bmesh.new()
    add_box(bm, (0, 0, .1), (.78, .1, .66), .03, mi=0); add_box(bm, (0, -.052, .1), (.7, .02, .58), .01, mi=1)
    for i in range(9):
        for j in range(7): add_box(bm, ((i - 4) * .073, -.064, .1 + (j - 3) * .077), (.05, .01, .05), .004, mi=2, segs=1)
    add_box(bm, (0, .052, .1), (.7, .02, .58), .01, mi=1)
    for i in range(9):
        for j in range(7): add_box(bm, ((i - 4) * .073, .064, .1 + (j - 3) * .077), (.05, .01, .05), .004, mi=2, segs=1)
    finish(bm, 'radar_face', [olive, dark, glow], P)
    # control cabin
    C = empty('cabin'); C.location = (CABIN.x, CABIN.y, ground_z(CABIN.x, CABIN.y)); C.rotation_euler = (0, 0, .25); bm = bmesh.new()
    add_box(bm, (0, 0, .3), (.72, .42, .42), .03, mi=0); add_box(bm, (.18, -.215, .27), (.17, .015, .3), .006, mi=1); add_box(bm, (-.12, -.214, .36), (.24, .012, .12), .005, mi=3)
    for k in range(6): add_box(bm, (-.3 + k * .12, .0, .52), (.05, .38, .015), .004, mi=1)
    add_cyl(bm, (-.28, .1, .5), (-.28, .1, 1.05), .012, .008, 8, mi=2); add_ball(bm, (-.28, .1, 1.06), .022, 12, 8, mi=2)
    for sx in (-1, 1): add_box(bm, (sx * .26, 0, .05), (.08, .4, .08), .015, mi=1)
    finish(bm, 'cabin_box', [olive, dark, steel, emat('cabwin', '#8fe6ff', 4)], C)
    return B

def make_missile(name, length, r, body, nose, fin, tail=None):
    """points along +Z, centre at the middle"""
    bm = bmesh.new(); h = length / 2
    lathe(bm, [(r * .7, -h), (r, -h + r * .3), (r, h - r * 4.5), (r * .97, h - r * 4.4)], 24, mi=0); lathe(bm, [(r * 1.0, h - r * 4.5), (r * .85, h - r * 2.6), (r * .5, h - r * .9), (r * .06, h)], 24, mi=1)
    lathe(bm, [(r * 1.05, -h * .2), (r * 1.05, -h * .2 + r * .5)], 24, mi=2)
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4; add_box(bm, (math.cos(a) * r * 1.7, math.sin(a) * r * 1.7, -h + r * 1.6), (r * 1.9, r * .16, r * 2.4), r * .05, rot=Euler((0, 0, a)), mi=2, segs=1)
        if tail: add_box(bm, (math.cos(a) * r * 1.4, math.sin(a) * r * 1.4, h * .32), (r * 1.1, r * .14, r * 1.3), r * .05, rot=Euler((0, 0, a)), mi=2, segs=1)
    o = finish(bm, name, [body, nose, fin]);
    fl = emat(name + 'fl', '#ffb257', 40); fc = emat(name + 'fc', '#fff2cf', 90); bm = bmesh.new()
    lathe(bm, [(r * .15, -r * 9), (r * .75, -r * 4), (r * .8, -r * 1), (r * .5, 0)], 16, mi=0, c=(0, 0, -h)); lathe(bm, [(r * .1, -r * 4), (r * .45, -r * 1.6), (r * .82, .02 * r)], 16, mi=1, c=(0, 0, -h))
    f = finish(bm, name + '_flame', [fl, fc], o); f.visible_shadow = False; o['h'] = h
    l = point(name + '_light', (0, 0, -h - r * 3), 0, '#ff9d4a', .05, o); return o, f, l

# ═════════ cotton-smoke puffs, sparks, markers ═════════
class Puffs:
    """a pool of little cotton balls; set(i, pos, scale, warm)"""
    def __init__(s, n):
        s.m = mat('cotton', '#f3ece6', .95, bump=('noise', 9, 1.)); s.m2 = mat('cotton_d', '#8d8791', .95, bump=('noise', 9, 1.)); s.me = []
        for k in range(4):
            bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1)
            # cauliflower billows: big lobes, with smaller lobes on them
            def lobes(n_, sd): return [(Vector((h1(i * 3 + sd) - .5, h1(i * 5 + sd) - .5, h1(i * 7 + sd) - .5)).normalized(), .55 + .5 * h1(i * 9 + sd)) for i in range(n_)]
            A_, B_ = lobes(15, k * 31 + 1), lobes(60, k * 17 + 5)
            for v in bm.verts:
                d = v.co.normalized(); q = max(math.sqrt(max(0, 1 - (d.angle(c) / w) ** 2)) * w for c, w in A_); e = max(math.sqrt(max(0, 1 - (d.angle(c) / (w * .42)) ** 2)) * w * .42 for c, w in B_)
                v.co = d * (.62 + .36 * q + .30 * e + .03 * noise.noise(d * 6))
            o = finish(bm, 'puff%d' % k, s.m); s.me.append(o.data); bpy.data.objects.remove(o)
        s.me2 = []
        for me in s.me: q = me.copy(); q.materials[0] = s.m2; s.me2.append(q)
        s.o = [link(bpy.data.objects.new('p%d' % i, s.me[i % 4])) for i in range(n)]; s.used = 0
        for i, o in enumerate(s.o): o.rotation_euler = (h1(i) * 6, h1(i + 50) * 6, h1(i + 90) * 6)
    def begin(s): s.i = 0
    def put(s, p, r, dark=False):
        if r < .004 or s.i >= len(s.o): return
        o = s.o[s.i]; me = (s.me2 if dark else s.me)[s.i % 4]
        if o.data != me: o.data = me
        o.location = p; o.scale = (r, r, r); o.hide_render = False; s.i += 1
    def end(s):
        for o in s.o[s.i:]: o.hide_render = True
class Dots:
    """a pool of glowing beads in one colour"""
    def __init__(s, name, n, col, k):
        s.m = emat(name, col, k); bm = bmesh.new(); add_ball(bm, (0, 0, 0), 1, 14, 9); o = finish(bm, name, s.m); me = o.data; bpy.data.objects.remove(o)
        s.o = [link(bpy.data.objects.new(name + str(i), me)) for i in range(n)]
        for o in s.o: o.visible_shadow = False
    def begin(s): s.i = 0
    def put(s, p, r):
        if r < .001 or s.i >= len(s.o): return
        o = s.o[s.i]; o.location = p; o.scale = (r, r, r); o.hide_render = False; s.i += 1
    def end(s):
        for o in s.o[s.i:]: o.hide_render = True
def ring(name, R, r, col, k):
    bm = bmesh.new(); add_torus(bm, (0, 0, 0), R, r, axis=(0, 0, 1), n=72, m=8); o = finish(bm, name, emat(name, col, k)); o.visible_shadow = False; return o

def build_shelter():
    """an open-fronted concrete shelter around the characters"""
    con = mat('concrete', '#b9b6b0', .85, bump=('noise', 14, .6)); stripe = mat('stripe', '#f2a93b', .6); inn = mat('inner', '#ddd2bd', .8); r = empty('shelter'); bm = bmesh.new()
    W, D, H, T = 2.5, 1.5, 2.15, .2
    add_box(bm, (0, D, H / 2), (W + 2 * T, T, H), .03, mi=2)
    for s in (-1, 1): add_box(bm, (s * (W / 2 + T / 2), D / 2, H / 2), (T, D + T, H), .03, mi=0)
    add_box(bm, (0, D / 2, H + T / 2), (W + 2 * T + .1, D + T + .1, T), .04, mi=0); add_box(bm, (0, D / 2, .02), (W, D, .04), .01, mi=0); add_box(bm, (0, -.12, H + T / 2), (W + 2 * T + .02, .04, .07), .01, mi=1)
    finish(bm, 'shelter_mesh', [con, stripe, inn], r); lamp = emat('shlamp', '#ffe0a8', 14); bm = bmesh.new(); add_box(bm, (0, D * .5, H - .03), (.9, .14, .05), .02); finish(bm, 'shelter_lamp', lamp, r)
    B = point('shelter_light', (0, .35, H - .2), 38, '#ffd9a0', .25, r); return r, B

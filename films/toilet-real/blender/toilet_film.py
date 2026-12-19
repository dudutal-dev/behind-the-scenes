# Toilet film, realistic 3D (Blender Cycles).
# Picture only: subtitles, labels, transitions and sound are added by the page in ../film.js.
# Run:  python -I toilet_film.py <assets_dir> <out_dir> [first_frame last_frame] [WxH] [spp]
# Timing comes from ../../toilet-toon (timeline.json, voice/dur.json, voice/lips.json), the same as the cartoon version,
# so the finished sound mix of that film fits this picture.
import bpy, bmesh, sys, os, json, math
from mathutils import Vector, Matrix, Euler

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
A = argv[0].rstrip('/') + '/'
OUT = argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'toilet-toon')
TL = json.load(open(os.path.join(SRC, 'timeline.json')))
DURS = json.load(open(os.path.join(SRC, 'voice', 'dur.json')))
LIPS = json.load(open(os.path.join(SRC, 'voice', 'lips.json')))
LINES = json.load(open(os.path.join(SRC, 'lines.json')))
FPS = 24
DUR = TL['dur']
NF = int(round(DUR * FPS))
F0, F1 = (int(argv[2]), int(argv[3])) if len(argv) > 3 else (1, NF)
RES = tuple(int(v) for v in argv[4].split('x')) if len(argv) > 4 else (720, 1280)
SPP = int(argv[5]) if len(argv) > 5 else 8

AT = {k: v for k, v in TL['vo'].items()}
END = {k: AT[k] + DURS[k] for k in AT}
PT = TL['portal']
WHO = {l['id']: l['who'] for l in LINES}

def clamp(x, a=0., b=1.): return max(a, min(b, x))
def lerp(a, b, u): return a + (b - a) * u
def seg(t, a, b): return clamp((t - a) / (b - a)) if b != a else float(t >= b)
def eo(u): return 1 - (1 - u) ** 3
def eio(u): return 4 * u ** 3 if u < .5 else 1 - (-2 * u + 2) ** 3 / 2
def hash1(i): x = math.sin(i * 127.1 + 311.7) * 43758.5453; return x - math.floor(x)
def talking(who, t): return any(WHO[k] == who and AT[k] <= t <= END[k] for k in AT)
def lip(k, t):
    t0 = AT[k]
    if t < t0 or t > END[k]: return 0.
    o = LIPS[k]['o']; x = (t - t0) * 24; i = int(x); u = x - i
    a = o[min(len(o) - 1, i)]; b = o[min(len(o) - 1, i + 1)]
    return lerp(a, b, u)
def mouth(who, t): return max([0.] + [lip(k, t) for k in AT if WHO[k] == who])

# story beats (same as the cartoon and the earlier 3D version)
PRESS = AT['c3'] - .3; SP0 = END['c3'] - .5; BRK = AT['c5'] + .35; REF0 = AT['c5'] + 1.6
DRY0 = END['g4'] + .15; GAS0 = AT['c6'] + .3; BACK = AT['c7'] - .6; FLUSH2 = AT['c7'] + 1.6
def inside(t): return PT['sw'] <= t < BACK

FLOOR = -1.31                 # bathroom floor height (the bathroom model's own coordinates)
DIO = Vector((60, 0, 0))      # where the cutaway studio stands
S = 2.3                       # cutaway toilet scale

# ───────────────────────── helpers ─────────────────────────
def link(o, coll=None): (coll or bpy.context.scene.collection).objects.link(o); return o
def mat(name, col, rough=.4, metal=0., ss=0., coat=0., alpha=1., trans=0., ior=1.45, emis=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if ss: b.inputs['Subsurface Weight'].default_value = ss; b.inputs['Subsurface Scale'].default_value = .05
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .06
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if trans: b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = ior
    if emis: b.inputs['Emission Color'].default_value = (*emis[0], 1); b.inputs['Emission Strength'].default_value = emis[1]
    return m
def obj_from_bm(name, bm, mats, smooth=True, coll=None):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); link(o, coll); return o
def aim(o, tgt):
    d = Vector(tgt) - o.location; o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

def revolve(bm, prof, n=64, sx=1., closed=True):
    """solid of revolution around Z: prof = [(r, z)] closed loop (or open curve), returns nothing (adds to bm)"""
    rings = []
    for i in range(n):
        a = i / n * 2 * math.pi
        rings.append([bm.verts.new((r * math.cos(a) * sx, r * math.sin(a), z)) for r, z in prof])
    m = len(prof)
    for i in range(n):
        A_, B_ = rings[i], rings[(i + 1) % n]
        for j in range(m if closed else m - 1):
            j2 = (j + 1) % m
            vs = [A_[j], B_[j], B_[j2], A_[j2]]
            if len(set(vs)) == 4:
                try: bm.faces.new(vs)
                except ValueError: pass
def sweep(bm, path, r_out, r_in=None, n=24):
    """tube along a path lying in the XZ plane; annular wall if r_in"""
    P = [Vector(p) for p in path]; rings_o, rings_i = [], []
    for k, p in enumerate(P):
        t = (P[min(k + 1, len(P) - 1)] - P[max(k - 1, 0)]).normalized()
        nrm = Vector((-t.z, 0, t.x)); ax = Vector((0, 1, 0))
        rings_o.append([bm.verts.new(p + (nrm * math.cos(a) + ax * math.sin(a)) * r_out) for a in [i / n * 2 * math.pi for i in range(n)]])
        if r_in: rings_i.append([bm.verts.new(p + (nrm * math.cos(a) + ax * math.sin(a)) * r_in) for a in [i / n * 2 * math.pi for i in range(n)]])
    for k in range(len(P) - 1):
        for i in range(n):
            i2 = (i + 1) % n
            bm.faces.new([rings_o[k][i], rings_o[k][i2], rings_o[k + 1][i2], rings_o[k + 1][i]])
            if r_in: bm.faces.new([rings_i[k][i], rings_i[k + 1][i], rings_i[k + 1][i2], rings_i[k][i2]])
    for k, flip in ((0, True), (len(P) - 1, False)):
        if r_in:
            for i in range(n):
                i2 = (i + 1) % n; f = [rings_o[k][i], rings_i[k][i], rings_i[k][i2], rings_o[k][i2]]
                bm.faces.new(f[::-1] if not flip else f)
        else:
            f = rings_o[k][::-1] if flip else rings_o[k]; bm.faces.new(f)
def cube_bm(bm, c, d):
    r = bmesh.ops.create_cube(bm, size=1.)
    for v in r['verts']: v.co = Vector((c[0] + v.co.x * d[0], c[1] + v.co.y * d[1], c[2] + v.co.z * d[2]))
def cut(bm, keep_pos_y=True, fill=True):
    """bisect at y = 0, drop the front half and cap the opening (cap faces get material 1)"""
    bm.normal_update()
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    r = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, 0), plane_no=(0, 1, 0), clear_inner=keep_pos_y, clear_outer=not keep_pos_y, dist=1e-5)
    edges = [e for e in bm.edges if e.is_boundary]
    if edges and fill:
        f = bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=edges)
        for fc in f['geom']:
            if isinstance(fc, bmesh.types.BMFace): fc.material_index = 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

# ───────────────────────── the cutaway toilet (three.js layout: x front→tank, y up, z toward camera) ─────────────────────────
BX, EL = -.12, 1.25
BOWL = [(.035, .13), (.06, .18), (.1, .24), (.14, .3), (.163, .36), (.17, .395)]
def rAt(y):
    if y <= BOWL[0][1]: return BOWL[0][0]
    for i in range(1, len(BOWL)):
        if y <= BOWL[i][1]:
            (r0, y0), (r1, y1) = BOWL[i - 1], BOWL[i]; return lerp(r0, r1, (y - y0) / (y1 - y0))
    return BOWL[-1][0]
TRAP3 = [(BX, .135), (BX + .02, .09), (BX + .08, .07), (BX + .15, .1), (BX + .19, .17), (BX + .22, .225), (BX + .25, .235), (BX + .28, .22), (BX + .3, .16), (BX + .31, .08), (BX + .31, 0), (BX + .31, -.12)]
def catmull(pts, n=400):
    P = [Vector((x, 0, y)) for x, y in pts]
    # centripetal-ish: uniform Catmull–Rom, then resample by arc length
    dense = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for k in range(20):
            u = k / 20; u2, u3 = u * u, u * u * u
            dense.append(.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3))
    dense.append(P[-1])
    L = [0.]
    for i in range(1, len(dense)): L.append(L[-1] + (dense[i] - dense[i - 1]).length)
    out = []
    for k in range(n + 1):
        d = k / n * L[-1]; i = 1
        while i < len(L) - 1 and L[i] < d: i += 1
        u = (d - L[i - 1]) / ((L[i] - L[i - 1]) or 1); out.append(dense[i - 1].lerp(dense[i], u))
    return out
TRAP = catmull(TRAP3)                       # 401 points, local units, (x, 0, height)
TS = [(k / 400, p.z) for k, p in enumerate(TRAP)]
uC = max(TS, key=lambda s: s[1])[0]
LC = max(s[1] for s in TS) - .022
def trap_at(u): i = clamp(u) * 400; k = int(min(i, 399)); return TRAP[k].lerp(TRAP[k + 1], i - k)
def pool(L):
    lo = min([s for s in TS if s[0] <= uC], key=lambda s: s[1])
    if L < lo[1] - .02: return None
    b = lo[0]
    for u, y in TS:
        if lo[0] <= u <= uC and y <= L + .02: b = max(b, u)
        elif lo[0] < u <= uC and y > L + .02: break
    a2 = lo[0]; i0 = next(i for i, s in enumerate(TS) if s[0] >= lo[0])
    for i in range(i0, -1, -1):
        if TS[i][1] > L + .02: break
        a2 = TS[i][0]
    return (a2, b)

def state(t):
    tank, L, rng, flap, siph, press = .45, LC, None, 0., 0., 0.
    if t < AT['c2'] + .4: tank = .45
    elif t < PRESS + .2: tank = lerp(.45, 1, eo(seg(t, AT['c2'] + .4, AT['c2'] + 3.6)))
    elif t < REF0: tank = 1 - seg(t, PRESS + .25, AT['c3'] + 3.2) ** .85
    else: tank = eo(seg(t, REF0, REF0 + 9))
    press = seg(t, PRESS - .1, PRESS) * (1 - seg(t, PRESS + .4, PRESS + .6))
    flap = eo(seg(t, PRESS + .05, PRESS + .3)) * (1 - eo(seg(t, AT['c3'] + 3.3, AT['c3'] + 3.8)))
    pour = seg(t, PRESS + .3, SP0)
    if PRESS + .3 <= t < SP0: L = lerp(LC, .3, eo(pour))
    elif SP0 <= t < BRK: L = lerp(.3, .14, seg(t, SP0, BRK - .3) ** .8)
    elif t >= BRK: L = lerp(lerp(.14, .175, eo(seg(t, BRK, BRK + .6))), LC, eo(seg(t, REF0 + .4, REF0 + 4)))
    if t >= DRY0: L = lerp(L, .02, eo(seg(t, DRY0, DRY0 + .8)))
    rng = pool(L)
    if PRESS + 1 <= t < SP0: k = seg(t, PRESS + 1, SP0); rng = (rng[0] if rng else 0, lerp(uC, 1, k * k))
    elif SP0 <= t < BRK: rng = (0, 1); siph = 1
    elif BRK <= t < BRK + .7:
        k = eo(seg(t, BRK, BRK + .7)); p = pool(L) or (0, uC); rng = (p[0], lerp(1, p[1], k)); siph = 1 - k
    return dict(tank=tank, L=L, rng=rng, flap=flap, siph=siph, press=press)

# ───────────────────────── build ─────────────────────────
def build_bathroom():
    bpy.ops.import_scene.gltf(filepath=A + 'props/modern_bathroom_ccby/scene.gltf')
    for o in list(bpy.data.objects):
        if 'Window' in o.name: o.hide_render = True

def build_guy():
    sc = bpy.context.scene
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=A + 'chars/rocketbox_Male_Adult_08/Export/Male_Adult_08_facial.fbx')
    cnew = [o for o in bpy.data.objects if o not in before]
    carm = [o for o in cnew if o.type == 'ARMATURE'][0]; mesh = [o for o in cnew if o.type == 'MESH'][0]
    TX = A + 'chars/rocketbox_Male_Adult_08/Textures/'
    for im in bpy.data.images:
        fn = os.path.basename(im.filepath.replace('\\', '/'))
        if os.path.exists(TX + fn):
            im.filepath = TX + fn; im.reload()
            if 'normal' in fn or 'specular' in fn: im.colorspace_settings.name = 'Non-Color'
    for m in mesh.data.materials:
        nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
        if not b: continue
        for l in list(b.inputs['Specular IOR Level'].links) + list(b.inputs['Roughness'].links): nt.links.remove(l)
        b.inputs['Roughness'].default_value = .5; b.inputs['Specular IOR Level'].default_value = .4
        head = any(n.type == 'TEX_IMAGE' and n.image and 'head' in n.image.name for n in nt.nodes)
        b.inputs['Subsurface Weight'].default_value = .04 if head else 0.
        if head: b.inputs['Subsurface Radius'].default_value = (1, .35, .2); b.inputs['Subsurface Scale'].default_value = .01
        for n in nt.nodes:
            if n.type == 'TEX_IMAGE' and n.image and 'opacity' in (n.image.name + n.image.filepath).lower():
                nt.links.new(n.outputs['Alpha'], b.inputs['Alpha'])
    # glasses, modelled at the rest pose and parented to the head bone
    frame = mat('frame', (.008, .006, .006), .18); frame.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .25
    G = []
    for sx in (-1, 1):
        cx, cy, cz = sx * .033, -.128, 1.688
        bpy.ops.mesh.primitive_torus_add(major_radius=.024, minor_radius=.0046, major_segments=48, minor_segments=8, location=(cx, cy, cz), rotation=(math.pi / 2, 0, 0))
        r = bpy.context.active_object; r.scale = (1.2, .74, 1); G.append(r)
        a = Vector((sx * .063, cy + .005, cz + .004)); bp = Vector((sx * .072, 0., cz - .006)); d = bp - a
        bpy.ops.mesh.primitive_cylinder_add(radius=.0022, depth=d.length, vertices=8, location=(a + bp) / 2)
        tt = bpy.context.active_object; tt.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); G.append(tt)
    bpy.ops.mesh.primitive_cylinder_add(radius=.0022, depth=.017, vertices=8, location=(0, -.131, 1.692), rotation=(0, math.pi / 2, 0)); G.append(bpy.context.active_object)
    for g in G:
        g.data.materials.append(frame)
        for p in g.data.polygons: p.use_smooth = True
        mw = g.matrix_world.copy(); g.parent = carm; g.parent_type = 'BONE'; g.parent_bone = 'Bip01 Head'
        bpy.context.view_layer.update(); g.matrix_world = mw
    # motion: every clip goes onto one hidden armature; the visible one copies it bone by bone
    acts = {}
    aarm = None
    for name in ['m_idle_neutral_01', 'm_gestic_talk_neutral_01', 'm_gestic_talk_excited_01', 'm_gestic_presentation_right_01', 'm_gestic_presentation_right_02',
                 'm_gestic_thoughtful_01', 'm_cheer_01', 'm_idle_touch_face_01', 'm_gestic_listen_deny_01', 'm_gestic_shrug_01', 'm_claphands_01', 'm_walk_neutral_01', 'm_idle_breathe_01']:
        before = set(bpy.data.objects)
        bpy.ops.import_scene.fbx(filepath=A + 'anims/rocketbox/' + name + '.fbx')
        new = [o for o in bpy.data.objects if o not in before]
        arm = [o for o in new if o.type == 'ARMATURE'][0]
        act = arm.animation_data.action; act.name = name; act.use_fake_user = True; acts[name] = act
        if aarm is None:
            aarm = arm; arm.name = 'MOCAP'
            for o in new:
                if o is not arm: bpy.data.objects.remove(o)
        else:
            for o in new: bpy.data.objects.remove(o)
    aarm.hide_render = True
    for pb in carm.pose.bones:
        if pb.name in aarm.pose.bones and 'Eye' not in pb.name and 'Jaw' not in pb.name:
            c = pb.constraints.new('COPY_ROTATION'); c.target = aarm; c.subtarget = pb.name
            if pb.name == 'Bip01 Pelvis':
                c2 = pb.constraints.new('COPY_LOCATION'); c2.target = aarm; c2.subtarget = pb.name
    # right-hand reach (button presses), switched on by influence
    ik_t = bpy.data.objects.new('IK_T', None); link(ik_t); ik_p = bpy.data.objects.new('IK_P', None); link(ik_p)
    armc = [carm.pose.bones[b].constraints[0] for b in ('Bip01 R UpperArm', 'Bip01 R Forearm', 'Bip01 R Hand')]
    ik = carm.pose.bones['Bip01 R Forearm'].constraints.new('IK'); ik.target = ik_t; ik.pole_target = ik_p; ik.chain_count = 2; ik.influence = 0; ik.pole_angle = math.radians(-90)
    root = bpy.data.objects.new('GUY', None); link(root)
    carm.parent = root; aarm.parent = root
    return dict(carm=carm, aarm=aarm, mesh=mesh, root=root, acts=acts, ik=ik, ik_t=ik_t, ik_p=ik_p, aloc0=aarm.location.copy(), armc=armc)

def build_cube():
    S0 = .5
    root = bpy.data.objects.new('CUBE', None); link(root)
    hop = bpy.data.objects.new('CUBE_hop', None); link(hop); hop.parent = root
    bpy.ops.mesh.primitive_cube_add(size=S0, location=(0, 0, S0 / 2))
    c = bpy.context.active_object; c.name = 'cube_body'
    bv = c.modifiers.new('bv', 'BEVEL'); bv.width = .07; bv.segments = 6; bv.limit_method = 'NONE'
    c.modifiers.new('ss', 'SUBSURF').levels = 2
    for p in c.data.polygons: p.use_smooth = True
    c.data.materials.append(mat('pink', (1., .05, .32), .35, ss=.05, coat=.4)); c.parent = hop
    white = mat('eyewhite', (.95, .95, .93), .15, coat=.8); iris = mat('iris', (.12, .07, .04), .1, coat=1); dark = mat('mouthc', (.18, .02, .05), .6)
    fy = -S0 / 2 - .005; eyes, irises = [], []
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.062, location=(sx * .1, fy + .03, .34), segments=32, ring_count=16)
        e = bpy.context.active_object; e.scale = (1, .55, 1.15); e.data.materials.append(white); e.parent = hop; eyes.append(e)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.03, location=(sx * .1, fy - .003, .33), segments=24, ring_count=12)
        i = bpy.context.active_object; i.scale = (1, .4, 1); i.data.materials.append(iris); i.parent = hop; irises.append(i)
        for o in (e, i):
            for p in o.data.polygons: p.use_smooth = True
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.05, location=(0, fy + .012, .18), segments=32, ring_count=16)
    m = bpy.context.active_object; m.scale = (1.2, .3, .45); m.data.materials.append(dark); m.parent = hop
    for p in m.data.polygons: p.use_smooth = True
    return dict(root=root, hop=hop, body=c, eyes=eyes, irises=irises, mouth=m, eye0=[e.location.copy() for e in eyes], iris0=[i.location.copy() for i in irises])

def build_cutaway():
    col = bpy.data.collections.new('CUTAWAY'); bpy.context.scene.collection.children.link(col)
    cer = mat('ceramic', (.93, .93, .91), .08, coat=.8); cer.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .6
    cutm = mat('ceramic_cut', (.82, .78, .72), .75)
    chrome = mat('chrome', (.9, .91, .93), .1, metal=1.)
    rubber = mat('rubber', (.55, .07, .08), .55)
    plastic = mat('plastic', (.88, .86, .80), .45); grey = mat('valve', (.38, .43, .48), .35)
    water = mat('water', (.06, .45, .95), .04, coat=1., alpha=.75)
    G = bpy.data.objects.new('TOILET', None); link(G, col); G.location = DIO; G.scale = (S, S, S)
    def part(name, bm, mats, parent=G, smooth=True, do_cut=True, shell=0.):
        if do_cut: cut(bm, fill=not shell)
        o = obj_from_bm(name, bm, mats, smooth, col); o.parent = parent
        if shell:
            sd = o.modifiers.new('wall', 'SOLIDIFY'); sd.thickness = shell; sd.offset = -1; sd.use_rim = True; sd.material_offset_rim = 1; sd.use_even_offset = True
        return o
    # bowl: one solid of revolution (outside, rim, inside), stretched front to back
    prof = [(.12, 0), (.14, .015), (.13, .07), (.14, .17), (.18, .28), (.2, .36), (.205, .395), (.2, .405), (.185, .408), (.17, .402)] + [(r, y) for r, y in reversed(BOWL)]
    bm = bmesh.new(); revolve(bm, prof, 72, sx=EL, closed=False)
    for v in bm.verts: v.co.x += BX
    bowl = part('bowl', bm, [cer, cutm], shell=.012)
    bowl.modifiers.new('ws', 'WEIGHTED_NORMAL')
    # pedestal (a shell, so the trap inside shows), rear deck
    bm = bmesh.new(); cube_bm(bm, (.19, 0, .355), (.2, .32, .15)); part('deck', bm, [cer, cutm], smooth=False, shell=.012)
    # trapway: ceramic tube with a wall, cut open
    bm = bmesh.new(); sweep(bm, TRAP[::8] + [TRAP[-1]], .03, None, 28); [bm.faces.remove(f) for f in [f for f in bm.faces if len(f.verts) > 4]]; part('trap', bm, [cer, cutm], shell=-.012)
    bm = bmesh.new(); r = bmesh.ops.create_cone(bm, cap_ends=True, segments=40, radius1=.075, radius2=.075, depth=.012)
    for v in bm.verts: v.co += Vector((BX + .31, 0, .004))
    part('flange', bm, [mat('flange', (.23, .21, .19), .8), cutm])
    # seat ring and raised lid
    bm = bmesh.new(); bmesh.ops.create_circle(bm, segments=8, radius=1)
    bm.free()
    bm = bmesh.new(); prof = [(.15 + .022 * math.cos(a), .418 + .012 * math.sin(a)) for a in [i / 16 * 2 * math.pi for i in range(16)]]
    revolve(bm, prof, 64, sx=EL * 1.03)
    for v in bm.verts: v.co.x += BX
    seatm = mat('seat', (.97, .97, .96), .25, coat=.5)
    part('seat', bm, [seatm, cutm], shell=.004)
    bm = bmesh.new(); cube_bm(bm, (-.2, 0, .012), (.4, .36, .022))
    for v in bm.verts:
        p = v.co.copy(); a = -1.42; v.co = Vector((BX + .2 + p.x * math.cos(a) - p.z * math.sin(a), p.y, .43 + p.x * math.sin(a) + p.z * math.cos(a)))
    part('lid', bm, [seatm, cutm], smooth=False)
    # tank: hollow box, lid on top
    TK = Vector((.19, 0, 0))
    for nm, c, d in [('tb', (0, 0, .43), (.2, .42, .012)), ('tl', (-.094, 0, .62), (.012, .42, .38)), ('tr', (.094, 0, .62), (.012, .42, .38)),
                     ('tk', (0, .204, .62), (.2, .012, .38)), ('ttop', (0, 0, .826), (.21, .43, .03))]:
        bm = bmesh.new(); cube_bm(bm, TK + Vector(c), d)
        o = part(nm, bm, [cer, cutm], smooth=False); bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .004; bv.segments = 2
    # inside the tank
    def cyl(name, c, r, h, m, parent=G, verts=32, rot=None, do_cut=False):
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=h)
        if rot: bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(rot[1], 3, rot[0]))
        for v in bm.verts: v.co += Vector(c)
        if do_cut: cut(bm)
        o = obj_from_bm(name, bm, [m, cutm], True, col); o.parent = parent; return o
    cyl('seatring', TK + Vector((0, 0, .445)), .04, .02, plastic, do_cut=True)
    cyl('overflow', TK + Vector((.05, .03, .56)), .012, .24, plastic)
    flapP = bpy.data.objects.new('flapP', None); link(flapP, col); flapP.parent = G; flapP.location = TK + Vector((.036, 0, .458))
    cyl('flapper', (-.036, 0, 0), .035, .014, rubber, parent=flapP, verts=40)
    chain = cyl('chain', (0, 0, 0), .004, .38, chrome, verts=8)
    cyl('fillvalve', TK + Vector((-.045, .14, .59)), .012, .3, grey)
    bm = bmesh.new(); cube_bm(bm, TK + Vector((-.045, .14, .755)), (.05, .05, .04)); o = obj_from_bm('fillhead', bm, [grey], False, col); o.parent = G
    flo = cyl('float', (0, 0, 0), .03, .07, plastic)
    cyl('supply', TK + Vector((-.045, .14, .3)), .006, .25, chrome, verts=12)
    btn = cyl('button', (0, 0, 0), .03, .012, chrome, verts=40)
    # water bodies (rebuilt per frame)
    def empty_mesh(name):
        me = bpy.data.meshes.new(name); me.materials.append(water); me.materials.append(water); o = bpy.data.objects.new(name, me); link(o, col); o.parent = G; return o
    W = dict(bowl=empty_mesh('w_bowl'), trap=empty_mesh('w_trap'), tank=empty_mesh('w_tank'))
    # studio: floor and a curved backdrop
    bm = bmesh.new()
    prof = [(-6, 0)] + [(2.5 + 1.6 * math.sin(a), 1.6 - 1.6 * math.cos(a)) for a in [i / 12 * math.pi / 2 for i in range(13)]] + [(4.1, 6)]
    rows = []
    for x in (-8, 8):
        rows.append([bm.verts.new((x, y, z)) for y, z in prof])
    for j in range(len(prof) - 1): bm.faces.new([rows[0][j], rows[1][j], rows[1][j + 1], rows[0][j + 1]])
    studio = obj_from_bm('studio', bm, [mat('studio', (.20, .25, .30), .85)], True, col); studio.location = DIO
    # drops, bubbles, gas
    drop_m = mat('drop', (.55, .8, 1.), .03, trans=1., ior=1.33)
    bub_m = mat('bubble', (1, 1, 1), .05, alpha=.45, coat=1.)
    gas_m = mat('gas', (.55, .7, .25), .9, alpha=.22)
    P = dict(drops=[], bubbles=[], gas=[])
    for k, n, r, m in (('drops', 46, .012, drop_m), ('bubbles', 20, .014, bub_m), ('gas', 26, .03, gas_m)):
        for i in range(n):
            bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=r)
            o = obj_from_bm(k + str(i), bm, [m], True, col); o.parent = G; o.location = (0, 50, -50); P[k].append(o)
    return dict(G=G, col=col, W=W, flapP=flapP, float=flo, btn=btn, chain=chain, P=P, TK=TK)

def lights_bathroom():
    sc = bpy.context.scene
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
    env = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(A + 'hdri/venice_sunset_1k.hdr')
    w.node_tree.links.new(env.outputs[0], w.node_tree.nodes['Background'].inputs[0]); w.node_tree.nodes['Background'].inputs[1].default_value = 1.
    def area(name, loc, e, size, col, tgt, sy=None):
        l = bpy.data.lights.new(name, 'AREA'); l.energy = e; l.size = size; l.color = col; l.shape = 'RECTANGLE'; l.size_y = sy or size
        o = bpy.data.objects.new(name, l); link(o); o.location = loc; aim(o, tgt); return o
    area('ceiling', (0, 0, 1.25), 180, 1.6, (1, .93, .84), (0, 0, -1.3), 1.)
    area('key', (.9, -1.2, .6), 260, 1.2, (1, .95, .88), (-.9, .1, -.4))
    area('fill', (.8, 2., .2), 70, 1.5, (.85, .9, 1), (-.9, 0, -.5))
    area('window', (0, 3.6, 0), 300, 3., (1, .86, .7), (-1, 0, -.8), 2.4)
    # cutaway studio lights
    area('s_key', DIO + Vector((-2.2, -3.2, 3.6)), 520, 2.5, (1, .96, .9), DIO + Vector((0, 0, .9)))
    area('s_fill', DIO + Vector((3.2, -2.6, 1.8)), 160, 2.5, (.85, .92, 1), DIO + Vector((0, 0, .9)))
    area('s_rim', DIO + Vector((.5, 2.5, 3.4)), 300, 2., (1, .95, .85), DIO + Vector((0, 0, 1.)))

# ───────────────────────── per frame ─────────────────────────
def water_meshes(C, st):
    W = C['W']
    def put(o, bm):
        cut(bm); me = o.data; bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = True
    L = st['L']
    bm = bmesh.new()
    if L > BOWL[0][1] + .003:
        prof = [(0, BOWL[0][1])] + [(rAt(lerp(BOWL[0][1], L, i / 10)) * .97, lerp(BOWL[0][1], L, i / 10)) for i in range(11)] + [(0, L)]
        revolve(bm, prof, 48, sx=EL)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
        for v in bm.verts: v.co.x += BX
    put(W['bowl'], bm)
    bm = bmesh.new(); rng = st['rng']
    if rng and rng[1] - rng[0] > .004:
        pts = [trap_at(lerp(rng[0], rng[1], i / 40)) for i in range(41)]; sweep(bm, pts, .028, None, 20)
    put(W['trap'], bm)
    bm = bmesh.new(); top = .44 + .24 * st['tank']
    cube_bm(bm, C['TK'] + Vector((0, .0, (.437 + top) / 2)), (.174, .394, max(.002, top - .437)))
    put(W['tank'], bm)
    C['float'].location = C['TK'] + Vector((-.045, .14, max(.48, top - .03)))
    C['flapP'].rotation_euler = (0, -st['flap'] * 1.2, 0)
    C['btn'].location = C['TK'] + Vector((0, .06, .842 - st['press'] * .006))
    C['chain'].location = C['TK'] + Vector((0, .02, .64 + st['flap'] * .02))

def particles(C, t, st):
    P = C['P']; far = Vector((0, 50, -50))
    for k in P:
        for o in P[k]: o.location = far
    STREAM = [Vector(p) for p in [(.19, .03, .44), (.17, .03, .4), (.08, .03, .385), (.03, .03, .37), (-.01, .03, .3), (-.03, .03, .22)]]
    def along(pts, u):
        u = clamp(u) * (len(pts) - 1); i = min(int(u), len(pts) - 2); return pts[i].lerp(pts[i + 1], u - i)
    if st['flap'] > .2 and st['tank'] > .02:
        for i, o in enumerate(P['drops']):
            ph = ((t - PRESS) * 1.6 + i / len(P['drops'])) % 1; p = along(STREAM, ph); p.y += hash1(i) * .05; p.z = max(p.z, st['L']); o.location = p
            o.scale = [.8 + hash1(i + 3) * .5] * 3
    if st['siph'] > .05:
        for i, o in enumerate(P['drops'][:14]):
            ph = ((t - SP0) * 1.3 + i / 14) % 1; p = trap_at(ph); p.y = .005 + hash1(i) * .02; o.location = p; o.scale = [.8] * 3
    if BRK - .2 <= t < BRK + 1.6:
        for i, o in enumerate(P['bubbles']):
            ph = seg(t, BRK - .2 + i * .05, BRK + .6 + i * .05)
            if 0 < ph < 1: p = trap_at(lerp(.6, .02, ph)); p.z += ph * .12; p.y = .005 + hash1(i) * .02; o.location = p; o.scale = [.6 + hash1(i) * .8] * 3
    if t >= GAS0:
        for i, o in enumerate(P['gas']):
            ph = ((t - GAS0) * .32 + i / len(P['gas'])) % 1
            if (t - GAS0) * .32 < i / len(P['gas']) * .3: continue
            if ph < .65: p = trap_at(1 - ph / .65)
            else: p = Vector((BX + (hash1(i) - .5) * .12, 0, lerp(.14, .75, (ph - .65) / .35)))
            p.y = .01 + hash1(i + 2) * .04; o.location = p; o.scale = [(.5 + ph * 1.2) * math.sin(ph * math.pi) + .05] * 3

# ───────────────────────── motion plan ─────────────────────────
def guy_clips():
    """[(t0, t1, clip)] for the whole film"""
    talk = ['m_gestic_talk_neutral_01', 'm_gestic_presentation_right_01', 'm_gestic_talk_excited_01', 'm_gestic_presentation_right_02']
    out = [(0, 1.0, 'm_walk_neutral_01')]
    cur = 1.0
    plan = [  # guy's beats after the walk-in
        (AT['g1'], END['g1'], 'm_gestic_talk_excited_01'),
        (END['g1'], AT['g2'] - .3, 'm_idle_neutral_01'),
        (AT['g2'] - .3, PRESS - 1.2, 'm_gestic_thoughtful_01'),
        (PRESS - 1.2, PRESS + 1.0, 'm_idle_breathe_01'),       # turns to watch the button
        (PRESS + 1.0, AT['g3'], 'm_idle_neutral_01'),
        (AT['g3'], END['g3'] + .3, 'm_gestic_shrug_01'),
        (END['g3'] + .3, AT['g4'], 'm_gestic_thoughtful_01'),
        (AT['g4'], DRY0 + .6, 'm_cheer_01'),
        (DRY0 + .6, AT['g5'] - .4, 'm_idle_neutral_01'),
        (AT['g5'] - .4, BACK, 'm_gestic_listen_deny_01'),
        (BACK, FLUSH2 - 1.6, 'm_idle_neutral_01'),
        (FLUSH2 - 1.6, FLUSH2 + 1.2, 'm_gestic_talk_neutral_01'),
        (FLUSH2 + 1.2, DUR + 1, 'm_claphands_01'),
    ]
    for a, b, c in plan:
        if a > cur + .6: out.append((cur, a, 'm_idle_neutral_01'))
        else: a = cur
        out.append((a, b, c)); cur = b
    return out

def setup_nla(Gy, clips):
    aarm = Gy['aarm']; ad = aarm.animation_data or aarm.animation_data_create(); ad.action = None
    tracks = [ad.nla_tracks.new(), ad.nla_tracks.new()]
    OV = .35
    for k, (t0, t1, name) in enumerate(clips):
        act = Gy['acts'][name]; fs, fe = act.frame_range
        a = max(0, t0 - OV / 2) * FPS + 1; b = (t1 + OV / 2) * FPS + 1
        tr = tracks[k % 2]
        st = tr.strips.new(name + str(k), int(a), act)
        st.action_frame_start, st.action_frame_end = fs, fe
        L = fe - fs; st.repeat = max(.05, (b - int(a)) / L)
        st.blend_in = st.blend_out = min(OV * FPS, (b - a) / 3) if k else 0
        if k == 0: st.blend_in = 0
        st.extrapolation = 'NOTHING'; st.blend_type = 'REPLACE'
        st.use_auto_blend = False

def guy_pos(t):
    """root position (x, y) on the floor, z of the floor, yaw (facing), walking flag"""
    if not inside(t) and t < BACK:
        # bathroom: walk in from the right edge, stop by the toilet
        u = seg(t, 0, 1.0); x0, y0, x1, y1 = -.78, 1.53, -.85, .72      # 0.81 m in 1 s: the clip's own stride
        x, y = lerp(x0, x1, u), lerp(y0, y1, u)
        walk_yaw = math.atan2(y1 - y0, x1 - x0) + math.pi / 2
        face = math.atan2(1.05 - y, 1.85 - x) + math.pi / 2 - math.radians(22 if talking('CUBE', t) else 10)
        yaw = lerp(walk_yaw, face, eio(seg(t, .85, 1.4)))
        return Vector((x, y, FLOOR)), yaw
    if inside(t):
        byTank = t < AT['c3'] + 1.2
        drop = (1 - eo(seg(t, PT['sw'], PT['sw'] + .55))) * 2.2
        if byTank:
            p = DIO + Vector((.98, -.22, drop))
            base = math.radians(28 if talking('CUBE', t) else 15)
            k = eio(seg(t, PRESS - 1.3, PRESS - .8)) * (1 - eio(seg(t, PRESS + .7, PRESS + 1.2)))
            return p, lerp(base, math.radians(-55), k)
        p = DIO + Vector((-1.3, -.45, 0)); yaw = math.radians(35 if not talking('CUBE', t) else 50)
        return p, yaw
    # back in the bathroom
    p = Vector((-.85, .72, FLOOR))
    face_cam = math.atan2(1.05 - p.y, 1.85 - p.x) + math.pi / 2 - math.radians(12)
    yaw = face_cam - math.radians(18 if talking('CUBE', t) else 0)
    return p, yaw

def walk_comp(t):
    """the walk clip moves the pelvis forward; cancel that so the root carries the travel"""
    for a, b in ((0, 1.0),):
        if a - .2 <= t <= b + .2:
            f = (t - a) * FPS; return 1.214 * ((f % 36) / 36)
    return 0.

def cube_pos(t):
    if not inside(t) and t < BACK:
        u = seg(t, .2, 1.4); x0, y0, x1, y1 = -.8, -1.2, -.95, -.55
        p = Vector((lerp(x0, x1, u), lerp(y0, y1, u), FLOOR))
        face = math.atan2(1.05 - p.y, 1.85 - p.x) + math.pi / 2 + math.radians(28 if talking('GUY', t) else 14)
        return p, face, (u > 0 and u < 1)
    if inside(t):
        drop = (1 - eo(seg(t, PT['sw'], PT['sw'] + .7))) * 2.6
        if t < AT['c3'] + 1.2: return DIO + Vector((1.62, -.95, drop)), math.radians(-25), False
        return DIO + Vector((-.78, -1.1, 0)), math.radians(-30), False
    p = Vector((-.95, -.55, FLOOR)); return p, math.atan2(1.05 - p.y, 1.85 - p.x) + math.pi / 2 + math.radians(20), False

# ───────────────────────── camera: keep the given points inside the feed's safe area ─────────────────────────
LENS = [22.]
SAFE = (140 / 1080, 940 / 1080, 600 / 1920, 1490 / 1920)
def fit(pts, yaw, pitch, lens):
    """yaw 0 looks toward +y; pitch > 0 looks down. Returns (location, rotation)"""
    f = Vector((math.sin(yaw) * math.cos(pitch), math.cos(yaw) * math.cos(pitch), -math.sin(pitch))).normalized()
    r = f.cross(Vector((0, 0, 1))).normalized(); u = r.cross(f).normalized()
    c = sum(pts, Vector()) / len(pts)
    vf = 2 * math.atan(12 / lens); asp = RES[0] / RES[1]; th = math.tan(vf / 2)
    d = 6.
    for _ in range(16):
        cp = c - f * d; xs, ys = [], []
        for p in pts:
            q = p - cp; z = q.dot(f); xs.append(.5 + q.dot(r) / z / th / asp / 2); ys.append(.5 - q.dot(u) / z / th / 2)
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        wpp = 2 * d * th                          # metres per frame height at the target
        c += r * (((x0 + x1) / 2 - (SAFE[0] + SAFE[1]) / 2) * wpp * asp) - u * (((y0 + y1) / 2 - (SAFE[2] + SAFE[3]) / 2) * wpp)
        d *= clamp(max((x1 - x0) / (SAFE[1] - SAFE[0]), (y1 - y0) / (SAFE[3] - SAFE[2])), .6, 1.6)
    cp = c - f * d
    rot = f.to_track_quat('-Z', 'Y').to_euler()
    LENS[0] = lens
    return cp, rot

def body_pts(root, h, w=.32):
    m = root.matrix_world; out = []
    for x in (-w, w):
        for y in (-w * .7, w * .7):
            for z in (0, h): out.append(m @ Vector((x, y, z)))
    return out

def tw(p):   # cutaway local (three layout: x, height, depth toward camera) → world
    return DIO + Vector((p[0], -p[2] if len(p) > 2 else 0, p[1])) * S

# ───────────────────────── main ─────────────────────────
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
build_bathroom()
Gy = build_guy()
Cb = build_cube()
Ct = build_cutaway()
lights_bathroom()
setup_nla(Gy, guy_clips())
cd = bpy.data.cameras.new('CAM'); cd.lens = 22; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24
cam = bpy.data.objects.new('CAM', cd); link(cam); sc.camera = cam
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 6; sc.cycles.transparent_max_bounces = 6
sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .05; sc.cycles.texture_limit_render = '2048'
sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y = RES; sc.render.fps = FPS
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 93
sc.frame_start, sc.frame_end = F0, F1

KB = Gy['mesh'].data.shape_keys.key_blocks
LABELS = {}
BOXES = {}
def project(p):
    from bpy_extras.object_utils import world_to_camera_view
    v = world_to_camera_view(sc, cam, p); return (v.x, 1 - v.y, v.z)

def fitb(pts, yaw, pitch, lens):
    for _ in range(12):
        loc, rot = fit(pts, yaw, pitch, lens)
        if loc.x < 1.95 and loc.y < 2.2 and loc.y > -3.5: return loc, rot
        lens *= .9
    return loc, rot

def shot(t):
    g = body_pts(Gy['root'], 1.8); c = body_pts(Cb['root'], .55)
    both = g + c
    TOI = [Vector(p) for p in [(-2.08, -.2, -1.31), (-1.5, .2, -1.31), (-2.08, -.2, -.38), (-1.5, .2, -.38)]]
    if t < PT['rush']:
        k = eio(seg(t, 0, AT['c1']))
        if t < AT['c1'] - .15: return fitb(both + TOI, math.radians(-118 + 4 * k), math.radians(4), 20)
        k = eio(seg(t, AT['c1'] - .15, PT['rush']))
        return fitb(both + TOI, math.radians(-112 + 6 * k), math.radians(5), 24 + 2 * k)
    if t < PT['sw']:
        a_loc, a_rot = fitb(both + TOI, math.radians(-106), math.radians(5), 26)
        u = seg(t, PT['rush'], PT['sw']); u = u * u * u
        tgt = Vector((-1.85, 0, -.75)); b_loc = tgt + Vector((.25, 0, .5))
        loc = a_loc.lerp(b_loc, u); f = (tgt - loc).normalized()
        return loc, f.to_track_quat('-Z', 'Y').to_euler()
    if t < BACK:
        TANK = [tw((.09, .43, 0)), tw((.29, .86, 0)), tw((.09, .86, 0))]
        BOWLP = [tw((BX - .22, .42, 0)), tw((BX + .2, .42, 0)), tw((BX, .1, 0))]
        TRAPP = [tw((BX, .05, 0)), tw((BX + .35, .26, 0)), tw((BX + .35, 0, 0))]
        ALL = [tw((BX - .23, 0, 0)), tw((.3, .86, 0))]
        SH = [
            (PT['sw'], lambda: both + ALL, 8, 4, 22),
            (AT['c2'] + 1.0, lambda: both + TANK, 14, 4, 26),
            (AT['g2'] - .1, lambda: both + [tw((.19, .84, 0))], -6, 3, 26),
            (AT['c3'] - .1, lambda: both + TANK + BOWLP, 0, 4, 24),
            (AT['g3'] - .1, lambda: both, 12, 3, 30),
            (AT['c4'] - .1, lambda: both + BOWLP + TRAPP, -8, 4, 26),
            (AT['c5'] + 1.4, lambda: both + BOWLP + TRAPP + TANK, 4, 4, 24),
            (AT['g4'] - .1, lambda: both, -12, 3, 30),
            (AT['c6'] - .1, lambda: both + BOWLP + TRAPP, 8, 4, 26),
            (AT['g5'] - .15, lambda: both, 0, 3, 32),
        ]
        i = max(k for k in range(len(SH)) if SH[k][0] <= t)
        t0 = SH[i][0]; t1 = SH[i + 1][0] if i + 1 < len(SH) else BACK
        u = eio(seg(t, t0, t1))
        loc, rot = fit(SH[i][1](), math.radians(SH[i][2] * (1 - .4 * u)), math.radians(SH[i][3]), SH[i][4] * (1 + .04 * u))
        return loc, rot
    k = eio(seg(t, BACK, FLUSH2 - 1.6))
    if t < FLUSH2 - 1.7: return fitb(both + TOI, math.radians(-112 + 4 * k), math.radians(4), 22)
    k = eio(seg(t, FLUSH2 - 1.7, FLUSH2))
    return fitb(both + TOI, math.radians(-112 + 14 * k), math.radians(5), 24)

def frame(scene, depsgraph=None):
    t = (scene.frame_current - 1) / FPS
    st = state(t)
    water_meshes(Ct, st); particles(Ct, t, st)
    # guy
    p, yaw = guy_pos(t); R = Gy['root']; R.location = p; R.rotation_euler = (0, 0, yaw)
    Gy['aarm'].location = Gy['aloc0'] + Vector((0, walk_comp(t), 0))
    # reach for the button: in the cutaway (giant toilet) and at the end (real toilet)
    ik = Gy['ik']; inf = 0.
    if PRESS - 1.0 <= t < PRESS + .9:
        inf = eio(seg(t, PRESS - 1.0, PRESS - .35)) * (1 - eio(seg(t, PRESS + .35, PRESS + .9)))
        Gy['ik_t'].location = tw((.19, .842 + .03 - st['press'] * .006, -.06)) + Vector((0, 0, .06))
        Gy['ik_p'].location = p + Vector((1.2, .4, .9))
    elif FLUSH2 - .6 <= t < FLUSH2 + .9:
        inf = eio(seg(t, FLUSH2 - .6, FLUSH2 - .1)) * (1 - eio(seg(t, FLUSH2 + .4, FLUSH2 + .9)))
        pr = seg(t, FLUSH2 - .12, FLUSH2) * (1 - seg(t, FLUSH2 + .3, FLUSH2 + .45))
        Gy['ik_t'].location = Vector((-2.03, 0.04, -.38 + .07 - pr * .012))
        Gy['ik_p'].location = p + Vector((.3, .8, .6))
    inf = 0.
    ik.influence = inf
    for c in Gy['armc']: c.influence = 1 - inf * .95
    # face
    m = mouth('GUY', t)
    for k in KB:
        if k.name != 'Basis': k.value = 0.
    KB['AK_25_JawOpen'].value = m * .42; KB['AA_VI_10_aa'].value = m * .45
    KB['AA_VI_13_O'].value = m * .25 * (.5 + .5 * math.sin(t * 7.3))
    bl = 1. if ((t + .7) % 3.4) < .12 else 0.
    KB['AK_09_EyeBlinkLeft'].value = KB['AK_10_EyeBlinkRight'].value = bl
    curious = talking('GUY', t) and any(WHO[k] == 'GUY' and AT[k] <= t <= END[k] and k in ('g2', 'g3') for k in AT)
    KB['AK_03_BrowInnerUp'].value = .7 if curious else .15 + .2 * m
    happy = (AT['g4'] <= t < DRY0 + .8) or t > FLUSH2 + .9
    KB['AK_44_MouthSmileLeft'].value = KB['AK_45_MouthSmileRight'].value = .7 if happy else .12
    if AT['g5'] - .2 <= t < BACK:
        KB['AK_50_NoseSneerLeft'].value = KB['AK_51_NoseSneerRight'].value = .9; KB['AU_04_BrowLowerer'].value = .6
    # cube
    cp, cyaw, moving = cube_pos(t); Cb['root'].location = cp; Cb['root'].rotation_euler = (0, 0, cyaw)
    cm = mouth('CUBE', t); tk = talking('CUBE', t)
    hop = 0.; sq = 1.
    if moving:
        ph = (t * 2.6) % 1; hop = math.sin(ph * math.pi) * .14; sq = 1 - .12 * math.cos(ph * 2 * math.pi)
    elif tk:
        ph = t * 1.7; hop = max(0, math.sin(ph * 2 * math.pi)) ** 2 * .025; sq = 1 - .04 * math.cos(ph * 2 * math.pi) - .05 * cm
    land = seg(t, PT['sw'] + .55, PT['sw'] + .8)
    if 0 < land < 1: sq = 1 - .18 * math.sin(land * math.pi)
    Cb['hop'].location = (0, 0, hop); Cb['body'].scale = (1 / math.sqrt(sq), 1 / math.sqrt(sq), sq)
    Cb['mouth'].scale = (1.2 - .2 * cm, .3, .25 + .55 * cm)
    Cb['mouth'].location.z = .18 * sq
    bl = .12 if ((t + 1.9) % 3.1) < .12 else 1.
    look = .018 if not talking('CUBE', t) else .008
    for i, e in enumerate(Cb['eyes']):
        e.scale.z = 1.15 * bl; e.location.z = Cb['eye0'][i].z * sq
        ir = Cb['irises'][i]; ir.scale.z = bl; ir.location = Cb['iris0'][i] + Vector((look * (1 if True else -1), 0, -.005)); ir.location.z = Cb['iris0'][i].z * sq
    # camera
    bpy.context.view_layer.update()
    loc, rot = shot(t)
    if os.environ.get('CAMDBG'):
        v = [float(x) for x in os.environ['CAMDBG'].split(',')]
        loc = Vector(v[:3]); rot = (Vector(v[3:6]) - loc).to_track_quat('-Z', 'Y').to_euler(); LENS[0] = v[6]
    loc = loc + Vector((math.sin(t * .63) * .006, 0, math.sin(t * .47 + 1) * .004))
    cam.location = loc; cam.rotation_euler = rot; cam.data.lens = LENS[0]
    bpy.context.view_layer.update()
    # labels (anchor points on screen) and the characters' boxes for the frame check
    L = {}
    if inside(t):
        A_ = {'מצוף': ((.145 + .0, .64, -.14), AT['c2'] + 1.6, AT['g2'] - .1), 'פקק גומי': ((.19, .47, 0), AT['c3'] + .4, AT['g3']),
              'סיפון': ((BX + .25, .26, 0), AT['c4'] + 1., AT['c5']), 'שלולית': ((BX + .08, .08, 0), AT['c5'] + 2.5, AT['g4']), 'ביוב': ((BX + .31, 0, 0), GAS0 + .8, AT['g5'] - .2)}
        for name, (pp, a, b) in A_.items():
            if a <= t < b: L[name] = project(tw(pp))[:2]
    LABELS[scene.frame_current] = L
    bx = {}
    for who, obj, h in (('GUY', Gy['root'], 1.8), ('CUBE', Cb['root'], .55)):
        pts = [project(q) for q in body_pts(obj, h, .26)]
        bx[who] = [min(q[0] for q in pts), min(q[1] for q in pts), max(q[0] for q in pts), max(q[1] for q in pts)]
    BOXES[scene.frame_current] = bx

bpy.app.handlers.frame_change_pre.append(frame)
if os.environ.get('DEBUG'):
    sc.frame_set(300)
    for o in Ct['col'].objects:
        if o.type == 'MESH' and len(o.data.vertices):
            zs = [(o.matrix_world @ v.co).z for v in o.data.vertices]
            if max(zs) > 2.2 or min(zs) < -0.05: print('TALL', o.name, round(min(zs), 2), round(max(zs), 2))
os.makedirs(OUT, exist_ok=True)
sc.render.filepath = os.path.join(OUT, 'f_')
if os.environ.get('STILL'):
    for f in [int(x) for x in os.environ['STILL'].split(',')]:
        sc.frame_set(f); sc.render.filepath = os.path.join(OUT, 's_%04d.jpg' % f); bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
json.dump({'labels': LABELS, 'boxes': BOXES}, open(os.path.join(OUT, 'meta_%04d_%04d.json' % (F0, F1)), 'w'), ensure_ascii=False)

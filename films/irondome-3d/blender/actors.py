# The two characters as sculpted vinyl-style figures, posed from scratch every frame.
# Local units are centimetres (the guy is 170 tall); each root is scaled to the model. They face -y.
import bpy, bmesh, math
from mathutils import Vector, Matrix, Euler
from world import *

def set_mesh(o, bm):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.update()
def blank(name, mats, parent):
    me = bpy.data.meshes.new(name); [me.materials.append(m) for m in mats]; return link(bpy.data.objects.new(name, me), parent)

# hand in its own axes: x = fingers, y = thumb side, z = palm side. mirrored by the basis for the other hand, so thumbs are always right
def hand_mesh(name, m, curl, point=False, spread=.12):
    bm = bmesh.new(); add_ball(bm, (3.6, 0, 0), (4.6, 3.9, 2.0), 24, 14)
    for k in range(4):
        y0 = 2.7 - k * 1.75; a = (1.5 - k) * spread; L = (6.2, 6.9, 6.3, 5.0)[k]; c = curl if not (point and k == 0) else .03
        if point and k: c = 1.25
        p = Vector((6.6, y0, .1)); pts = [p.copy()]; ang = c * .5
        for j in range(3):
            d = Vector((math.cos(ang) * math.cos(a), math.sin(a), math.sin(ang))); p = p + d * L / 3; pts.append(p.copy()); ang += c
        tube_mesh(bm, pts, [1.45, 1.42, 1.34, 1.2], 12)
    tube_mesh(bm, [(1.6, 2.4, .5), (3.7, 5.0, 1.1), (6.0, 6.2, 1.5), (7.8, 6.3, 1.8)], [1.7, 1.65, 1.5, 1.3], 12)
    return finish(bm, name, m)

def ik(S, H, l1, l2, pole):
    d = H - S; L = d.length
    if L > (l1 + l2) * .995: H = S + d * ((l1 + l2) * .995 / L); d = H - S; L = d.length
    x = d / L; a = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - a * a)); p = (pole - x * pole.dot(x)).normalized(); return S + x * a + p * h, H
def bend(A, E, H, n=6):
    """shoulder-elbow-wrist centreline with a soft elbow"""
    a, b = E.lerp(A, .28), E.lerp(H, .28); pts = [A.lerp(a, k / n) for k in range(n)]
    pts += [a * (1 - u) ** 2 + E * 2 * u * (1 - u) + b * u * u for u in [k / 6 for k in range(7)]]; return pts + [b.lerp(H, k / n) for k in range(1, n + 1)]

def mouth_patch(bm, surf, cx, cz, w, up, dn, cor, mi, off, n=18):
    """a filled lens between an upper and a lower lip line, laid on the face surface"""
    top, bot = [], []
    for i in range(n + 1):
        u = i / n * 2 - 1; k = 1 - abs(u) ** 2.2; c = cor * u * u
        top.append(bm.verts.new(surf(cx + u * w, cz + c + up * k, off))); bot.append(bm.verts.new(surf(cx + u * w, cz + c - dn * k - .01, off)))
    for i in range(n): bm.faces.new((top[i], top[i + 1], bot[i + 1], bot[i])).material_index = mi

class Guy:
    def __init__(s, scale=.01):
        s.root = empty('GUY'); s.root.scale = (scale,) * 3; s.scale = scale
        skin = mat('skin', '#f6c09a', .5, sss=.2); skin2 = mat('skin2', '#eba783', .5, sss=.2); hair = mat('hair', '#3a241b', .55, bump=('knit', .9, .6)); swe = mat('sweater', '#ffb61e', .85, bump=('knit', .55, 1.)); rib = mat('rib', '#e08f0e', .9, bump=('knit', 1.1, 1.))
        pants = mat('pants', '#46587a', .85, bump=('noise', 3, .4)); shoe = mat('shoe', '#f1ede4', .45); sole = mat('sole', '#d9603a', .5); white = mat('eyew', '#fbfaf6', .12, coat=1); iris = mat('iris', '#5a3218', .15, coat=1); pup = mat('pup', '#0b0708', .08, coat=1)
        frame = mat('frame', '#1c1a22', .18, coat=1); s.mdark = mat('mdark', '#4a1420', .6); s.tongue = mat('tongue', '#e0657a', .4); s.teeth = mat('teeth', '#ffffff', .25); lipm = mat('lip', '#8a3d34', .6); hl = emat('hl', '#ffffff', 2.2)
        s.body = empty('g_body', s.root); s.head = empty('g_head', s.body); s.head.location = (0, 0, 112)
        # shoes and trousers
        bm = bmesh.new()
        for sx in (-1, 1):
            add_ball(bm, (sx * 9.5, -3.2, 5.2), (6.6, 11.5, 5.6), 28, 16, mi=0); add_ball(bm, (sx * 9.5, -3.2, 2.2), (7.2, 12.3, 2.3), 28, 10, mi=1)
        finish(bm, 'shoes', [shoe, sole], s.root)
        s.legs = blank('legs', [pants], s.root)
        # sweater, collar, hem
        bm = bmesh.new(); lathe(bm, [(15.5, 53), (18, 54), (19.2, 58), (19.6, 66), (19.2, 78), (18.4, 90), (16.8, 98), (13.5, 103.5), (9, 107), (6.5, 108)], 48, .78, 0); add_torus(bm, (0, 0, 107.2), 7.4, 2.1, (0, 0, 1), n=36, mi=1)
        for z in (54.6, 57.4): add_torus(bm, (0, 0, z), 18.2, 1.9, (0, 0, 1), n=48, mi=1)
        for v in bm.verts:
            if v.co.z < 60 and abs(math.hypot(v.co.x, v.co.y) - 18.2) < 2.3 and v.co.z > 52.4: v.co.y *= .82
        finish(bm, 'sweater', [swe, rib], s.body)
        bm = bmesh.new(); add_cyl(bm, (0, 0, 104), (0, .3, 116), 6, 5.6, 24); finish(bm, 'neck', skin2, s.body)
        # head (pivot at the neck; centre 23 above)
        s.HC = Vector((0, 0, 23)); s.HR = Vector((21.5, 20, 23)); bm = bmesh.new(); vs = add_ball(bm, s.HC, tuple(s.HR), 56, 36)
        for v in vs:
            k = (v.co.z - s.HC.z) / s.HR.z
            if k < 0: v.co.x *= 1 - .13 * k * k; v.co.y = v.co.y * (1 - .06 * k * k) - .8 * k * k
        for sx in (-1, 1): add_ball(bm, (sx * 21.2, 1.5, 21), (3.2, 4.6, 6), 20, 14, mi=0); add_ball(bm, (sx * 23.2, -.4, 21), (1.6, 2.4, 3.6), 16, 10, mi=1)
        add_ball(bm, (0, -21.2, 18.5), (3.5, 3.6, 3.1), 22, 14, mi=1); finish(bm, 'head', [skin, skin2], s.head)
        # curls
        bm = bmesh.new(); n = 210; ga = math.pi * (3 - math.sqrt(5))
        for i in range(n):
            z = 1 - 2 * (i + .5) / n; r = math.sqrt(1 - z * z); a = i * ga; d = Vector((r * math.cos(a), r * math.sin(a), z)); front = max(0, -d.y)
            if d.z < -.42 + 1.12 * front ** 1.3 * (1 if abs(d.x) < .8 else .8) or (abs(d.x) > .8 and d.z < .12 and d.y < .25): continue
            p = s.HC + Vector((d.x * s.HR.x, d.y * s.HR.y, d.z * s.HR.z)) * (1.05 + .07 * h1(i) + .07 * max(0, d.z)); R = 4.7 + 1.7 * h1(i * 3)
            add_ball(bm, p, R, 16, 11)
            ax = (d + Vector((h1(i) - .5, h1(i + 9) - .5, h1(i + 5) - .5)) * .9).normalized(); add_torus(bm, p + d * R * .55, R * .62, R * .36, ax, n=16, m=8)
        finish(bm, 'hair', hair, s.head)
        # eyes, lids, brows, glasses
        s.eyes = []
        for sx in (-1, 1):
            e = empty('eye', s.head); e.location = (sx * 8.0, -14.4, 25.2); bm = bmesh.new(); add_ball(bm, (0, 0, 0), (6.0, 5.6, 6.9), 32, 20); finish(bm, 'ew', white, e)
            g = empty('gaze', e); bm = bmesh.new(); add_ball(bm, (0, -4.05, 0), (3.5, 1.95, 3.9), 28, 16, mi=0); add_ball(bm, (0, -4.95, 0), (2.05, 1.3, 2.35), 24, 14, mi=1); finish(bm, 'ir', [iris, pup], g)
            bm = bmesh.new(); add_ball(bm, (-1.2, -6.1, 1.5), .75, 12, 8); h = finish(bm, 'hl', hl, e); h.visible_shadow = False
            lids = []; hold = empty('lids', e); hold.scale = (6.5, 6.75, 7.4); h['lit'] = 1; e['hl'] = h.name
            for up in (1, -1):
                bm = bmesh.new(); add_ball(bm, (0, 0, 0), 1, 32, 20); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, -up), clear_outer=True); lids.append(finish(bm, 'lid', skin2 if up > 0 else skin, hold))
            bm = bmesh.new(); tube_mesh(bm, [((k - 4) / 4 * 5.2, -1.2 - (1 - ((k - 4) / 4) ** 2) * 1.6, (1 - ((k - 4) / 4) ** 2) * 1.6) for k in range(9)], [.75, 1.1, 1.35, 1.45, 1.45, 1.4, 1.3, 1.05, .7], 10); b = finish(bm, 'brow', hair, s.head); s.eyes.append((sx, e, g, lids, b))
        bm = bmesh.new()
        for sx in (-1, 1): add_torus(bm, (sx * 8.7, -21.6, 24.6), 8.0, .85, (0, 1, 0), 1.03, 1., 48, 12); tube_mesh(bm, [(sx * 16.8, -21, 25.6), (sx * 20.8, -15, 25.4), (sx * 22.2, -2, 24.6)], [.75, .75, .7], 10)
        tube_mesh(bm, [(-1.3, -21.9, 26), (0, -22.6, 26.7), (1.3, -21.9, 26)], [.8] * 3, 10); finish(bm, 'glasses', frame, s.head)
        s.mouth = blank('g_mouth', [s.mdark, s.teeth, s.tongue, lipm], s.head)
        s.arms = blank('g_arms', [swe, rib], s.body)
        s.hands = {k: {q: hand_mesh('gh_%s%d' % (k, q), skin, *a) for q in (-1, 1)} for k, a in dict(rest=(.42,), open=(.12, False, .2), point=(.4, True), fist=(1.15, False, .03)).items()}
        for d in s.hands.values():
            for o in d.values(): o.parent = s.body
    def surf(s, x, z, off):
        """point on the front of the face"""
        k = (z - s.HC.z) / s.HR.z; rx = s.HR.x * (1 - .13 * k * k if k < 0 else 1); ry = s.HR.y * (1 - .06 * k * k if k < 0 else 1); q = max(0., 1 - k * k - (x / rx) ** 2); return Vector((x, -ry * math.sqrt(q) - (.8 * k * k if k < 0 else 0) - off, z))
    def pose(s, p, t):
        """p: pos, yaw, bob, lean, head (yaw, pitch, roll), look (x, z), lid, brow, bang, smile, open, wide, R/L = (hand xyz, fingers dir, palm dir, shape)"""
        s.root.location = p['pos']; s.root.rotation_euler = (0, 0, p['yaw']); b = p['bob']
        s.body.location = (p['shift'] * 3, 0, b); s.body.rotation_euler = (p['lean'], p['tilt'], p['twist']); s.head.rotation_euler = Euler((p['head'][1], p['head'][2], p['head'][0]), 'XYZ')
        bm = bmesh.new()
        for sx in (-1, 1):
            hip = Vector((sx * 8.6 + p['shift'] * 3, 0, 55 + b)); an = Vector((sx * 9.4, 0, 9)); kn = hip.lerp(an, .5) + Vector((sx * .6, -1.2 + b * .4, 0)); tube_mesh(bm, bend(hip, kn, an), [7.6, 8.3, 8.6, 8.7, 8.7] + [8.5] * 4 + [8.0] * 6 + [7.6, 7.7, 8.0, 8.2], 20)
        set_mesh(s.legs, bm)
        bm = bmesh.new()
        for d in s.hands.values():
            for o in d.values(): o.hide_render = True
        for key, sx in (('R', -1), ('L', 1)):          # the character's right hand is at -x (it faces -y)
            H, F, N, shape = p[key]; H = Vector(H); S = Vector((sx * 16.2, 0, 96.5)); E, H = ik(S, H, 24, 23, Vector((sx * .55, .5, -.75))); path = bend(S, E, H)
            r = [lerp(6.6, 4.7, i / (len(path) - 1)) for i in range(len(path))]; r[0] = 6.4; tube_mesh(bm, path, r, 18, mi=0); d = (path[-1] - path[-3]).normalized(); tube_mesh(bm, [H - d * 1.6, H + d * 1.3], [5.2, 5.1], 18, mi=1)
            F = Vector(F).normalized(); F = (F * .75 + d * .45).normalized(); N = Vector(N); N = (N - F * N.dot(F)).normalized(); T = F.cross(N) * (1 if key == 'R' else -1); M = Matrix((F, T, N)).transposed().to_4x4(); M.translation = H + d * 1.0
            o = s.hands[shape][sx]; o.matrix_local = M; o.hide_render = False
        set_mesh(s.arms, bm)
        for sx, e, g, lids, b in s.eyes:
            lx, lz = p['look']; g.rotation_euler = (lz * -.42, 0, lx * .48); L = p['lid']; bpy.data.objects[e['hl']].hide_render = L > .62; g.location.y = .5 * seg(L, .6, .9)
            lids[0].rotation_euler = (lerp(-1.02, .12, L), 0, 0); lids[1].rotation_euler = (lerp(1.12, .12, clamp(L * 1.02 if L > .8 else L * .25 + p['smile'] * .16)), 0, 0)
            bz = 35.4 + p['brow'] * 2.6; b.location = s.surf(sx * 8.6, bz, -.3); b.location.x = sx * 8.6; b.rotation_euler = (.1, sx * (.1 + p['bang'] * .3), sx * .32)
        # mouth
        o, w, sm = p['open'], p['wide'], p['smile']; bm = bmesh.new(); W = 6.4 * (1 + .16 * sm) * w; cz = 9.6 + .3 * sm
        if o < .06: tube_mesh(bm, [s.surf((k - 6) / 6 * W, cz + sm * 2.1 * ((k - 6) / 6) ** 2 - .5 * sm, .05) for k in range(13)], [.4, .55] + [.68] * 9 + [.55, .4], 8, mi=3)
        else:
            up, dn = .9 + o * 1.2, .7 + o * 6.0; mouth_patch(bm, s.surf, 0, cz, W + .55, up + .55, dn + .55, sm * 1.8, 3, .12); mouth_patch(bm, s.surf, 0, cz, W, up, dn, sm * 1.8, 0, .24)
            if o > .16: mouth_patch(bm, s.surf, 0, cz, W * .86, up * .82, -up * .1 - .1 + min(1.2, o * 1.5), sm * 1.6, 1, .36); mouth_patch(bm, s.surf, 0, cz - dn * .72, W * .55, dn * .16 + .4, dn * .2, .2, 2, .36)
        set_mesh(s.mouth, bm)

class Cube:
    def __init__(s, scale=.01):
        s.root = empty('CUBE'); s.root.scale = (scale,) * 3; o1 = mat('orange', '#ff6a0a', .28, coat=.7, sss=.08); o2 = mat('orange2', '#e24f00', .35, coat=.4); white = mat('ceyew', '#fdfcf8', .1, coat=1); iris = mat('ciris', '#2a1712', .1, coat=1); hl = emat('chl', '#ffffff', 2.2); dark = mat('cdark', '#5a130a', .6); tongue = mat('ctongue', '#ff8f7a', .4); teeth = mat('cteeth', '#ffffff', .25)
        s.body = empty('c_body', s.root); bm = bmesh.new(); add_box(bm, (0, 0, 46), (62, 56, 60), 13, segs=8); finish(bm, 'cube', o1, s.body); s.F = -28.0
        bm = bmesh.new()
        for sx in (-1, 1): add_ball(bm, (sx * 14, -5, 4.2), (8.5, 11, 4.6), 24, 14);
        finish(bm, 'cfeet', o2, s.root); s.legs = blank('clegs', [o2], s.root); s.arms = blank('carms', [o2], s.body); s.eyes = []
        for sx in (-1, 1):
            e = empty('ceye', s.body); e.location = (sx * 12.6, s.F + 1.2, 55); bm = bmesh.new(); add_ball(bm, (0, 0, 0), (9.6, 5.2, 11.2), 36, 22); finish(bm, 'cew', white, e)
            g = bpy.data.objects.new('ciris', None); link(g, e); bm = bmesh.new(); add_ball(bm, (0, 0, 0), (5.4, 1.5, 6.4), 28, 16); finish(bm, 'cir', iris, g); bm = bmesh.new(); add_ball(bm, (-1.8, -1.3, 2.5), 1.35, 12, 8); add_ball(bm, (1.9, -1.2, -2.2), .65, 10, 7); h = finish(bm, 'chl', hl, g); h.visible_shadow = False
            lids = []; hold = empty('clids', e); hold.scale = (10.3, 7.3, 11.9); e['hl'] = h.name
            for up in (1, -1):
                bm = bmesh.new(); add_ball(bm, (0, 0, 0), 1, 36, 22); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, -up), clear_outer=True); lids.append(finish(bm, 'clid', o2 if up > 0 else o1, hold))
            bm = bmesh.new(); tube_mesh(bm, [((k - 4) / 4 * 6.5, 0, (1 - ((k - 4) / 4) ** 2) * 1.6) for k in range(9)], [.8, 1.2, 1.5, 1.6, 1.6, 1.6, 1.5, 1.2, .8], 10); b = finish(bm, 'cbrow', o2, s.body); s.eyes.append((sx, e, g, lids, b))
        s.mouth = blank('c_mouth', [dark, teeth, tongue], s.body); s.hands = {k: {q: hand_mesh('ch_%s%d' % (k, q), o2, *a) for q in (-1, 1)} for k, a in dict(rest=(.42,), open=(.12, False, .2), point=(.4, True), fist=(1.15, False, .03)).items()}
        for d in s.hands.values():
            for o in d.values(): o.parent = s.body
    def pose(s, p, t):
        s.root.location = p['pos']; s.root.rotation_euler = (0, 0, p['yaw']); sq = p['sq']; s.body.location = (0, 0, p['bob']); s.body.scale = (1 - sq * .5, 1 - sq * .5, 1 + sq); s.body.rotation_euler = (p['lean'], p['tilt'], p['twist'])
        bm = bmesh.new()
        for sx in (-1, 1): tube_mesh(bm, [(sx * 13, 0, 22 + p['bob']), (sx * 13.6, -.8, 13 + p['bob'] * .5), (sx * 14, 0, 5)], [5.2, 4.9, 4.7], 16)
        set_mesh(s.legs, bm); bm = bmesh.new()
        for d in s.hands.values():
            for o in d.values(): o.hide_render = True
        for key, sx in (('R', -1), ('L', 1)):
            H, F, N, shape = p[key]; H = Vector(H); S = Vector((sx * 30, -2, 40)); E, H = ik(S, H, 15, 14, Vector((sx * .7, .4, -.7))); path = bend(S, E, H); tube_mesh(bm, path, [lerp(4.4, 3.5, i / (len(path) - 1)) for i in range(len(path))], 16); d = (path[-1] - path[-3]).normalized()
            F = (Vector(F).normalized() * .75 + d * .45).normalized(); N = Vector(N); N = (N - F * N.dot(F)).normalized(); T = F.cross(N) * (1 if key == 'R' else -1); M = Matrix((F, T, N)).transposed().to_4x4() @ Matrix.Scale(.92, 4); M.translation = H - d * .5; o = s.hands[shape][sx]; o.matrix_local = M; o.hide_render = False
        set_mesh(s.arms, bm)
        for sx, e, g, lids, b in s.eyes:
            lx, lz = p['look']; x, z = lx * 3.4, lz * 3.8; q = max(.05, 1 - (x / 9.6) ** 2 - (z / 11.2) ** 2); g.location = (x, -5.2 * math.sqrt(q) - .15, z); L = p['lid']; g.location.y += .6 * seg(L, .6, .9); g.rotation_euler = (-z * .05, 0, x * .06); bpy.data.objects[e['hl']].hide_render = L > .62
            lids[0].rotation_euler = (lerp(-1.05, .12, L), 0, 0); lids[1].rotation_euler = (lerp(1.15, .12, clamp(L if L > .8 else L * .2 + p['smile'] * .18)), 0, 0); b.location = (sx * 12.8, s.F - .4, 70.2 + p['brow'] * 2.4); b.rotation_euler = (0, sx * (.05 + p['bang'] * .3), 0)
        o, w, sm = p['open'], p['wide'], p['smile']; surf = lambda x, z, off: Vector((x, s.F - off, z)); W = 7.6 * (1 + .14 * sm) * w; cz = 34.5; bm = bmesh.new()
        if o < .06: tube_mesh(bm, [surf((k - 6) / 6 * W, cz + sm * 2.4 * ((k - 6) / 6) ** 2 - .6 * sm, .1) for k in range(13)], [.45, .65] + [.8] * 9 + [.65, .45], 8, mi=0)
        else:
            up, dn = .9 + o * 1.3, .8 + o * 7.2; mouth_patch(bm, surf, 0, cz, W, up, dn, sm * 2, 0, .25)
            if o > .16: mouth_patch(bm, surf, 0, cz, W * .85, up * .8, min(1.3, o * 1.7), sm * 1.8, 1, .4); mouth_patch(bm, surf, 0, cz - dn * .7, W * .55, dn * .18 + .4, dn * .2, .2, 2, .4)
        set_mesh(s.mouth, bm)

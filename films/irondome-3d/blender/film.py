# Iron Dome film, tabletop-model 3D (Blender Cycles). Picture only; ../film.js adds subtitles, labels, glow; ../mix.py the sound.
# python -I film.py <out_dir> F0 F1 [step] [WxH] [spp]      env STILL=t1,t2,...  renders stills at those seconds
import sys, os, json, math, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy
from mathutils import Vector, Matrix, Euler
from world import *
from actors import *
A = sys.argv[1:]; OUT = A[0]; F0, F1 = int(A[1]), int(A[2]); STEP = int(A[3]) if len(A) > 3 else 1
RES = tuple(int(v) for v in (A[4] if len(A) > 4 else '720x1280').split('x')); SPP = int(A[5]) if len(A) > 5 else 12
D = os.path.join(HERE, '..'); J = lambda f: json.load(open(os.path.join(D, f)))
TL, DU, LIPS, LINES = J('timeline.json'), J('voice/dur.json'), J('voice/lips.json'), J('lines.json')
AT = TL['vo']; END = {k: AT[k] + DU[k] for k in AT}; WHO = {l['id']: l['who'] for l in LINES}; DUR = TL['dur']
def lip(who, t, key='o'):
    v = 0.
    for k in AT:
        if WHO[k] == who and AT[k] <= t < END[k]: a = LIPS[k][key]; x = (t - AT[k]) * 24; i = int(x); g = lambda j: a[max(0, min(len(a) - 1, j))]; v = lerp(g(i), g(i + 1), x - i) * .6 + (g(i - 1) + g(i + 2)) * .2
    return v
def talk(who, t): return max([0.] + [min(seg(t, AT[k] - .1, AT[k] + .2), 1 - seg(t, END[k] - .15, END[k] + .25)) for k in AT if WHO[k] == who])

# ───────── story beats ─────────
T1, I1 = AT['c2'] - 1.157, AT['c4'] + 1.276; Z = T1 - 10.7                                    # rocket 1: launch, lands in the field
T2 = AT['g3'] - 2.52; T3 = AT['c5'] + 1.05; X = AT['c6'] + 3.75    # rocket 2: launch; interceptor launch; detonation beside it
SH0 = AT['c7'] + 2.85; SH1 = AT['c8'] - .55              # inside the shelter
PRED1 = AT['c3'] + 1.0; PRED2 = T2 + .7
def arc(a, b, h, u): p = a.lerp(b, u); p.z += 4 * h * u * (1 - u); return p
G = lambda v, dz=0.: Vector((v.x, v.y, ground_z(v.x, v.y) + dz))

# ───────── build ─────────
sc = bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
build_sky(); build_land(); build_town(); B = build_battery(); shel, shelL = build_shelter()
S0, FI, TO = G(SITE, .05), G(FIELD, .05), G(TOWN, .3); U2 = .60
arc1 = lambda u: arc(S0, FI, 4.1, u); arc2 = lambda u: arc(S0, TO, 5.3, u); MEET = arc2(U2)
u1 = lambda t: clamp((t - T1) / (I1 - T1)); u2 = lambda t: max(0., (t - T2) / (X - T2)) * U2
grey = mat('rk', '#aeb7bd', .4, .25); red = mat('rkn', '#b3382c', .4, coat=.4); dk = mat('rkf', '#3d444c', .5); wh = mat('tm', '#f0ede2', .35, coat=.5); wn = mat('tmn', '#39424c', .3, coat=.6); wf = mat('tmf', '#d98f35', .45)
R1 = make_missile('rk1', .62, .046, grey, red, dk); R2 = make_missile('rk2', .62, .046, grey, red, dk); TM = make_missile('tamir', .66, .036, wh, wn, wf, True)
puffs = Puffs(420); cy = Dots('cy', 46, '#0a9cff', 2.2); am = Dots('am', 54, '#ff9d10', 1.8); rd = Dots('rd', 54, '#ff1408', 1.7); sp = Dots('sp', 70, '#ff8a1e', 7); frag = []
bm = bmesh.new(); add_box(bm, (0, 0, 0), (1, .6, .35), .08); fr = finish(bm, 'frag', dk); frag = [link(bpy.data.objects.new('f%d' % i, fr.data)) for i in range(26)]; fr.hide_render = True
rG = [ring('rG%d' % i, 1, .028, '#28e070', 2.6) for i in range(2)]; rR = [ring('rR%d' % i, 1, .022, '#ff1408', 1.7) for i in range(2)]; waves = [ring('w%d' % i, 1, .018, '#20b8ff', 2.4) for i in range(5)]; prox = ring('prox', 1, .02, '#9df0ff', 7)
coreM = emat('core', '#ff8a2a', 0); nt_ = coreM.node_tree; lw_ = nt_.nodes.new('ShaderNodeLayerWeight'); lw_.inputs['Blend'].default_value = .45; cr_ = nt_.nodes.new('ShaderNodeValToRGB'); cr_.color_ramp.elements[0].color = (1, .8, .42, 1); cr_.color_ramp.elements[0].position = .15; cr_.color_ramp.elements[1].color = (1, .16, .02, 1); cr_.color_ramp.elements[1].position = .8; nt_.links.new(lw_.outputs['Facing'], cr_.inputs[0]); nt_.links.new(cr_.outputs[0], nt_.nodes['Emission'].inputs['Color'])
cme = puffs.me[1].copy(); cme.materials[0] = coreM; core = link(bpy.data.objects.new('core', cme)); core.visible_shadow = False; core2 = link(bpy.data.objects.new('core2', core.data)); boom = point('boom', (0, 0, 0), 0, '#ff9a45', .25); boom2 = point('boom2', (0, 0, 0), 0, '#ff9a45', .25); flash = point('flash', (0, 0, 0), 0, '#ffb36b', .15); siren = point('siren', (0, 0, 0), 0, '#ff5a2a', .1)
key = area('key', (-5, -7, 8), (0, 0, .6), 3.5, 620, '#b9ccff'); warm = area('warm', (7, 3, 4.5), (0, 0, .5), 3, 480, '#ff9e6b'); fill = area('fill', (3.5, -9, 3), (0, -2.5, .9), 2.6, 330, '#ffe6d0'); rim = area('rim', (-3.5, 1.5, 4.2), (0, -2.8, 1), 1.6, 150, '#ff86b0')
guy, cube = Guy(), Cube()

# ───────── acting ─────────
RR = ((-21, -5, 55), (0, -.12, -1), (1, .1, 0), 'rest'); RL = ((21, -5, 55), (0, -.12, -1), (-1, .1, 0), 'rest')
GP = dict(rest=(RR, RL),
  show=(((-25, -23, 80), (-.45, -.8, .25), (.1, .1, 1), 'open'), RL),
  both=(((-26, -23, 78), (-.5, -.8, .2), (.1, .1, 1), 'open'), ((26, -23, 78), (.5, -.8, .2), (-.1, .1, 1), 'open')),
  back=(RR, ((40, 6, 104), (.75, .45, .45), (-.3, -.6, .6), 'point')),
  up=(((-36, 2, 118), (-.35, .2, .9), (.7, -.6, .1), 'point'), RL),
  head=(((-25, -6, 126), (.35, -.1, .9), (.95, .1, .1), 'open'), ((25, -6, 126), (-.35, -.1, .9), (-.95, .1, .1), 'open')),
  heart=(((-4, -21.5, 84), (.95, .05, .25), (0, 1, 0), 'open'), RL),
  hips=(((-23, -7, 62), (.75, -.55, -.35), (.4, .5, .7), 'fist'), ((23, -7, 62), (-.75, -.55, -.35), (-.4, .5, .7), 'fist')))
CR_ = ((-37, -7, 17), (0, -.15, -1), (1, .1, 0), 'rest'); CL_ = ((37, -7, 17), (0, -.15, -1), (-1, .1, 0), 'rest')
CP = dict(rest=(CR_, CL_), show=(((-47, -20, 40), (-.6, -.7, .3), (.1, .1, 1), 'open'), CL_), both=(((-46, -21, 38), (-.6, -.7, .2), (.1, .1, 1), 'open'), ((46, -21, 38), (.6, -.7, .2), (-.1, .1, 1), 'open')),
  one=(((-46, -14, 60), (-.1, -.1, 1), (.1, -1, 0), 'point'), CL_), back=(((-53, 1, 60), (-.6, .4, .6), (.3, -.7, .5), 'point'), CL_), hips=(((-37, -9, 28), (.7, -.6, -.3), (.4, .5, .7), 'fist'), ((37, -9, 28), (-.7, -.6, -.3), (-.4, .5, .7), 'fist')),
  stop=(((-43, -25, 52), (0, -.1, 1), (0, -1, 0), 'open'), CL_))
BASE = dict(yaw=0., head=(0., 0., 0.), look=(0., 0.), brow=0., bang=0., smile=.35, tilt=0., lean=0., lidb=.1)
def K(t, hands, **k): return (t, hands, {**BASE, **k})
W = math.radians
# yaw > 0 turns the figure to its left (screen right). head = (yaw, pitch[+ = down], roll)
GK = [K(-1, 'hips', yaw=.12, smile=.8, brow=.4, head=(.05, -.05, .04)), K(.35, 'show', yaw=.15, smile=.8, brow=.6, head=(0, -.05, -.05)), K(2.75, 'both', yaw=.1, smile=.9, brow=.9, head=(.1, -.06, .06)),
  K(AT['c1'] - .1, 'hips', yaw=.35, head=(.35, .16, .05), look=(.5, -.4), smile=.3), K(AT['c1'] + 1.5, 'rest', yaw=.4, head=(.35, .16, .1), look=(.5, -.4), smile=-.1, brow=.7), K(9.2 + Z, 'rest', yaw=2.7, head=(.15, -.2, 0), brow=.6),
  K(AT['g2'] - .35, 'back', yaw=.25, head=(.3, 0, .08), look=(.3, .05), smile=.05, brow=.8), K(END['g2'] + .1, 'rest', yaw=2.5, head=(0, -.1, 0)),
  K(AT['g3'] - .3, 'head', yaw=.1, head=(.12, -.08, .05), look=(.2, .35), smile=-.6, brow=1.3, bang=-.6, lean=-.05, lidb=-.08), K(AT['c5'] + .2, 'rest', yaw=2.7, head=(0, -.25, 0)),
  K(AT['g4'] - .35, 'up', yaw=.3, head=(.28, -.12, .06), look=(.5, -.1), smile=.05, brow=.9), K(AT['c6'] - .1, 'rest', yaw=2.7, head=(0, -.4, 0)),
  K(AT['g5'] - 1.2, 'heart', yaw=.1, head=(0, -.06, .06), smile=.8, brow=.4, lidb=.2), K(AT['g5'] + .1, 'heart', yaw=.15, head=(.1, .03, -.06), smile=1., brow=.5, lidb=.35), K(AT['c7'] - .02, 'heart', yaw=.35, head=(.35, .16, 0), look=(.5, -.4), smile=-.2, brow=1., lidb=-.05), K(AT['c7'] + .9, 'rest', yaw=.4, head=(.35, .16, .08), look=(.5, -.4), smile=-.3, brow=.6),
  K(SH0, 'rest', yaw=.15, head=(.1, -.12, 0), look=(.2, .5), smile=-.2, brow=.8), K(SH0 + 1.6, 'rest', yaw=.25, head=(.3, .14, .05), look=(.5, -.3), smile=.3, brow=.4),
  K(SH1, 'rest', yaw=.2, head=(.25, .1, .04), look=(.4, -.3), smile=.5, brow=.3), K(AT['c8'] + 3.6, 'hips', yaw=.1, head=(.05, -.05, .06), smile=.9, brow=.6), K(END['c8'] + .9, 'rest', yaw=2.8, head=(0, -.25, 0), smile=.6)]
CK = [K(-1, 'rest', yaw=-.15, head=(0, 0, 0), look=(-.5, .5), smile=0, lidb=.45), K(2.6, 'hips', yaw=-.25, look=(-.7, .6), smile=-.1, lidb=.5, brow=-.4), K(AT['c1'] - .15, 'one', yaw=-.1, look=(-.15, .15), smile=.3, brow=.6), K(AT['c1'] + 1.0, 'both', yaw=-.15, look=(-.35, .3), smile=.4, brow=.4), K(AT['c1'] + 2.9, 'back', yaw=-.1, look=(0, .1), smile=.7, brow=.8),
  K(9.35, 'rest', yaw=-2.7), K(AT['g2'] - .3, 'rest', yaw=-.3, look=(-.6, .6), smile=.4, lidb=.15), K(END['g2'] + .1, 'rest', yaw=-2.6), K(AT['g3'] - .3, 'rest', yaw=-.2, look=(-.3, .7), smile=-.2, brow=1, lidb=0), K(AT['c5'] + .2, 'rest', yaw=-2.7),
  K(AT['g4'] - .35, 'rest', yaw=-.3, look=(-.6, .6), smile=.4), K(AT['c6'] - .1, 'rest', yaw=-2.7), K(AT['g5'] - 1.2, 'rest', yaw=-.2, look=(-.5, .6), smile=.1, lidb=.35), K(AT['c7'] - .2, 'stop', yaw=-.15, look=(-.4, .5), smile=0, brow=.2, bang=.5, lidb=.12), K(AT['c7'] + 1.0, 'both', yaw=-.1, look=(-.1, .2), smile=.1, brow=.5),
  K(SH0, 'show', yaw=-.05, look=(-.1, .1), smile=.3, brow=.4), K(SH0 + 1.7, 'rest', yaw=-.15, look=(-.4, .5), smile=.6), K(SH1, 'one', yaw=-.05, look=(0, .1), smile=.5, brow=.5), K(AT['c8'] + 1.5, 'both', yaw=0, look=(0, .1), smile=.6, brow=.5), K(AT['c8'] + 3.5, 'back', yaw=.05, look=(0, .1), smile=.9, brow=.8), K(END['c8'] + 1.0, 'rest', yaw=-2.8, smile=.6)]
CUTS = []
def acting(keys, poses, t, who):
    i = max(k for k in range(len(keys)) if keys[k][0] <= t); a = keys[max(0, i - 1)]; b = keys[i]; hard = any(a[0] < c <= b[0] + .4 and c <= t + .001 and abs(c - b[0]) < .5 for c in CUTS)
    dt = .62 if abs(a[2]['yaw'] - b[2]['yaw']) > 1 else .42; x = seg(t, b[0], b[0] + dt); u = 1. if hard else eio(x); ub = 1. if hard else (1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2)     # hands arrive with a slight overshoot
    mixv = lambda p, q, k: tuple(lerp(m, n, k) for m, n in zip(p, q)) if isinstance(p, tuple) else lerp(p, q, k)
    p = {k: mixv(a[2][k], b[2][k], u) for k in BASE}; tk = talk(who, t); ph = 0 if who == 'GUY' else 2.1; sc_ = 1 if who == 'GUY' else .6
    out = []
    for n in (0, 1):
        h0, h1_ = poses[a[1]][n], poses[b[1]][n]; H = Vector(h0[0]).lerp(Vector(h1_[0]), ub); s = -1 if n == 0 else 1; act = tk * (0 if h1_[3] in ('rest', 'fist') else 1)
        H += Vector((math.sin(t * 5.1 + ph + n) * 1.6, math.sin(t * 4.3 + ph) * 1.5, math.sin(t * 6.4 + ph + n * .8) * 3.2)) * act * sc_ + Vector((0, 0, math.sin(t * 1.9 + ph) * .5)) + Vector((0, 0, -4 * math.sin(math.pi * u) * sc_ * 0))
        out.append((H, Vector(h0[1]).lerp(Vector(h1_[1]), u), Vector(h0[2]).lerp(Vector(h1_[2]), u), h1_[3] if u > .4 else h0[3]))
    o = lip(who, t); br = lip(who, t, 'b'); turn = math.sin(math.pi * u) if abs(a[2]['yaw'] - b[2]['yaw']) > 1 and not hard else 0
    bl = 0.
    for k in range(int(t / 2.9) - 1, int(t / 2.9) + 2):
        tb = k * 2.9 + h1(k + ph * 7) * 1.6; bl = max(bl, 1 - abs(t - tb - .07) / .085 if abs(t - tb - .07) < .085 else 0)
    if not hard and i > 0 and abs(a[2]['head'][0] - b[2]['head'][0]) + abs(a[2]['yaw'] - b[2]['yaw']) > .3: bl = max(bl, 1 - abs(t - b[0] - .13) / .09)
    lt = os.environ.get('LID'); bl = float(lt) if lt else bl
    p.update(R=out[0], L=out[1], open=clamp(o * .95), wide=lerp(.8, 1.08, br) if o > .06 else 1., lid=clamp(max(bl, p['lidb'] + .06 * tk * math.sin(t * 2))), turn=turn, tk=tk)
    return p
GPOS, CPOS = Vector((-.45, -2.75, 0)), Vector((.52, -2.88, 0))
def pose_actors(t, sh):
    off = Vector((0, 0, 0)); p = acting(GK, GP, t, 'GUY'); hy, hp, hr = p['head']; tk = p['tk']
    p['head'] = (hy + .05 * math.sin(t * 2.3) * tk + .02 * math.sin(t * .9), hp + .045 * math.sin(t * 6.1) * tk + .015 * math.sin(t * 1.3), hr + .035 * math.sin(t * 3.1) * tk)
    nod = talk('CUBE', t) * max(0, math.sin(t * 5.6)) * (1 if (t * .37) % 1 < .42 else 0); p['head'] = (p['head'][0], p['head'][1] + .09 * nod, p['head'][2]); base = Vector((-.55, -2.45, .04)) if sh else G(GPOS); p.update(pos=base + Vector((0, 0, .07 * p['turn'])), bob=.35 * math.sin(t * 1.9) - .8 * p['open'] * .3 - 1.2 * (1 - abs(p['turn'])) * 0, shift=.35 * math.sin(t * .8), twist=.04 * math.sin(t * 1.7) * tk + p['yaw'] * .0, tilt=p['tilt'] + .012 * math.sin(t * .8)); guy.pose(p, t)
    q = acting(CK, CP, t, 'CUBE'); tk = q['tk']; b = abs(math.sin(t * 4.6)) * tk
    base = Vector((.62, -2.5, .04)) if sh else G(CPOS); q.update(pos=base + Vector((0, 0, .13 * q['turn'])), bob=1.6 * b + .3 * math.sin(t * 2.1), sq=.045 * (b - .5) * tk + .012 * math.sin(t * 2.1) - .08 * max(0, math.sin(2 * math.pi * min(1, q['turn'])) * 0), twist=.05 * math.sin(t * 2.4) * tk, tilt=.035 * math.sin(t * 2.9) * tk); cube.pose(q, t)

# ───────── effects ─────────
def orient(o, p, d): o.location = p; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
def missile(m, p, d, burn, t, on=True):
    o, f, l = m; o.hide_render = not on; f.hide_render = not (on and burn > .02)
    if on: orient(o, p, d); f.scale = (1, 1, 1); k = (.85 + .3 * h1(int(t * 24) * 3.7)) * burn; f.scale = (min(1, .5 + burn), min(1, .5 + burn), max(.05, k)); f.location = (0, 0, -(1 - max(.05, k)) * o['h'])
    l.data.energy = 26 * burn if on else 0
def trail(path, t, t0, t1, dt, r, life, seed, back=.3):
    """cotton puffs left behind along path(time)"""
    n = int((min(t, t1) - t0) / dt)
    for i in range(max(0, n + 1)):
        ts = t0 + i * dt; a = t - ts
        if a < 0 or a > life: continue
        s = r * (.16 + .84 * eo(clamp(a / 1.1))) * (1 - eio(seg(a, life * .5, life))) * (.75 + .5 * h1(i + seed)); p = path(ts) - flight(path, max(ts, t0 + .04)) * back; w = r * .5 * min(1, a * .7); puffs.put(p + Vector(((h1(i * 3 + seed) - .5) * w * 2 + a * .012, (h1(i * 5 + seed) - .5) * w * 2, (h1(i * 7 + seed) - .5) * w * 2)), s)
def blast(P, t, x, k, co, lt, n, seed):
    a = t - x; on = 0 <= a < 7; co.hide_render = not (0 <= a < .36); lt.data.energy = 0
    if not on: return
    r = k * (.14 + .52 * eo(clamp(a / .12))) * (1 - eio(seg(a, .08, .36))); co.location = P; co.scale = (r + 1e-3,) * 3; lt.location = P; lt.data.energy = k * k * (1500 * math.exp(-a / .11) + 260 * math.exp(-a / .8))
    if co is core: set_em(coreM, 2. * math.exp(-a / .08) + .9)
    for i in range(n):
        z = 1 - 2 * (i + .5) / n; q = math.sqrt(1 - z * z); g_ = i * 2.39996; d = Vector((q * math.cos(g_), q * math.sin(g_), z)); R = k * (.12 + .92 * eo(clamp(a / 1.5))) * h1(i + seed) ** .42; s = k * (.30 - .12 * h1(i + seed)) * (.6 + .6 * h1(i * 3 + seed)) * eo(clamp((a - .06) / .42)) * (1 - eio(seg(a, 1.6 + h1(i) * 1.5, 4.6 + h1(i) * 2)))
        puffs.put(P + d * R + Vector((0, 0, .03 * a)), s, i % 4 == 0)
    for i in range(34 if co is core else 14):
        d = Vector((h1(i * 3 + seed) - .5, h1(i * 5 + seed) - .5, h1(i * 7 + seed) - .42)).normalized(); v = k * (1.3 + 1.7 * h1(i * 11 + seed)); p = P + d * v * (1 - math.exp(-a * 1.2)) - Vector((0, 0, .16 * a * a)); sp.put(p, k * .015 * (1 - seg(a, .9 + h1(i) * 1.2, 2.2 + h1(i) * 1.6)))
MD = (B.launcher, B.tilt)
bpy.context.view_layer.update(); MW = B.tilt.matrix_world.copy(); MOUTH = MW @ B.mouth; TDIR = (MW.to_3x3() @ Vector((0, 0, 1))).normalized(); ENDP = MEET + Vector((.17, -.12, -.36))
def tam(ts):
    w = clamp((ts - T3) / (X - T3)); w = w + .10 * w * (1 - w); p0, p1, p2, p3 = MOUTH - TDIR * .25, MOUTH + TDIR * 2.3, ENDP + Vector((1.1, -.7, -1.7)), ENDP; p = bez(p0, p1, p2, p3, w)
    k = math.sin(math.pi * seg(w, .22, .62)) ** 2; return p + Vector((-.2, .06, .03)) * k * math.sin(math.tau * seg(w, .22, .62) * .9)
P0 = Vector((.95, 3.3, 3.3)); X0 = .75
def tam0(ts): return bez(MOUTH, MOUTH + TDIR * 1.4, P0 + Vector((-.2, -.3, -1.6)), P0, clamp((ts + 1.6) / (X0 + 1.6)))
def flight(path, t, e=.03): return (path(t + e) - path(t - e)).normalized()
def effects(t):
    for q in (puffs, cy, am, rd, sp): q.begin()
    # opening: an interception already happening over the town
    if t < T1 - .3: trail(tam0, t, -1.6, X0, .05, .085, 7.5, 3); blast(P0, t, X0, .72, core2 if t < 5 else core2, boom2, 60, 5)
    else: core2.hide_render = True; boom2.data.energy = 0
    if t < 1.6: set_em(coreM, 9 * math.exp(-max(0, t - X0) / .1) + 1.6)
    # rocket 1
    p1 = lambda ts: arc1(u1(ts) ** 1.0 if ts > T1 + .6 else u1(T1 + .6) * seg(ts, T1, T1 + .6) ** 1.6); on = T1 <= t < I1; missile(R1, p1(t) if on else S0, flight(p1, max(T1 + .04, t)), (1 - seg(t, T1 + 3.2, T1 + 3.6)) if on else 0, t, on)
    if t >= T1 and t < I1 + 4: trail(p1, t, T1, T1 + 3.5, .055, .095, 7., 11)
    if t >= T1 and t < T1 + 5:
        for i in range(16): a = t - T1; g_ = i * 2.4; puffs.put(S0 + Vector((math.cos(g_), math.sin(g_), .15 + .2 * h1(i))) * (.36 * eo(clamp(a / .9)) * (.5 + .5 * h1(i * 3))), .15 * eo(clamp(a / .5)) * (1 - seg(a, 2.5, 5)))
    if I1 <= t < I1 + 5:
        for i in range(30): a = t - I1; g_ = i * 2.4; puffs.put(FI + Vector((math.cos(g_) * .62 * h1(i), math.sin(g_) * .62 * h1(i), (.15 + 1.0 * h1(i * 5)) * (1 if i % 2 else .3))) * eo(clamp(a / .8)), .19 * (.6 + .6 * h1(i * 7)) * eo(clamp(a / .35)) * (1 - eio(seg(a, 1.4, 4.4))), i % 3 == 0)
    # rocket 2 and the interceptor
    p2 = lambda ts: arc2(u2(ts) if ts > T2 + .6 else u2(T2 + .6) * seg(ts, T2, T2 + .6) ** 1.6); on = T2 <= t < X + .05; missile(R2, p2(t) if on else S0, flight(p2, max(T2 + .04, t)), (1 - seg(t, T2 + 4.6, T2 + 5.0)) if on else 0, t, on)
    if T2 <= t < X + 6:
        trail(p2, t, T2, T2 + 4.8, .06, .1, 8, 21)
    on = T3 <= t < X; missile(TM, tam(t) if on else MOUTH, flight(tam, clamp(t, T3 + .05, X - .05)), 1. if on else 0, t, on); flash.data.energy = 0
    if T3 <= t < X + 7:
        a = t - T3; trail(tam, t, T3 + .1, X, .06, .072, 10.5, 31, .42); flash.location = MOUTH; flash.data.energy = 420 * math.exp(-a / .16) + (40 * math.exp(-a / .8))
        if a < 6:
            for i in range(26):
                g_ = i * 2.4; dn = i % 2; d = (Vector((math.cos(g_) * .8, math.sin(g_) * .8, .15 * h1(i))) if dn else TDIR * (.3 + .5 * h1(i)) + Vector((math.cos(g_), math.sin(g_), 0)) * .22); o_ = LAUNCH + Vector((.05, 0, .16)) if dn else MOUTH; puffs.put(o_ + d * eo(clamp(a / 1.1)) * (.8 if dn else .7), .17 * (.6 + .6 * h1(i * 3)) * eo(clamp(a / .4)) * (1 - eio(seg(a, 2.2, 5.6))))
    if t >= T1 - .3: blast(MEET + Vector((.06, -.05, -.12)), t, X, 1.0, core, boom, 120, 41)
    else: core.hide_render = True; boom.data.energy = 0
    a = t - X
    for i, o in enumerate(frag):
        o.hide_render = not (0 <= a < 5)
        if 0 <= a < 5: d = Vector((h1(i * 3) - .3, h1(i * 5) - .6, h1(i * 7) - .4)).normalized(); o.location = MEET + d * (1.6 + 1.4 * h1(i)) * .62 * (1 - math.exp(-a * 1.3)) + Vector((.1 * a, 0, -.13 * a * a)); s = (.05 + .07 * h1(i * 9)) * (1 - seg(a, 3, 5)); o.scale = (s, s, s); o.rotation_euler = (a * 4 * h1(i), a * 5 * h1(i + 3), i)
    bs = clamp([f for s_, f in SHOTS if t >= s_ - 1e-6][-1](t)[2] / 5.6, .85, 1.9)      # beads keep their size on screen
    # radar: waves out, cyan beads where the rocket was measured, amber/red beads where it will go
    tr = None
    if T1 + .9 <= t < I1: tr = p1(t); u = u1(t); tt = T1
    elif T2 + .5 <= t < X: tr = p2(t); u = u2(t); tt = T2
    scan = (seg(t, AT['c2'] - .2, AT['c2'] + .4) if t < 20 else 1) * (1 if tr else 0); set_em(B.glow, .5 + 7 * scan * (.65 + .35 * math.sin(t * 7)))
    RP = B.panel.matrix_world.translation + Vector((0, 0, .1))
    for i, w in enumerate(waves):
        ph = ((t * .55 + i / len(waves)) % 1) if tr else 2; w.hide_render = not tr or not (AT['c2'] - .3 < t < AT['c3'] + .4 or T2 + .5 < t < T2 + 2.6)
        if not w.hide_render: d = tr - RP; orient(w, RP + d * (ph * .96 + .03), d); s = .12 + .42 * math.sin(math.pi * min(1, ph)) ** .7; w.scale = (s, s, s * .7)
    if tr:
        P_ = arc1 if tt == T1 else arc2; k = 0; uu = .075 if tt == T1 else .045
        while uu < u - .012: cy.put(P_(uu), bs * .032 * (1 + 1.3 * math.exp(-(u - uu) * 60))); uu += .026 if tt == T1 else .021
        st = PRED1 if tt == T1 else PRED2; g_ = eio(seg(t, st, st + (1.7 if tt == T1 else .8))); pool = am if tt == T1 else rd; uu = math.ceil(u / .022) * .022 + .044
        while uu < u + (1 - u) * g_ and g_ > 0: pool.put(P_(uu), bs * .03 + .008 * math.sin(t * 9 - uu * 60)); uu += .022
    for rs, on, c, st, R0 in ((rG, PRED1 + 1.6 < t < I1 + 1.2, FI, PRED1 + 1.6, .92), (rR, PRED2 + .7 < t < X + .3, TO, PRED2 + .7, 1.55)):
        for i, r in enumerate(rs):
            r.hide_render = not on
            if on: s = R0 * (eo(seg(t, st, st + .4)) if i == 0 else .35 + .65 * ((t * .8) % 1)); r.location = Vector((c.x, c.y, .24 if rs is rG else .16)); r.scale = (s, s, s)
    # proximity sensing just before the detonation
    on = X - 1.15 < t < X; prox.hide_render = not on
    if on: q = ((t - X + 1.15) * 2.2) % 1; c = tam(t) + flight(tam, t) * .3; orient(prox, c, tr - c if tr else Vector((0, 0, 1))); s = .08 + .3 * q; prox.scale = (s, s, s)
    for q in (puffs, cy, am, rd, sp): q.end()
    B.radar.rotation_euler.z = math.radians(200) + .16 * math.sin(t * .8)
    # the siren
    s = SH0 - .1 < t < SH1; set_em(B.lamp, 0); siren.data.energy = 0
    if s: a = t * 5.2; siren.location = (1.9 * math.cos(a), -4.4 + 1.1 * math.sin(a), 1.7); siren.data.energy = 48

# ───────── camera ─────────
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); link(cam); sc.camera = cam; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.sensor_width = 36; cam.data.dof.use_dof = True; cam.data.dof.aperture_blades = 0; cam.data.clip_start = .05
V = Vector
def mv(t, a, b, p, q, e=eio): u = e(seg(t, a, b)); return tuple(x.lerp(y, u) if isinstance(x, Vector) else lerp(x, y, u) for x, y in zip(p, q))
# each shot: (start, fn) → (position, target, frame width at the target, f-stop, focus point or None)
WIDE = (V((0, -16, 7.6)), V((-.05, 0, 1.75)), 10.8, 1.4)
def follow(t):
    p = tam(t); u = eio(seg(t, T3 + 1.1, AT['g4'])); return (V((1.9, -4.2, 1.5)).lerp(V((2.2, -6.2, 2.5)), u), p + V((.12, 0, -.35)), lerp(2.6, 3.9, u), .8)
def close(t):
    a, b = tam(min(t, X)), arc2(u2(min(t, X))); m = a.lerp(b, .5); s = (a - b).length; w = clamp(s * 1.75 + .55, 1.5, 4.6); pull = eio(seg(t, X + .05, X + 2.2)); return (m + V((.9, -7.5, -1.7)) + V((0, -2.2, -.3)) * pull, m + V((0, 0, .28 - .5 * pull)), lerp(w, 4.4, pull), 1.0)
SHOTS = [(0, lambda t: mv(t, 0, 4.5, (V((.9, -10.4, 1.25)), V((.05, -2.8, 1.42)), 2.95, .55), (V((.55, -9.9, 1.3)), V((.05, -2.8, 1.3)), 2.5, .55))),
  (AT['c1'] - .1, lambda t: mv(t, 9.0 + Z, 10.75 + Z, mv(t, AT['c1'] - .157, 9. + Z, (V((-.9, -9.7, 1.35)), V((.05, -2.8, 1.2)), 2.4, .55), (V((-.75, -9.5, 1.4)), V((.05, -2.8, 1.19)), 2.36, .55)), WIDE)),
  (AT['c2'] + .15, lambda t: mv(t, AT['c2'], AT['c3'], (V((-1.25, -3.9, .62)), V((-2.95, .3, 1.75)), 3.5, 1.1), (V((-1.0, -4.3, .7)), V((-2.75, .4, 2.0)), 4.1, 1.1))),
  (AT['c3'] - .1, lambda t: mv(t, AT['c3'], AT['g2'], WIDE, (V((-1.0, -14.6, 7.4)), V((-.55, .4, 2.0)), 8.9, 1.4))),
  (AT['g2'] - .2, lambda t: mv(t, AT['g2'], AT['c4'], (V((1.0, -9.6, 1.4)), V((.05, -2.8, 1.2)), 2.42, .55), (V((.9, -9.4, 1.4)), V((.05, -2.8, 1.19)), 2.36, .55))),
  (END['g2'] + .12, lambda t: mv(t, AT['c4'], I1 + 1.6, (V((.5, -2.2, 2.35)), V((-.75, 2.9, 1.35)), 4.3, 1.1), (V((.3, -1.9, 2.1)), V((-.75, 2.9, 1.0)), 3.9, 1.1))),
  (I1 + 1.5, lambda t: mv(t, I1 + 1.5, T2, (V((-2.6, -2.8, 3.1)), V((-1.0, .35, .72)), 2.6, .8), (V((-2.2, -2.7, 3.4)), V((-1.05, .35, .78)), 2.15, .8))),
  (T2 - .15, lambda t: mv(t, T2 + .2, AT['g3'], (V((-1.9, -7.6, 3.2)), V((-3.0, 2.4, 1.9)), 5.4, 1.3), (V((.9, -9.9, 4.4)), V((-.2, 1.6, 2.0)), 8.5, 1.3))),
  (AT['g3'] - .1, lambda t: mv(t, AT['g3'], AT['c5'], (V((-.2, -9.7, 1.3)), V((.05, -2.8, 1.2)), 2.42, .55), (V((-.15, -9.0, 1.3)), V((.05, -2.8, 1.18)), 2.32, .55), lambda u: u)),
  (AT['c5'] - .1, lambda t: mv(t, T3 + .35, T3 + 1.5, mv(t, AT['c5'], T3, (V((1.3, -3.6, 1.7)), V((-1.0, .4, .95)), 2.3, .8), (V((1.4, -3.7, 1.6)), V((-1.0, .4, 1.2)), 2.6, .8)), follow(t))),
  (AT['g4'] - .2, lambda t: mv(t, AT['g4'], AT['c6'], (V((-.9, -9.6, 1.05)), V((.05, -2.8, 1.23)), 2.45, .55), (V((-.8, -9.4, 1.05)), V((.05, -2.8, 1.22)), 2.38, .55))),
  (AT['c6'] - .15, close),
  (AT['g5'] - .9, lambda t: mv(t, AT['g5'] - .9, SH0, (V((.7, -9.9, 1.3)), V((.05, -2.8, 1.25)), 2.6, .55), (V((.4, -9.4, 1.35)), V((.05, -2.8, 1.18)), 2.32, .55))),
  (SH0, lambda t: mv(t, SH0, SH1, (V((-.9, -11.5, 1.5)), V((0, -2.5, 1.32)), 3.1, .9), (V((-.4, -11, 1.45)), V((0, -2.5, 1.26)), 2.75, .9))),
  (SH1, lambda t: mv(t, AT['c8'] + 3.4, DUR - .3, (V((-.7, -9.6, 1.35)), V((.05, -2.8, 1.2)), 2.42, .55), (V((2.6, -16.6, 6.4)), V((.1, 0, 2.1)), 10.8, 1.4), lambda u: eio(u)))]
CUTS += [s for s, _ in SHOTS[1:]]
def set_cam(t):
    p, tg, w, N = [f for s, f in SHOTS if t >= s - 1e-6][-1](t) if not os.environ.get('LID') else (V((.1, -8, 1.1)), V((.05, -2.8, 1.05)), 1.7, .9); sway = V((math.sin(t * .7) * .012, 0, math.sin(t * .9 + 1) * .01)) * w * .4; p = p + sway
    k = math.exp(-(t - X) / .28) if t > X else (math.exp(-(t - T3) / .25) * .6 if T3 < t < T3 + 1.5 else 0); tg = tg + V((math.sin(t * 71), 0, math.cos(t * 83))) * .02 * k * w * .5
    d = (tg - p).length; cam.location = p; cam.rotation_euler = (tg - p).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 36 * d / w; dof = cam.data.dof; dof.focus_distance = d
    # the camera is a macro lens over a model: scale the aperture with the shot so the blur looks alike in every framing
    dof.aperture_fstop = N * (cam.data.lens / 110) * .9

# ───────── render ─────────
r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 1; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 30; c.use_light_tree = True; c.denoising_prefilter = os.environ.get('PF', 'ACCURATE'); c.seed = 7
r.resolution_x, r.resolution_y = RES; r.resolution_percentage = 100; r.use_persistent_data = True; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35; r.threads_mode = 'FIXED' if os.environ.get('TH') else 'AUTO'; r.threads = int(os.environ.get('TH', 4))
from bpy_extras.object_utils import world_to_camera_view as w2c
def meta(t):
    s = lambda p: [round(v, 4) for v in (lambda q: (q.x, 1 - q.y, q.z))(w2c(sc, cam, Vector(p)))]; box = {}
    for n, o, (hx, hy, h) in (('GUY', guy, (.36, .3, 1.75)), ('CUBE', cube, (.5, .34, .8))): q = [s(o.root.location + Vector((a * hx, b * hy, z))) for a in (-1, 1) for b in (-1, 1) for z in (0, h)]; box[n] = [min(k[0] for k in q), min(k[1] for k in q), max(k[0] for k in q), max(k[1] for k in q)]
    L = dict(radar=s(RADAR + V((0, 0, 1.05))), cabin=s(CABIN + V((0, 0, 1.0))), launcher=s(MOUTH), field=s(FI), town=s(TO + V((0, 0, .6))), meet=s(MEET), tam=s(tam(t)), r1=s(arc1(u1(t))), r2=s(arc2(min(1, u2(t)))), shelter=s((0, -2.6, 2.3))); return dict(t=t, box=box, L=L)
def frame(t, path, render=True):
    sh = SH0 <= t < SH1; shel.location = (0, -3.35, 0)
    for o in shel.children_recursive: o.hide_render = not sh
    bpy.data.objects['tufts_in'].hide_render = sh; shelL.data.energy = 30 if sh else 0; pose_actors(t, sh); effects(t); set_cam(t); near = cam.data.lens / cam.data.dof.focus_distance
    fill.data.energy = 330 if not sh else 45; rim.data.energy = 150 if not sh else 0; key.data.energy = 620 if not sh else 170
    alone = CUTS[1] <= t < CUTS[2] or CUTS[4] <= t < CUTS[7] or CUTS[8] <= t < CUTS[9] or CUTS[10] <= t < CUTS[11]
    for a_ in (guy, cube): a_.root.location.z -= 30 if alone else 0
    bpy.context.view_layer.update(); m = meta(t)
    if render: r.filepath = path; bpy.ops.render.render(write_still=True)
    return m
os.makedirs(OUT, exist_ok=True)
if os.environ.get('STILL'):
    for q in os.environ['STILL'].split(','): a = time.time(); frame(float(q), f'{OUT}/s_{float(q):06.2f}.jpg'); print('STILL', q, round(time.time() - a, 1), flush=True)
elif os.environ.get('META'):
    json.dump([frame((f - 1) / 24, '', False) for f in range(1, int(round(DUR * 24)) + 1)], open(f'{OUT}/meta.json', 'w'))
else:
    for f in range(F0, F1 + 1, STEP):
        fn = f'{OUT}/f_{f:04d}.jpg'
        if os.path.exists(fn): continue
        frame((f - 1) / 24, fn); print('FRAME', f, flush=True)

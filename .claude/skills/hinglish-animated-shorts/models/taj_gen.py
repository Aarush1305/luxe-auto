#!/usr/bin/env python3
"""Generate a Sculta-Pipe script for a detailed Taj Mahal (engine units, Z-up).
Front of the building faces Sculta -Y (= +Z in the Three.js world after glTF export).
usage: python3 taj_gen.py > taj.sculta ; sculta eval --strict --scene --out taj.glb --render taj.png < taj.sculta
"""
import math
L = []
def emit(s): L.append(s)
def fmt(p): return "(" + ",".join(f"{v:.3f}" for v in p) + ")"
def poly(pts): return "[" + ",".join(fmt(p) for p in pts) + "]"

def arch(w, hs, k=0.62, n=10):
    """pointed arch outline in (x, y=height) with base at y=0"""
    right = [(w / 2 * math.cos(math.radians(a)), hs + k * w * math.sin(math.radians(a)) ** 1.15) for a in [i * 80 / n for i in range(n + 1)]]
    apex = (0.0, hs + k * w * 1.1)
    left = [(-x, y) for x, y in reversed(right)]
    return [(-w / 2, 0)] + [(w / 2, 0)] + right + [apex] + left

def cutter(name, w, hs, depth, k=0.62):
    """arch prism: profile in XZ, extruded along +Y from 0..depth"""
    emit(f"{name} = extrude2d({poly(arch(w, hs, k))}, 0, {depth}) | rot(90, 0, 0)")

H = 19.0; C = 5.0; BZ = 3.0; BH = 21.0   # body half-size, chamfer, base z, body height
TOP = BZ + BH

emit('units("m")')
# ---- plinth with blind arcade ----
emit(f'plinth = box(64, 64, 3, z0=0) | mat("plinth", color=(0.93,0.90,0.85), roughness=0.6)')
cutter("_pa", 2.6, 1.0, 1.2, 0.5)
pa = []
for i in range(-11, 12):
    x = i * 2.75
    pa += [(x, -31.0, 0.6), (x, 32.2, 0.6)]
emit(f"plinth = plinth | cut(_pa, at={poly(pa)})")
# side arcades (rotated cutter)
emit("_pas = _pa | rot(0, 0, 90)")
ps = []
for i in range(-11, 12):
    y = i * 2.75
    ps += [(31.0, y, 0.6), (-32.2, y, 0.6)]
emit(f"plinth = plinth | cut(_pas, at={poly(ps)})")

# ---- chamfered body ----
oct_ = [(-H + C, -H), (H - C, -H), (H, -H + C), (H, H - C), (H - C, H), (-H + C, H), (-H, H - C), (-H, -H + C)]
emit(f'body = extrude2d({poly(oct_)}, {BZ}, {TOP}) | mat("marble", color=(0.96,0.95,0.92), roughness=0.45)')
# pishtaq frames (raised slabs) on the 4 faces, rising above the parapet
emit(f'_pf = box(15, 1.2, {BH + 3.5}, z0={BZ})')
emit(f'body = body | add(_pf, at=[(0,{-H - 0.4},0),(0,{H + 0.4},0)]) | add(_pf | rot(0,0,90), at=[({-H - 0.4},0,0),({H + 0.4},0,0)])')
# big iwan arch on each face, side alcoves (2 rows x 2), chamfer alcoves.
# cutter(name, w, hs, depth) spans y in [-depth, 0] after rot(90,0,0); we place it so the cut
# starts 1.4 outside the face and goes y_in deep, then put a dark "shade" plate on the back wall.
IW, SA, CA = (9.5, 9.0, 3.2), (3.6, 4.2, 1.6), (3.0, 4.0, 1.4)   # (width, spring height, depth inward)
for nm, (w, hs, yin) in (("_iw", IW), ("_sa", SA), ("_ca", CA)):
    cutter(nm, w, hs, yin + 1.4)
    emit(f"{nm}p = extrude2d({poly(arch(w * 0.97, hs, 0.62))}, 0, 0.06) | rot(90, 0, 0)")
shade = []
def face_ops(ang, u, z, spec, nm, r=None):
    w, hs, yin = spec
    a = math.radians(ang); nx, ny = math.sin(a), -math.cos(a); tx, ty = math.cos(a), math.sin(a)
    R = H if r is None else r
    dpos = R - yin               # cutter's +y end sits yin inside the face (along the normal)
    cx, cy = u * tx + nx * dpos, u * ty + ny * dpos
    emit(f"body = body | cut({nm} | rot(0,0,{ang}), at=[({cx:.3f},{cy:.3f},{z:.3f})])")
    shade.append(f"{nm}p | rot(0,0,{ang}) | move({cx:.3f},{cy:.3f},{z:.3f})")
for ang in [0, 90, 180, 270]:
    face_ops(ang, 0, BZ + 0.4, IW, "_iw")
    for u in (-10.7, 10.7):
        for z in (BZ + 0.8, BZ + 11.4):
            face_ops(ang, u, z, SA, "_sa")
for ang in [45, 135, 225, 315]:
    rc = (H - C / 2) * math.sqrt(2)
    for z in (BZ + 0.8, BZ + 11.4):
        face_ops(ang, 0, z, CA, "_ca", r=rc)
emit('shade = union([' + ", ".join(shade) + ']) | mat("shade", color=(0.42,0.38,0.36), roughness=0.9)')
# pietra-dura inlay: dark border strips framing each pishtaq + a band around the iwan
inl = []
for ang in [0, 90, 180, 270]:
    a = math.radians(ang); nx, ny = math.sin(a), -math.cos(a); tx, ty = math.cos(a), math.sin(a)
    f = H + 1.02   # just in front of the pishtaq slab
    for (u, z, w, h) in [(0, BZ + BH + 2.6, 13.2, 0.35), (-6.6, BZ + 11.3, 0.35, 21.0), (6.6, BZ + 11.3, 0.35, 21.0), (0, BZ + 21.0, 12.0, 0.35), (-5.6, BZ + 10.6, 0.3, 19.0), (5.6, BZ + 10.6, 0.3, 19.0)]:
        cx, cy = u * tx + nx * f, u * ty + ny * f
        sx, sy = (w, 0.06) if ang in (0, 180) else (0.06, w)
        inl.append(f"box({sx:.3f},{sy:.3f},{h:.3f}, at=({cx:.3f},{cy:.3f},{z:.3f}))")
emit('inlay = union([' + ", ".join(inl) + ']) | mat("inlay", color=(0.25,0.22,0.22), roughness=0.5)')
# parapet merlons
mer = []
for i in range(-6, 7):
    mer += [(i * 2.2, -H + 0.3, TOP), (i * 2.2, H - 0.3, TOP), (-H + 0.3, i * 2.2, TOP), (H - 0.3, i * 2.2, TOP)]
emit(f'parapet = box(0.9, 0.9, 1.0, z0=0) | mat("marble", color=(0.96,0.95,0.92), roughness=0.45)')
emit(f"parapet = parapet | move(0,0,0)")
emit(f"merlons = inst(parapet, at={poly(mer)})")
emit('del("parapet")')

# ---- drum + onion dome + finial ----
emit(f'drum = cyl(10.5, 6.5, segs=48, z0={TOP}) | mat("marble", color=(0.96,0.95,0.92), roughness=0.45)')
cutter("_dn", 1.6, 2.2, 1.6)
dn = []
for i in range(16):
    a = 2 * math.pi * i / 16
    dn.append((math.cos(a) * 10.9, math.sin(a) * 10.9, TOP + 1.2))
# rotate each niche to face outward: use one rotated cutter per niche
for i, p in enumerate(dn):
    deg = math.degrees(2 * math.pi * i / 16) + 90
    emit(f"drum = drum | cut(_dn | rot(0,0,{deg:.2f}), at=[{fmt(p)}])")
DZ = TOP + 6.5
prof = []
for i in range(0, 33):
    t = i / 32
    # onion: bulge then taper to a point
    # real Taj onion: neck = drum radius, bulge to ~1.2x at 35% height, then a long taper to a point
    if t < 0.35: r = 10.2 + (12.6 - 10.2) * math.sin(t / 0.35 * math.pi / 2)
    else: u = (t - 0.35) / 0.65; r = 12.6 * math.cos(u * math.pi / 2) ** 0.85 * (1 - 0.25 * u)
    prof.append((max(0.05, r), DZ + t * 26.0))
prof[0] = (10.2, DZ)
emit(f'dome = revolve({poly(prof)}, segs=64) | smooth(angle=35) | mat("dome", color=(0.97,0.96,0.94), roughness=0.4)')
emit(f'lotus = revolve([(0.05,{DZ + 22.0}),(4.0,{DZ + 22.3}),(3.0,{DZ + 23.8}),(1.2,{DZ + 25.0}),(0.05,{DZ + 25.3}),(0.05,{DZ + 22.0})], segs=24) | mat("dome", color=(0.97,0.96,0.94), roughness=0.4)')
F0 = DZ + 25.2
emit(f'finial = cyl(0.28, 7.5, segs=16, z0={F0}) | add(sphere(0.9, segs=20), at=[(0,0,{F0 + 1.5}),(0,0,{F0 + 3.0})]) | add(sphere(0.65, segs=20), at=[(0,0,{F0 + 4.3})]) | add(torus(0.85, 0.16, segs=24) | rot(90,0,0), at=[(0,0,{F0 + 7.4})]) | mat("gold", color=(0.92,0.72,0.30), metallic=0.85, roughness=0.3)')

# ---- chattris on the roof diagonals ----
def chattri(name, cx, cy, z, s):
    pillars = [(cx + math.cos(2 * math.pi * i / 8) * 2.2 * s, cy + math.sin(2 * math.pi * i / 8) * 2.2 * s, z) for i in range(8)]
    emit(f'{name} = cyl({2.8 * s:.3f}, {0.5 * s:.3f}, segs=8, z0={z:.3f}) | add(cyl({0.18 * s:.3f}, {3.4 * s:.3f}, segs=8), at={poly([(x, y, z + 0.5 * s + 1.7 * s) for x, y, _ in pillars])}) | add(cyl({3.0 * s:.3f}, {0.45 * s:.3f}, segs=8, z0={z + 3.9 * s:.3f}), at=[({cx:.3f},{cy:.3f},0)])')
    dp = [(max(0.03, 2.6 * s * math.sin(math.pi * min(1, t / 16 * 1.15)) ** 0.8 * (1 - (t / 16) ** 3)), z + 4.35 * s + t / 16 * 4.2 * s) for t in range(17)]
    dp[0] = (2.3 * s, z + 4.35 * s)
    emit(f'{name} = {name} | add(revolve({poly(dp)}, segs=32) | move({cx:.3f},{cy:.3f},0)) | mat("marble", color=(0.96,0.95,0.92), roughness=0.45)')
for i, (sx, sy) in enumerate([(-1, -1), (1, -1), (1, 1), (-1, 1)]):
    chattri(f"chattri{i}", sx * 12.5, sy * 12.5, TOP, 1.0)

# ---- minarets ----
MR = 29.0
for i, (sx, sy) in enumerate([(-1, -1), (1, -1), (1, 1), (-1, 1)]):
    cx, cy = sx * MR, sy * MR
    emit(f'minaret{i} = cone(2.6, 2.0, 38, segs=24) | move({cx},{cy},{3 + 19}) | smooth(angle=35)')
    for bz in (13.0, 25.0, 36.5):
        emit(f'minaret{i} = minaret{i} | add(cyl(3.3, 0.6, segs=24, z0={3 + bz}) | move({cx},{cy},0)) | add(cone(2.3, 3.2, 1.4, segs=24) | move({cx},{cy},{3 + bz - 0.7}))')
        rails = [(cx + math.cos(2 * math.pi * k / 16) * 3.1, cy + math.sin(2 * math.pi * k / 16) * 3.1, 3 + bz + 0.6 + 0.45) for k in range(16)]
        emit(f'minaret{i} = minaret{i} | add(cyl(0.1, 0.9, segs=6), at={poly(rails)})')
    emit(f'minaret{i} = minaret{i} | mat("marble", color=(0.96,0.95,0.92), roughness=0.45)')
    chattri(f"mc{i}", cx, cy, 3 + 38.0, 0.85)

print("\n".join(L))

#!/usr/bin/env python3
"""Sculta-Pipe: Mark 39 style thermonuclear bomb (metres, Z-up, nose toward +Z, length ~3.6 m, dia ~0.9 m).
Materials: casing, band, chute, dark, lug, stencil
usage: python3 mk39_gen.py > mk39.sculta ; sculta eval --strict --scene --out ../engine/models/mk39.glb --render mk39.png < mk39.sculta
"""
L = []; e = L.append
f = lambda p: "(" + ",".join(f"{v:.3f}" for v in p) + ")"
poly = lambda pts: "[" + ",".join(f(p) for p in pts) + "]"
e('units("m")')
R = 0.445
prof = [(0, 3.62), (0.12, 3.6), (0.26, 3.54), (0.36, 3.44), (0.42, 3.3), (R, 3.12), (R, 0.95), (0.43, 0.8), (0.40, 0.62), (0.36, 0.5), (0, 0.5)]
e(f'casing = revolve({poly(prof)}, segs=48) | smooth(50) | mat("casing", color=(0.80,0.81,0.80), metallic=0.55, roughness=0.38)')
# raised bands / seams
for z in (3.05, 2.35, 1.55, 0.98):
    e(f'band{int(z*100)} = torus({R+0.006:.3f}, 0.016, segs=64) | move(0, 0, {z}) | mat("band", color=(0.55,0.56,0.56), metallic=0.8, roughness=0.3)')
# nose cap ring
e(f'nosering = torus(0.30, 0.02, segs=48) | move(0, 0, 3.47) | mat("band", color=(0.55,0.56,0.56), metallic=0.8, roughness=0.3)')
# parachute pack: drum at the tail
e('chute = cyl(0.36, 0.5, at=(0, 0, 0.27)) | mat("chute", color=(0.33,0.36,0.22), roughness=0.8)')
e('chutecap = cyl(0.30, 0.06, at=(0, 0, 0.0)) | mat("dark", color=(0.12,0.12,0.12), roughness=0.5)')
for i in range(6):
    import math
    a = i * 60
    e(f'strap{i} = box(0.04, 0.012, 0.5) | move(0.362, 0, 0.27) | rot(0, 0, {a}) | mat("dark", color=(0.12,0.12,0.12), roughness=0.5)')
# four tail fins
fin = [(0.0, 0.42), (0.0, 1.25), (0.33, 0.62), (0.33, 0.42)]
for i in range(4):
    e(f'fin{i} = extrude2d({poly([(x+R-0.02, z) for x, z in fin])}, -0.012, 0.012) | rot(90, 0, 0) | rot(0, 0, {45+90*i}) | mat("band", color=(0.55,0.56,0.56), metallic=0.8, roughness=0.3)')
# suspension lugs on top (+X side)
for z in (1.45, 2.65):
    e(f'lug{int(z*100)} = box(0.06, 0.05, 0.10, at=({R+0.02}, 0, {z})) | mat("lug", color=(0.25,0.25,0.26), metallic=0.9, roughness=0.3)')
    e(f'lugh{int(z*100)} = torus(0.035, 0.012) | rot(90, 0, 0) | move({R+0.075}, 0, {z}) | mat("lug", color=(0.25,0.25,0.26), metallic=0.9, roughness=0.3)')
# access panels with screws
for z in (1.9, 2.75):
    e(f'panel{int(z*100)} = box(0.02, 0.22, 0.28, at=({-R+0.004}, 0, {z})) | mat("band", color=(0.55,0.56,0.56), metallic=0.8, roughness=0.3)')
    for dy in (-0.09, 0.09):
        for dz in (-0.12, 0.12):
            e(f'scr{len(L)} = cyl(0.008, 0.01, axis=x, at=({-R-0.008}, {dy}, {z+dz})) | mat("lug", color=(0.25,0.25,0.26), metallic=0.9, roughness=0.3)')
# stencil plate (texture added in three.js)
e(f'stencil = box(0.01, 0.34, 0.6) | rot(0, 0, 90) | move(0, {-R-0.002}, 2.3) | mat("stencil", color=(0.9,0.9,0.88), roughness=0.6)')
print("\n".join(L))

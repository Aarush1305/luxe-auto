#!/usr/bin/env python3
"""Sculta-Pipe script for a B-52G-style bomber (metres, Z-up, nose toward +X, span along Y).
usage: python3 b52_gen.py > b52.sculta ; sculta eval --strict --scene --out ../engine/models/b52.glb --render b52.png < b52.sculta
Materials (overridden in three.js by name): metal, belly, glass, dark, tank, intake, red
"""
L = []
e = L.append
f = lambda p: "(" + ",".join(f"{v:.3f}" for v in p) + ")"
poly = lambda pts: "[" + ",".join(f(p) for p in pts) + "]"
e('units("m")')
# fuselage: revolve along z then lay it along +X; slightly taller than wide
prof = [(0, 0), (0.35, 0.3), (0.9, 1.5), (1.35, 5), (1.6, 10), (1.65, 30), (1.62, 38), (1.5, 42.5), (1.28, 45), (0.95, 46.8), (0.55, 47.9), (0, 48.4)]
e(f"fuse = revolve({poly(prof)}, segs=40) | rot(0, 90, 0) | scale(1, 1, 1.22) | move(-24, 0, 0) | smooth(40) | mat(\"metal\", color=(0.78,0.79,0.80), metallic=0.85, roughness=0.32)")
# belly band (white anti-flash underside)
# cockpit glazing: stepped windows near the nose
for i, (x, z, w) in enumerate([(19.9, 1.55, 1.0), (19.0, 1.75, 1.2), (18.0, 1.85, 1.1)]):
    e(f"win{i} = box(0.9, {w*2.2:.2f}, 0.28) | rot(0, -12, 0) | move({x}, 0, {z}) | mat(\"glass\", color=(0.05,0.07,0.1), metallic=0.3, roughness=0.05)")
# bomb bay doors (dark seam lines) and the bay itself
e("bay = box(9, 1.9, 0.12, at=(-1, 0, -2.0)) | mat(\"dark\", color=(0.12,0.13,0.14), roughness=0.6)")
e("seam = box(9.2, 0.05, 0.14, at=(-1, 0, -2.02)) | mat(\"dark\")")
# wings: swept 35 deg, shoulder mounted, slight anhedral
for s in (1, -1):
    pts = [(6.0, 0.0), (-13.6, 28.2 * s), (-17.4, 28.2 * s), (-8.2, 0.0)]
    if s < 0: pts = pts[::-1]
    e(f"wing{'L' if s>0 else 'R'} = extrude2d({poly(pts)}, -0.32, 0.32) | rot({-3*s}, 0, 0) | move(0, 0, 1.55) | mat(\"metal\")")
    # external fuel tank near the tip
    e(f"tank{'L' if s>0 else 'R'} = cyl(0.62, 8, axis=x, at=(-12.0, {23.0*s}, 0.55)) | mat(\"tank\", color=(0.82,0.83,0.84), metallic=0.8, roughness=0.3)")
    e(f"tankn{'L' if s>0 else 'R'} = sphere(0.62) | scale(1.8, 1, 1) | move(-8.0, {23.0*s}, 0.55) | mat(\"tank\")")
    # four twin-engine pods per side -> two pylons per side, two nacelles per pylon
    for py in (8.6, 16.2):
        y = py * s
        le = 6.0 - py * 0.7
        cx = le - 1.4
        e(f"pyl_{'L' if s>0 else 'R'}{int(py)} = box(3.2, 0.25, 1.3, at=({cx+0.6:.2f}, {y:.2f}, 0.7)) | mat(\"metal\")")
        for k, dy in enumerate((-0.68, 0.68)):
            n = f"nac_{'L' if s>0 else 'R'}{int(py)}{k}"
            e(f"{n} = cyl(0.56, 5.0, axis=x, at=({cx:.2f}, {y+dy:.2f}, -0.15)) | mat(\"metal\")")
            e(f"{n}i = cyl(0.44, 0.3, axis=x, at=({cx+2.55:.2f}, {y+dy:.2f}, -0.15)) | mat(\"intake\", color=(0.06,0.06,0.07), roughness=0.4)")
            e(f"{n}r = torus(0.5, 0.07) | rot(0, 90, 0) | move({cx+2.5:.2f}, {y+dy:.2f}, -0.15) | mat(\"metal\")")
            e(f"{n}e = cyl(0.4, 0.4, axis=x, at=({cx-2.6:.2f}, {y+dy:.2f}, -0.15)) | mat(\"dark\")")
    # outrigger wheel strut near the tank
    e(f"outr{'L' if s>0 else 'R'} = box(0.25, 0.25, 1.4, at=(-9.0, {21.0*s}, 0.6)) | mat(\"dark\")")
# vertical fin (very tall, B-52 signature)
fin = [(-14.0, 1.3), (-20.4, 11.0), (-23.4, 11.0), (-22.6, 1.3)]
e(f"fin = extrude2d({poly(fin)}, -0.22, 0.22) | rot(90, 0, 0) | mat(\"metal\")")
e("rudder = box(1.4, 0.47, 9.2) | rot(0, -33, 0) | move(-21.6, 0, 6.2) | mat(\"metal\")")
e("beacon = sphere(0.18, at=(-21.9, 0, 11.1)) | mat(\"red\", color=(0.9,0.05,0.05), emissive=(0.9,0.05,0.05))")
# horizontal stabilisers
for s in (1, -1):
    pts = [(-16.0, 0.0), (-21.0, 8.6 * s), (-23.2, 8.6 * s), (-22.4, 0.0)]
    if s < 0: pts = pts[::-1]
    e(f"stab{'L' if s>0 else 'R'} = extrude2d({poly(pts)}, -0.15, 0.15) | move(0, 0, 0.9) | mat(\"metal\")")
# tail gun turret + radome
e("tailgun = cyl(0.5, 1.2, axis=x, at=(-24.4, 0, 0.1)) | mat(\"dark\")")

print("\n".join(L))

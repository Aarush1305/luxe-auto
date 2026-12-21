#!/usr/bin/env python3
"""Sculta prop pack for the cold-war / farmland videos (Goldsboro 1961 and later).
Writes one .sculta per prop and builds ../engine/models/<name>.glb (+ <name>.png preview):

    python3 props_gen.py [names...]      # SCULTA env var = path to the sculta CLI

Z-up, metres. Every prop is built at the origin standing on z=0, facing -Y (the camera side).
glTF export maps (x, y, z) -> three.js (x, z, -y), so "front" (-Y) becomes three.js +Z.
"""
import os
import random
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "engine", "models")
SC = os.environ.get("SCULTA", "sculta")
R = random.Random(1961)


def M(name, col, rough=0.6, metal=0.0, **kw):
    extra = "".join(f", {k}={v}" for k, v in kw.items())
    return f'mat("{name}", color=({col[0]:.3f},{col[1]:.3f},{col[2]:.3f}), metallic={metal}, roughness={rough}{extra})'


def blob(x, y, z, r, sq=0.75, j=0.25):
    """organic foliage clump: icosphere squashed by a jittered lattice"""
    c = []
    for bz in (0, 1):
        for by in (0, 1):
            for bx in (0, 1):
                k = (sq if bz else 1.0)
                c.append(((bx * 2 - 1) * r * k * (1 + R.uniform(-j, j)), (by * 2 - 1) * r * k * (1 + R.uniform(-j, j)),
                          (bz * 2 - 1) * r * 0.8 * (1 + R.uniform(-j, j))))
    cs = ",".join(f"({a:.3f},{b:.3f},{d:.3f})" for a, b, d in c)
    return f'icosphere(1, subdiv=2) | deform("lattice", corners=[{cs}]) | move({x:.3f},{y:.3f},{z:.3f})'


# ---------------------------------------------------------------- vegetation
def pine():
    L = ['units("m")']
    L.append(f'trunk = cone(0.26, 0.06, 9, segs=10) | move(0,0,4.5) | {M("bark",(0.30,0.20,0.13),0.95)} | vcolor(low=(0.55,0.5,0.45), high=(1,1,1), axis=z)')
    tiers = []
    for i in range(7):
        z = 2.2 + i * 1.0
        rr = 2.3 * (1 - i / 7.5) + 0.25
        for k in range(5 + (6 - i) // 2):
            a = k / (5 + (6 - i) // 2) * 6.283 + R.uniform(0, 0.6)
            d = rr * R.uniform(0.35, 0.6)
            tiers.append(blob(d * __import__("math").cos(a), d * __import__("math").sin(a), z + R.uniform(-0.15, 0.2), rr * R.uniform(0.42, 0.58), sq=0.45, j=0.3))
    tiers.append(blob(0, 0, 9.1, 0.38, sq=0.5))
    L.append("needles = union([" + ", ".join(tiers) + f"]) | {M('pine',(0.16,0.33,0.17),0.85)} | vcolor(low=(0.45,0.55,0.45), high=(1.05,1.1,0.95), axis=z, ao=0.6)")
    return L


def oak():
    import math
    L = ['units("m")']
    L.append(f'trunk = loft([(0,[(-0.45,-0.4),(0.45,-0.4),(0.5,0.42),(-0.42,0.45)]),(1.2,[(-0.3,-0.28),(0.3,-0.28),(0.32,0.3),(-0.3,0.3)]),(3.6,[(-0.22,-0.2),(0.22,-0.2),(0.22,0.22),(-0.2,0.22)])]) | {M("bark",(0.32,0.23,0.16),0.95)}')
    br = []
    for k in range(5):
        a = k / 5 * 6.283 + 0.4
        br.append(f'tube([(0,0,{2.6 + k*0.15:.2f}),({math.cos(a)*1.3:.2f},{math.sin(a)*1.3:.2f},{3.6 + k*0.2:.2f}),({math.cos(a)*2.4:.2f},{math.sin(a)*2.4:.2f},{4.6 + R.uniform(0,0.5):.2f})], r=0.14)')
    L.append("branches = union([" + ", ".join(br) + f"]) | {M('bark',(0.32,0.23,0.16),0.95)}")
    cl = []
    for k in range(16):
        a = R.uniform(0, 6.283); d = R.uniform(0, 2.6)
        cl.append(blob(math.cos(a) * d, math.sin(a) * d, R.uniform(4.6, 6.8) - d * 0.25, R.uniform(1.2, 1.7), sq=0.7))
    L.append("canopy = union([" + ", ".join(cl) + f"]) | {M('oakleaf',(0.24,0.42,0.18),0.85)} | vcolor(low=(0.5,0.6,0.45), high=(1.1,1.12,0.9), axis=z, ao=0.6)")
    return L


def corn():
    import math
    L = ['units("m")']
    L.append(f'stalk = cone(0.025, 0.012, 2.1, segs=8) | move(0,0,1.05) | {M("stalk",(0.48,0.55,0.22),0.7)}')
    lv = []
    for k in range(7):
        z = 0.35 + k * 0.24; a = k * 2.4
        dx, dy = math.cos(a), math.sin(a)
        pts = [(0, 0, z), (dx * 0.25, dy * 0.25, z + 0.16), (dx * 0.5, dy * 0.5, z + 0.12), (dx * 0.7, dy * 0.7, z - 0.08)]
        # a leaf: thin swept ribbon
        lv.append("sweep([(-0.035,0),(0,0.006),(0.035,0),(0,-0.004)], bezier([" + ",".join(f"({p[0]:.3f},{p[1]:.3f},{p[2]:.3f})" for p in pts) + "], segs=10), scale_end=0.15)")
    L.append("leaves = union([" + ", ".join(lv) + f"]) | {M('cornleaf',(0.38,0.56,0.2),0.6)} | vcolor(low=(0.6,0.65,0.5), high=(1.05,1.05,0.9), axis=z)")
    L.append(f'tassel = union([cone(0.006,0.001,0.28,segs=5) | rot({R.uniform(-35,35):.0f},{R.uniform(-35,35):.0f},0) | move(0,0,2.22) for i in range(6)]) | {M("tassel",(0.78,0.66,0.35),0.8)}')
    L.append(f'ear = sphere(0.045, segs=10) | scale(1,1,3.2) | rot(18,0,0) | move(0.04,0.0,1.15) | {M("husk",(0.62,0.7,0.36),0.7)}')
    return L


# ---------------------------------------------------------------- farm buildings
def barn():
    L = ['units("m")']
    W, D, H = 10.0, 14.0, 5.2   # width (x), depth (y), eave height
    prof = [(-W/2, 0), (W/2, 0), (W/2, H), (W/2 - 1.6, H + 2.4), (0, H + 3.6), (-W/2 + 1.6, H + 2.4), (-W/2, H)]
    ps = ",".join(f"({x:.2f},{z:.2f})" for x, z in prof)
    # walls: gambrel prism extruded along y, then rotated so the extrusion runs along Y
    L.append(f'walls = extrude2d([{ps}], -{D/2}, {D/2}) | rot(90,0,0) | bevel(vertical, 0.05) | {M("barnred",(0.56,0.15,0.11),0.8)} | vcolor(low=(0.7,0.62,0.6), high=(1.05,1,1), axis=z, ao=0.5)')
    # vertical board battens on the gable front and the sides
    bat = []
    for i in range(int(W / 0.5) + 1):
        x = -W/2 + i * 0.5
        hh = (H + 3.6 - abs(x) * (1.2 / (W/2 - 1.6))) if abs(x) < W/2 - 1.6 else (H + 2.4 * (W/2 - abs(x)) / 1.6)
        hh -= 0.15
        bat.append(f'box(0.07,0.06,{hh:.2f}, at=({x:.2f},{-D/2-0.03:.2f},{hh/2:.2f}))')
    for i in range(int(D / 0.5) + 1):
        y = -D/2 + i * 0.5
        bat.append(f'box(0.06,0.07,{H:.2f}, at=({W/2+0.03:.2f},{y:.2f},{H/2:.2f}))')
        bat.append(f'box(0.06,0.07,{H:.2f}, at=({-W/2-0.03:.2f},{y:.2f},{H/2:.2f}))')
    L.append("battens = union([" + ", ".join(bat) + f"]) | {M('barnred2',(0.5,0.13,0.1),0.85)}")
    # roof: 4 slabs over the gambrel
    def slab(x0, z0, x1, z1):
        import math
        ln = math.hypot(x1 - x0, z1 - z0); ang = math.degrees(math.atan2(z1 - z0, x1 - x0))
        return f'box({ln + 0.35:.2f}, {D + 0.8:.2f}, 0.16) | bevel(all, 0.03) | rot(0,{-ang:.2f},0) | move({(x0+x1)/2:.2f},0,{(z0+z1)/2 + 0.1:.2f})'
    roof = [slab(-W/2 - 0.3, H - 0.2, -W/2 + 1.6, H + 2.4), slab(-W/2 + 1.6, H + 2.4, 0, H + 3.6),
            slab(0, H + 3.6, W/2 - 1.6, H + 2.4), slab(W/2 - 1.6, H + 2.4, W/2 + 0.3, H - 0.2)]
    L.append("roof = union([" + ", ".join(roof) + f"]) | {M('tin',(0.42,0.44,0.46),0.45,0.6)} | vcolor(low=(0.75,0.72,0.7), high=(1.05,1.05,1.05), axis=x)")
    # big door with white X trim, hay loft door, trim boards
    L.append(f'door = box(4.2,0.12,4.4, at=(0,{-D/2-0.1:.2f},2.2)) | bevel(all,0.03) | {M("barnred2",(0.5,0.13,0.1),0.85)}')
    tr = [f'box(4.4,0.08,0.2, at=(0,{-D/2-0.18:.2f},{z}))' for z in (0.1, 2.2, 4.4)]
    tr += [f'box(0.2,0.08,4.5, at=({x},{-D/2-0.18:.2f},2.2))' for x in (-2.1, 0, 2.1)]
    tr += [f'box(0.18,0.07,2.9, at=({sx*1.05:.2f},{-D/2-0.2:.2f},{zc:.2f})) | rot(0,{sx*45},0)' for sx in (-1, 1) for zc in ()]
    import math
    for cx in (-1.05, 1.05):
        for zc in (1.15, 3.3):
            for s in (-1, 1):
                tr.append(f'box(2.6,0.07,0.16) | rot(0,{s*44},0) | move({cx},{-D/2-0.2:.2f},{zc})')
    tr += [f'box(0.2,0.08,{H+0.1:.2f}, at=({x},{-D/2-0.12:.2f},{H/2:.2f}))' for x in (-W/2 + 0.1, W/2 - 0.1)]
    tr.append(f'box(1.7,0.08,0.18, at=(0,{-D/2-0.12:.2f},{H+1.6:.2f}))')
    tr.append(f'box(1.7,0.08,0.18, at=(0,{-D/2-0.12:.2f},{H+3.0:.2f}))')
    tr += [f'box(0.18,0.08,1.6, at=({x},{-D/2-0.12:.2f},{H+2.3:.2f}))' for x in (-0.85, 0.85)]
    L.append("trim = union([" + ", ".join(tr) + f"]) | {M('paint',(0.93,0.91,0.85),0.6)}")
    L.append(f'loft_door = box(1.5,0.1,1.25, at=(0,{-D/2-0.06:.2f},{H+2.3:.2f})) | {M("dark",(0.12,0.08,0.06),0.9)}')
    # cupola + weathervane
    L.append(f'cupola = box(1.4,1.4,1.2, at=(0,0,{H+4.1:.2f})) | bevel(all,0.03) | add(cone(1.15,0.05,0.9,segs=4) | rot(0,0,45) | move(0,0,{H+5.15:.2f})) | {M("paint",(0.93,0.91,0.85),0.6)}')
    L.append(f'vane = cyl(0.03,1.1, at=(0,0,{H+6.1:.2f})) | add(box(0.7,0.04,0.25, at=(0.1,0,{H+6.4:.2f}))) | {M("iron",(0.15,0.14,0.13),0.5,0.8)}')
    # silo with hoops + dome
    L.append(f'silo = cyl(2.0, 11, segs=40, at=({W/2+2.8:.2f},{D/4:.2f},5.5)) | {M("silo",(0.72,0.74,0.75),0.4,0.55)} | vcolor(low=(0.7,0.68,0.66), high=(1.05,1.05,1.05), axis=z, ao=0.4)')
    L.append("hoops = union([torus(2.02,0.04,segs=40,rings=6, at=(%.2f,%.2f,%.2f)) for z in []] + [" % (0, 0, 0) +
             ", ".join(f'torus(2.03,0.045,segs=40,rings=6, at=({W/2+2.8:.2f},{D/4:.2f},{z:.2f}))' for z in [0.8 + i * 1.2 for i in range(9)]) + f"]) | {M('iron',(0.25,0.24,0.23),0.4,0.8)}")
    L.append(f'dome = sphere(2.05, segs=40, rings=16) | cut(box(5,5,3, at=(0,0,-1.5))) | move({W/2+2.8:.2f},{D/4:.2f},11) | {M("silo",(0.72,0.74,0.75),0.35,0.6)}')
    return L


def farmhouse():
    L = ['units("m")']
    W, D, H = 9.0, 7.0, 5.4
    L.append(f'body = box({W},{D},{H}, at=(0,0,{H/2})) | bevel(vertical,0.06) | {M("clap",(0.92,0.89,0.82),0.75)} | vcolor(low=(0.78,0.76,0.72), high=(1.02,1,0.98), axis=z, ao=0.4)')
    # clapboard lap lines
    laps = [f'box({W+0.04},{D+0.04},0.035, at=(0,0,{0.4 + i*0.22:.2f}))' for i in range(int((H - 0.5) / 0.22))]
    L.append("laps = union([" + ", ".join(laps) + f"]) | {M('clap2',(0.84,0.81,0.74),0.8)}")
    ps = f"[({-W/2-0.5},0),({W/2+0.5},0),(0,3.1)]"
    L.append(f'roof = extrude2d({ps}, {-D/2-0.5}, {D/2+0.5}) | rot(90,0,0) | move(0,0,{H}) | bevel(all,0.04) | {M("shingle",(0.33,0.18,0.15),0.85)} | vcolor(low=(0.7,0.6,0.6), high=(1.05,1,1), axis=z)')
    sh = []
    import math
    hw = W/2 + 0.5; ang = math.degrees(math.atan2(3.1, hw)); sl = math.hypot(3.1, hw)
    for i in range(11):
        u = (i + 0.5) / 11.5; xi = hw * u; zi = H + 3.1 * (1 - u) + 0.07
        for sgn in (-1, 1):
            sh.append(f'box({sl/11.5*0.9:.3f},{D+1.0:.2f},0.035) | rot(0,{sgn*ang:.2f},0) | move({sgn*xi:.3f},0,{zi:.3f})')
    L.append("shingles = union([" + ", ".join(sh) + f"]) | {M('shingle2',(0.28,0.15,0.13),0.9)}")
    L.append(f'chimney = box(0.8,0.8,3.4, at=({W/4},0.6,{H+1.9})) | add(box(0.95,0.95,0.18, at=({W/4},0.6,{H+3.6}))) | {M("brick",(0.55,0.25,0.18),0.9)}')
    # porch: floor, steps, posts, roof, railing
    L.append(f'porch = box({W},2.2,0.25, at=(0,{-D/2-1.1},0.42)) | add(box(2.0,0.4,0.15, at=(0,{-D/2-2.35},0.2))) | {M("deck",(0.5,0.38,0.27),0.8)}')
    posts = [f'cyl(0.09, 2.6, segs=12, at=({x:.2f},{-D/2-2.05},1.85))' for x in (-W/2 + 0.25, -1.4, 1.4, W/2 - 0.25)]
    rails = [f'box({W/2-1.6:.2f},0.07,0.07, at=({s*(W/4+0.6):.2f},{-D/2-2.05},1.35))' for s in (-1, 1)]
    rails += [f'box(0.04,0.04,0.8, at=({x:.2f},{-D/2-2.05},0.95))' for x in [-W/2 + 0.4 + i * 0.25 for i in range(13)] + [1.6 + i * 0.25 for i in range(12)]]
    L.append("posts = union([" + ", ".join(posts + rails) + f"]) | {M('paint',(0.95,0.94,0.9),0.6)}")
    L.append(f'porchroof = box({W+0.3},2.6,0.14) | rot(-9,0,0) | move(0,{-D/2-1.2},3.25) | bevel(all,0.03) | {M("shingle",(0.33,0.18,0.15),0.85)}')
    # windows: frame, glass, mullions, shutters
    win = []; gl = []; shut = []
    for x in (-2.9, 2.9):
        for z in (1.9, 4.1):
            win.append(f'box(1.3,0.12,1.6, at=({x},{-D/2-0.03},{z}))')
            gl.append(f'box(1.05,0.1,1.35, at=({x},{-D/2-0.07},{z}))')
            win.append(f'box(0.05,0.06,1.35, at=({x},{-D/2-0.12},{z}))')
            win.append(f'box(1.05,0.06,0.05, at=({x},{-D/2-0.12},{z}))')
            for s in (-1, 1):
                shut.append(f'box(0.45,0.08,1.6, at=({x + s*0.95:.2f},{-D/2-0.06},{z}))')
    L.append("frames = union([" + ", ".join(win) + f"]) | {M('paint',(0.95,0.94,0.9),0.6)}")
    L.append("glass = union([" + ", ".join(gl) + f"]) | {M('glass',(0.15,0.2,0.26),0.06,0.3)}")
    L.append("shutters = union([" + ", ".join(shut) + f"]) | {M('shutter',(0.17,0.3,0.24),0.7)}")
    L.append(f'frontdoor = box(1.1,0.12,2.3, at=(0,{-D/2-0.05},1.7)) | bevel(all,0.02) | {M("shutter",(0.17,0.3,0.24),0.7)}')
    L.append(f'knob = sphere(0.05, at=(0.4,{-D/2-0.14},1.65)) | {M("brass",(0.8,0.6,0.25),0.3,1)}')
    return L


def fence():
    L = ['units("m")']
    L.append(f'post = loft([(0,[(-0.08,-0.07),(0.08,-0.08),(0.07,0.08),(-0.08,0.07)]),(1.3,[(-0.065,-0.06),(0.07,-0.065),(0.06,0.07),(-0.07,0.06)])]) | bevel(all,0.01) | {M("oldwood",(0.42,0.35,0.27),0.95)} | vcolor(low=(0.6,0.55,0.5), high=(1.05,1,0.95), axis=z)')
    wires = []
    for z in (0.45, 0.8, 1.15):
        pts = [(-1.5 + i * 0.25, 0, z - 0.06 * __import__("math").sin(i / 12 * 3.14159)) for i in range(13)]
        wires.append("tube([" + ",".join(f"({a:.2f},{b:.2f},{c:.3f})" for a, b, c in pts) + "], r=0.006)")
        for i in range(1, 12):
            x = -1.5 + i * 0.25
            wires.append(f'box(0.004,0.05,0.004, at=({x:.2f},0,{z:.2f})) | rot(0,0,40) | move(0,0,0)')
    L.append("wire = union([" + ", ".join(wires) + f"]) | {M('wire',(0.4,0.38,0.36),0.4,0.9)}")
    return L


# ---------------------------------------------------------------- vehicles
def tractor():
    import math
    L = ['units("m")']
    # hood (front is -Y), cab, fenders, wheels with lugs, grille, exhaust, lights
    L.append(f'hood = box(1.1,2.4,1.1, at=(0,-1.3,1.55)) | bevel(all,0.12,segs=2) | {M("paint",(0.72,0.1,0.07),0.35,0.1,)} | vcolor(low=(0.85,0.8,0.8), high=(1.05,1.02,1.02), axis=z)')
    L.append(f'chassis = box(0.8,3.8,0.45, at=(0,-0.6,0.95)) | bevel(all,0.05) | {M("iron",(0.12,0.12,0.12),0.6,0.6)}')
    L.append(f'grille = box(0.95,0.06,0.9, at=(0,-2.52,1.55)) | {M("chrome",(0.75,0.75,0.75),0.25,1)}')
    L.append("slats = union([" + ", ".join(f'box(0.9,0.04,0.035, at=(0,-2.56,{1.18 + i*0.09:.2f}))' for i in range(9)) + f"]) | {M('iron',(0.12,0.12,0.12),0.6,0.6)}")
    L.append(f'cab = box(1.5,1.6,1.7, at=(0,0.55,2.45)) | shell(0.06, open_top=false) | {M("paint",(0.72,0.1,0.07),0.35,0.1)}')
    L.append(f'cabglass = box(1.42,1.52,1.3, at=(0,0.55,2.55)) | {M("glass",(0.25,0.32,0.36),0.05,0.2, alpha=0.45)}')
    L.append(f'cabroof = box(1.75,1.85,0.14, at=(0,0.55,3.37)) | bevel(all,0.05) | {M("roofwhite",(0.9,0.9,0.88),0.5)}')
    L.append("pillars = union([" + ", ".join(f'box(0.08,0.08,1.6, at=({x},{y},2.5))' for x in (-0.72, 0.72) for y in (-0.22, 1.32)) + f"]) | {M('iron',(0.12,0.12,0.12),0.6,0.6)}")
    L.append(f'exhaust = cyl(0.06,1.4, at=(0.38,-1.8,2.6)) | add(cyl(0.075,0.18, at=(0.38,-1.8,3.3))) | {M("chrome",(0.75,0.75,0.75),0.25,1)}')
    L.append(f'lights = union([cyl(0.09,0.08, axis=y, at=(x,-2.56,2.0)) for x in [-0.32, 0.32]]) | {M("lamp",(1,0.95,0.8),0.1, emissive=(0.4,0.38,0.3))}')
    for nm, x, y, r, w in (("wrl", -1.05, 0.8, 1.05, 0.6), ("wrr", 1.05, 0.8, 1.05, 0.6), ("wfl", -0.85, -1.8, 0.58, 0.38), ("wfr", 0.85, -1.8, 0.58, 0.38)):
        lugs = [f'box({w*0.92:.2f},0.12,0.08) | rot({a:.0f},0,0) | move(0,{math.cos(math.radians(a))*r*0.97:.3f},{math.sin(math.radians(a))*r*0.97:.3f})' for a in range(0, 360, 18)]
        L.append(f'{nm} = torus({r*0.72:.2f},{r*0.28:.2f},segs=36,rings=12) | scale(1,1,1) | rot(0,90,0) | add(union([' + ", ".join(lugs) + f'])) | move({x},{y},{r}) | {M("tyre",(0.08,0.08,0.08),0.85)}')
        L.append(f'{nm}hub = cyl({r*0.5:.2f},{w*0.7:.2f}, axis=x, at=({x},{y},{r})) | bevel(all,0.03) | add(cyl({r*0.15:.2f},{w*0.8:.2f}, axis=x, at=({x},{y},{r}))) | {M("rim",(0.9,0.75,0.15),0.4,0.2)}')
        if r > 0.7:
            L.append(f'{nm}fender = arc_tube(center=({x},{y},{r}), rx={r+0.12:.2f}, rz={r+0.12:.2f}, start=10, end=170, r=0.05) | scale(1,1,1) | {M("paint",(0.72,0.1,0.07),0.35,0.1)}')
    L.append(f'seat = box(0.55,0.5,0.15, at=(0,0.75,1.95)) | add(box(0.55,0.12,0.55, at=(0,1.0,2.2))) | bevel(all,0.04) | {M("vinyl",(0.1,0.1,0.1),0.5)}')
    L.append(f'wheel = torus(0.2,0.025, at=(0,0.25,2.45)) | rot(35,0,0) | {M("vinyl",(0.1,0.1,0.1),0.5)}')
    return L


PROPS = {"pine": pine, "oak": oak, "corn": corn, "barn": barn, "farmhouse": farmhouse, "fence": fence, "tractor": tractor}


# ---------------------------------------------------------------- interiors / desk props
def typewriter():
    L = ['units("m")']
    L.append(f'body = loft([(0,[(-0.2,-0.17),(0.2,-0.17),(0.2,0.12),(-0.2,0.12)]),(0.06,[(-0.2,-0.15),(0.2,-0.15),(0.2,0.12),(-0.2,0.12)]),(0.13,[(-0.18,-0.02),(0.18,-0.02),(0.18,0.12),(-0.18,0.12)])]) | bevel(all,0.008) | {M("enamel",(0.1,0.1,0.11),0.25,0.3)}')
    keys = []
    for row in range(4):
        n = 10 - (row % 2)
        for k in range(n):
            x = -0.15 + k * 0.032 + (row % 2) * 0.016; y = -0.135 + row * 0.03; z = 0.075 + (y + 0.15) / 0.13 * 0.07
            keys.append(f'cyl(0.011,0.008, segs=14, at=({x:.3f},{y:.3f},{z:.3f}))')
    L.append("keys = union([" + ", ".join(keys) + f"]) | {M('keycap',(0.92,0.9,0.84),0.4)}")
    L.append("keyrims = union([" + ", ".join(k.replace("0.011,0.008","0.0125,0.004").replace("segs=14","segs=14") for k in keys) + f"]) | {M('chrome',(0.8,0.8,0.82),0.2,1)}")
    L.append(f'spacebar = box(0.2,0.018,0.008, at=(0,-0.16,0.068)) | bevel(all,0.003) | {M("chrome",(0.8,0.8,0.82),0.2,1)}')
    L.append(f'platen = cyl(0.025,0.42, axis=x, segs=24, at=(0,0.1,0.16)) | {M("rubber",(0.06,0.06,0.06),0.7)}')
    L.append(f'knobs = union([cyl(0.022,0.03, axis="x", segs=18, at=(x,0.1,0.16)) for x in [-0.235, 0.235]]) | {M("rubber",(0.06,0.06,0.06),0.7)}')
    L.append(f'carriage = box(0.46,0.06,0.03, at=(0,0.08,0.135)) | bevel(all,0.005) | add(box(0.46,0.01,0.05, at=(0,0.13,0.17))) | {M("chrome",(0.8,0.8,0.82),0.2,1)}')
    L.append(f'lever = tube([(-0.24,0.08,0.16),(-0.3,0.05,0.2),(-0.33,0.0,0.2)], r=0.005) | {M("chrome",(0.8,0.8,0.82),0.2,1)}')
    L.append(f'basket = union([box(0.004,0.05,0.004) | rot(-60,0,a) | move(0,0.0,0.11) for a in range(-60,61,8)]) | {M("chrome",(0.8,0.8,0.82),0.2,1)}')
    L.append(f'badge = box(0.08,0.002,0.015, at=(0,-0.122,0.12)) | rot(-35,0,0) | {M("brass",(0.85,0.65,0.25),0.3,1)}')
    return L


def desklamp():
    L = ['units("m")']
    L.append(f'base = cyl(0.09,0.025, segs=32, at=(0,0,0.0125)) | bevel(top_rim,0.008) | {M("brass",(0.78,0.6,0.28),0.3,1)}')
    L.append(f'arm1 = tube([(0,0,0.02),(0.02,0,0.25),(0.03,0,0.42)], r=0.009) | {M("brass",(0.78,0.6,0.28),0.3,1)}')
    L.append(f'joint = sphere(0.018, at=(0.03,0,0.42)) | {M("brass",(0.78,0.6,0.28),0.3,1)}')
    L.append(f'arm2 = tube([(0.03,0,0.42),(0.16,0,0.47),(0.28,0,0.45)], r=0.008) | {M("brass",(0.78,0.6,0.28),0.3,1)}')
    L.append(f'shade = revolve([(0.0,0.0),(0.03,0.0),(0.05,-0.02),(0.11,-0.12),(0.105,-0.125),(0.045,-0.025),(0.0,-0.005)], segs=40) | rot(0,-20,0) | move(0.3,0,0.47) | {M("shadegreen",(0.1,0.3,0.2),0.25,0.2)}')
    L.append(f'bulb = sphere(0.03, at=(0.315,0,0.39)) | {M("bulb",(1,0.95,0.8),0.1, emissive=(1,0.85,0.55))}')
    return L


def chalkboard():
    L = ['units("m")']
    L.append(f'frame = box(2.4,0.08,1.5, at=(0,0,1.55)) | bevel(all,0.02) | {M("oak",(0.42,0.27,0.15),0.6)}')
    L.append(f'board = box(2.24,0.02,1.34, at=(0,-0.04,1.55)) | {M("slate",(0.13,0.18,0.15),0.85)}')
    L.append(f'tray = box(2.4,0.14,0.04, at=(0,-0.1,0.83)) | bevel(all,0.01) | {M("oak",(0.42,0.27,0.15),0.6)}')
    L.append(f'chalk = union([cyl(0.006,0.07, axis="x", at=(x,-0.12,0.86)) for x in [-0.6,-0.45,0.3]]) | {M("chalk",(0.95,0.95,0.92),0.9)}')
    L.append(f'eraser = box(0.13,0.05,0.035, at=(0.7,-0.12,0.87)) | bevel(all,0.008) | {M("felt",(0.35,0.3,0.25),0.9)}')
    L.append(f'legs = union([box(0.07,0.07,2.3, at=(x,0.06,1.15)) for x in [-1.25,1.25]]) | add(union([box(0.07,0.7,0.07, at=(x,0.06,0.04)) for x in [-1.25,1.25]])) | {M("oak",(0.42,0.27,0.15),0.6)}')
    return L


def compass():
    L = ['units("m")']
    L.append(f'hinge = cyl(0.012,0.02, axis=y, segs=24, at=(0,0,0.16)) | add(cyl(0.004,0.04, at=(0,0,0.185))) | {M("chrome",(0.85,0.85,0.88),0.15,1)}')
    L.append(f'legA = tube([(0,0,0.155),(-0.045,0,0.0)], r=0.004) | {M("chrome",(0.85,0.85,0.88),0.15,1)}')
    L.append(f'legB = tube([(0,0,0.155),(0.045,0,0.01)], r=0.004) | add(cyl(0.004,0.025, at=(0.046,0,0.012))) | {M("chrome",(0.85,0.85,0.88),0.15,1)}')
    L.append(f'lead = cone(0.004,0.0005,0.012, at=(0.046,0,-0.003)) | {M("graphite",(0.12,0.12,0.12),0.5)}')
    return L


def stamp():
    L = ['units("m")']
    L.append(f'handle = revolve([(0,0),(0.016,0),(0.012,0.04),(0.02,0.08),(0.024,0.1),(0,0.11)], segs=32) | rot(0,0,0) | move(0,0,0.035) | {M("walnut",(0.32,0.18,0.1),0.35)}')
    L.append(f'block = box(0.09,0.045,0.03, at=(0,0,0.02)) | bevel(all,0.004) | {M("walnut",(0.32,0.18,0.1),0.35)}')
    L.append(f'rubber = box(0.086,0.041,0.006, at=(0,0,0.003)) | {M("redrubber",(0.6,0.1,0.08),0.7)}')
    return L


def filecab():
    L = ['units("m")']
    L.append(f'box_ = box(0.5,0.65,1.35, at=(0,0,0.675)) | bevel(vertical,0.015) | {M("olive",(0.36,0.38,0.3),0.45,0.5)} | vcolor(low=(0.75,0.75,0.72), high=(1.05,1.05,1.02), axis=z, ao=0.4)')
    dr = []; hd = []
    for i in range(4):
        z = 0.2 + i * 0.32
        dr.append(f'box(0.46,0.03,0.29, at=(0,-0.33,{z:.2f})) | bevel(all,0.01)')
        hd.append(f'box(0.14,0.03,0.025, at=(0,-0.36,{z+0.05:.2f})) | bevel(all,0.006)')
        hd.append(f'box(0.08,0.008,0.045, at=(0,-0.35,{z+0.1:.2f}))')
    L.append("drawers = union([" + ", ".join(dr) + f"]) | {M('olive2',(0.4,0.42,0.33),0.4,0.5)}")
    L.append("handles = union([" + ", ".join(hd) + f"]) | {M('chrome',(0.8,0.8,0.82),0.2,1)}")
    return L


def surveypole():
    L = ['units("m")']
    segs = []
    for i in range(60):
        segs.append((i, f'box(0.12,0.12,1.0, at=(0,0,{-i-0.5:.1f}))'))
    L.append("red = union([" + ", ".join(b for i, b in segs if i % 10 < 5) + f"]) | {M('polered',(0.72,0.12,0.08),0.5)}")
    L.append("white = union([" + ", ".join(b for i, b in segs if i % 10 >= 5) + f"]) | {M('polewhite',(0.93,0.92,0.88),0.5)}")
    L.append("ticks = union([" + ", ".join(f'box(0.13,0.13,0.03, at=(0,0,{-i:.1f}))' for i in range(0, 61, 5)) + f"]) | {M('poleblack',(0.08,0.08,0.08),0.5)}")
    return L


# ---------------------------------------------------------------- machinery
def crane():
    import math
    L = ['units("m")']
    L.append(f'tracks = union([box(1.0,5.2,1.0, at=(x,0,0.5)) | bevel(vertical,0.45,segs=3) for x in [-1.4,1.4]]) | {M("track",(0.1,0.1,0.1),0.7,0.4)}')
    L.append("pads = union([" + ", ".join(f'box(1.05,0.18,0.06, at=({x},{-2.4 + i*0.32:.2f},1.01))' for x in (-1.4, 1.4) for i in range(16)) + f"]) | {M('track',(0.1,0.1,0.1),0.7,0.4)}")
    L.append(f'deck = box(3.2,3.4,0.5, at=(0,0,1.25)) | bevel(all,0.08) | {M("crane",(0.86,0.62,0.1),0.4,0.2)}')
    L.append(f'house = box(2.6,3.0,2.0, at=(0,0.4,2.5)) | bevel(all,0.12,segs=2) | {M("crane",(0.86,0.62,0.1),0.4,0.2)} | vcolor(low=(0.8,0.75,0.72), high=(1.05,1.02,1), axis=z, ao=0.4)')
    L.append(f'cabin = box(1.0,1.2,1.4, at=(-0.9,-1.4,2.6)) | bevel(all,0.08) | {M("crane",(0.86,0.62,0.1),0.4,0.2)}')
    L.append(f'cabglass = box(0.9,0.05,0.8, at=(-0.9,-2.02,2.9)) | add(box(0.05,1.0,0.8, at=(-1.42,-1.4,2.9))) | {M("glass",(0.2,0.28,0.32),0.05,0.3)}')
    L.append(f'counterweight = box(2.4,0.8,1.2, at=(0,2.2,2.2)) | bevel(all,0.06) | {M("iron",(0.15,0.15,0.15),0.5,0.6)}')
    # lattice boom along -Y rising at 55 deg
    a = math.radians(55); Lb = 16.0
    def P(t, dx, dz):
        return (dx, -1.6 - math.cos(a) * t + 0, 3.2 + math.sin(a) * t + dz)
    chords = []
    for dx in (-0.45, 0.45):
        for dz in (-0.35, 0.35):
            p0, p1 = P(0, dx, dz), P(Lb, dx * 0.4, dz * 0.4)
            chords.append(f'tube([({p0[0]:.2f},{p0[1]:.2f},{p0[2]:.2f}),({p1[0]:.2f},{p1[1]:.2f},{p1[2]:.2f})], r=0.06)')
    lac = []
    n = 22
    for i in range(n):
        t0, t1 = Lb * i / n, Lb * (i + 1) / n; k0, k1 = 1 - 0.6 * i / n, 1 - 0.6 * (i + 1) / n
        for dx in (-0.45, 0.45):
            q0 = P(t0, dx * k0, -0.35 * k0 if i % 2 else 0.35 * k0); q1 = P(t1, dx * k1, 0.35 * k1 if i % 2 else -0.35 * k1)
            lac.append(f'tube([({q0[0]:.2f},{q0[1]:.2f},{q0[2]:.2f}),({q1[0]:.2f},{q1[1]:.2f},{q1[2]:.2f})], r=0.03)')
        for dz in (-0.35, 0.35):
            q0 = P(t0, -0.45 * k0 if i % 2 else 0.45 * k0, dz * k0); q1 = P(t1, 0.45 * k1 if i % 2 else -0.45 * k1, dz * k1)
            lac.append(f'tube([({q0[0]:.2f},{q0[1]:.2f},{q0[2]:.2f}),({q1[0]:.2f},{q1[1]:.2f},{q1[2]:.2f})], r=0.03)')
    L.append("boom = union([" + ", ".join(chords + lac) + f"]) | {M('crane',(0.86,0.62,0.1),0.4,0.2)}")
    tip = P(Lb, 0, 0)
    L.append(f'sheave = cyl(0.3,0.15, axis=x, segs=24, at=({tip[0]:.2f},{tip[1]:.2f},{tip[2]:.2f})) | {M("iron",(0.15,0.15,0.15),0.5,0.6)}')
    L.append(f'stay = tube([(0,1.6,3.6),(0,0.2,6.2),({tip[0]:.2f},{tip[1]:.2f},{tip[2]:.2f})], r=0.025) | {M("cable",(0.1,0.1,0.1),0.5,0.7)}')
    print("# crane tip", tip)
    return L


def armytruck():
    L = ['units("m")']
    O = (0.28, 0.31, 0.2)
    L.append(f'hood = box(1.6,1.6,0.9, at=(0,-2.3,1.55)) | bevel(all,0.1,segs=2) | {M("olive",O,0.7)} | vcolor(low=(0.75,0.75,0.7), high=(1.05,1.05,1), axis=z, ao=0.4)')
    L.append(f'grille = box(1.2,0.08,0.75, at=(0,-3.12,1.5)) | {M("dark",(0.08,0.08,0.07),0.6)}')
    L.append("bars = union([" + ", ".join(f'box(0.04,0.05,0.7, at=({x:.2f},-3.17,1.5))' for x in [-0.5 + i * 0.1 for i in range(11)]) + f"]) | {M('olive',O,0.7)}")
    L.append(f'fenders = union([box(0.5,1.5,0.12, at=(x,-2.3,1.1)) | bevel(all,0.05) for x in [-1.0,1.0]]) | {M("olive",O,0.7)}')
    L.append(f'cab = box(2.0,1.4,1.4, at=(0,-0.9,1.9)) | bevel(all,0.08) | {M("olive",O,0.7)}')
    L.append(f'windscreen = box(1.7,0.05,0.6, at=(0,-1.62,2.25)) | {M("glass",(0.2,0.25,0.28),0.05,0.3)}')
    L.append(f'bed = box(2.3,4.2,0.6, at=(0,1.9,1.4)) | bevel(all,0.04) | {M("olive",O,0.7)}')
    L.append(f'canvas = loft([(0,[(-1.15,-2.1),(1.15,-2.1),(1.15,2.1),(-1.15,2.1)]),(0.9,[(-1.12,-2.05),(1.12,-2.05),(1.12,2.05),(-1.12,2.05)]),(1.4,[(-0.8,-2.0),(0.8,-2.0),(0.8,2.0),(-0.8,2.0)])]) | move(0,1.9,1.7) | {M("canvas",(0.4,0.4,0.3),0.95)} | vcolor(low=(0.8,0.8,0.75), high=(1.05,1.05,1), axis=z, ao=0.4)')
    for nm, x, y in (("w1", -1.05, -2.3), ("w2", 1.05, -2.3), ("w3", -1.05, 1.2), ("w4", 1.05, 1.2), ("w5", -1.05, 2.6), ("w6", 1.05, 2.6)):
        L.append(f'{nm} = torus(0.36,0.18,segs=28,rings=10) | rot(0,90,0) | move({x},{y},0.54) | {M("tyre",(0.08,0.08,0.08),0.85)}')
        L.append(f'{nm}h = cyl(0.25,0.3, axis=x, at=({x},{y},0.54)) | {M("olive",O,0.7)}')
    L.append(f'star = cyl(0.35,0.02, axis=x, segs=5, at=(1.01,-0.9,1.9)) | {M("paint",(0.93,0.92,0.88),0.6)}')
    L.append(f'lamps = union([cyl(0.12,0.1, axis=y, at=(x,-3.15,1.95)) for x in [-0.65,0.65]]) | {M("chrome",(0.6,0.6,0.6),0.3,1)}')
    return L


def cockpit():
    L = ['units("m")']
    # instrument panel facing -Y (toward the pilot / camera), glare shield, yoke, throttles
    L.append(f'panel = box(1.5,0.08,0.55, at=(0,0,1.0)) | rot(-12,0,0) | bevel(all,0.02) | {M("panel",(0.12,0.13,0.14),0.6,0.3)}')
    gauges = []; faces = []
    for i in range(12):
        x = -0.62 + (i % 6) * 0.25; z = 1.12 - (i // 6) * 0.22
        gauges.append(f'torus(0.085,0.014,segs=32,rings=8) | rot(90,0,0) | move({x:.2f},-0.06,{z:.2f})')
        faces.append(f'cyl(0.085,0.01, axis=y, segs=32, at=({x:.2f},-0.05,{z:.2f}))')
    L.append("bezels = union([" + ", ".join(gauges) + f"]) | rot(-12,0,0) | {M('chrome',(0.6,0.62,0.64),0.25,1)}")
    L.append("faces = union([" + ", ".join(faces) + f"]) | rot(-12,0,0) | {M('gaugeface',(0.06,0.06,0.07),0.3)}")
    L.append(f'glare = box(1.6,0.35,0.06, at=(0,0.1,1.3)) | bevel(all,0.02) | {M("vinyl",(0.07,0.07,0.07),0.8)}')
    L.append(f'column = cyl(0.04,0.55, axis=y, at=(0,-0.3,0.82)) | {M("panel",(0.12,0.13,0.14),0.6,0.3)}')
    L.append(f'yoke = arc_tube(center=(0,-0.58,0.86), rx=0.2, rz=0.14, start=-200, end=20, r=0.022) | add(box(0.12,0.05,0.08, at=(0,-0.58,0.84))) | {M("yoke",(0.2,0.2,0.21),0.4,0.4)}')
    L.append(f'pedestal = box(0.35,0.7,0.5, at=(0.85,-0.35,0.6)) | bevel(all,0.03) | {M("panel",(0.12,0.13,0.14),0.6,0.3)}')
    L.append(f'throttles = union([tube([(0.75+i*0.06,-0.3,0.85),(0.75+i*0.06,-0.45,1.0)], r=0.012) for i in range(4)]) | {M("chrome",(0.6,0.62,0.64),0.25,1)}')
    L.append(f'knobs = union([sphere(0.025, at=(0.75+i*0.06,-0.45,1.0)) for i in range(4)]) | {M("knob",(0.1,0.1,0.1),0.4)}')
    L.append(f'caution = cyl(0.03,0.03, axis=y, at=(0.62,-0.09,1.33)) | {M("caution",(0.7,0.08,0.05),0.2)}')
    L.append(f'frames = union([box(0.08,0.08,1.0, at=(x,0.3,1.85)) | rot(-15,0,0) for x in [-0.75,0,0.75]]) | add(box(1.7,0.1,0.08, at=(0,0.45,2.35))) | {M("panel",(0.12,0.13,0.14),0.6,0.3)}')
    return L


PROPS.update({"typewriter": typewriter, "desklamp": desklamp, "chalkboard": chalkboard, "compass": compass, "stamp": stamp,
              "filecab": filecab, "surveypole": surveypole, "crane": crane, "armytruck": armytruck, "cockpit": cockpit})


def build(name):
    src = "\n".join(PROPS[name]()) + "\n"
    p = os.path.join(HERE, f"{name}.sculta")
    open(p, "w").write(src)
    r = subprocess.run([SC, "eval", "--no-strict", "--scene", "--out", os.path.join(OUT, f"{name}.glb"), "--render",
                        os.path.join(HERE, f"{name}.png"), "--view", "iso", p], capture_output=True, text=True)
    print(name, "OK" if r.returncode == 0 else "FAIL", (r.stdout + r.stderr).strip().splitlines()[-1][:300] if (r.stdout + r.stderr).strip() else "")
    if r.returncode:
        print((r.stdout + r.stderr)[-1500:])


if __name__ == "__main__":
    for n in (sys.argv[1:] or PROPS):
        build(n)

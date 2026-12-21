#!/usr/bin/env python3
"""Sculta-Pipe: arming panel of the bomb. 4 indicator lamps (lamp1..lamp4) + the ready/safe toggle switch.
Panel faces -Y in Sculta (= toward the camera, -Z, in three.js after glTF axis change we rotate in engine). Metres, Z-up.
Parts: plate, screws, lamps, bezels, lever (pivot at its base (0.06, 0.012, -0.03)), nut, labels.
"""
L = []; e = L.append
e('units("m")')
e('plate = box(0.32, 0.016, 0.20) | bevel(all, 0.003) | mat("plate", color=(0.30,0.33,0.30), metallic=0.4, roughness=0.45)')
for x in (-0.145, 0.145):
    for z in (-0.085, 0.085):
        e(f'scr{int((x+1)*1000)}{int((z+1)*1000)} = cyl(0.007, 0.006, axis=y, at=({x}, -0.011, {z})) | mat("steel", color=(0.7,0.7,0.72), metallic=0.95, roughness=0.25)')
        e(f'slot{int((x+1)*1000)}{int((z+1)*1000)} = box(0.011, 0.003, 0.0018, at=({x}, -0.0145, {z})) | mat("dark", color=(0.05,0.05,0.05), roughness=0.6)')
# 4 lamps across the top row
for i in range(4):
    x = -0.105 + i * 0.07
    e(f'bez{i+1} = cyl(0.019, 0.012, axis=y, at=({x:.3f}, -0.012, 0.045)) | mat("steel", color=(0.7,0.7,0.72), metallic=0.95, roughness=0.25)')
    e(f'lamp{i+1} = sphere(0.0145, at=({x:.3f}, -0.019, 0.045)) | scale(1, 0.6, 1) | move(0, -0.008, 0) | mat("lamp{i+1}", color=(0.35,0.05,0.04), roughness=0.15)')
    e(f'num{i+1} = text3d("{i+1}", height=0.016, depth=0.002) | rot(90, 0, 0) | move({x-0.004:.3f}, -0.0095, 0.008) | mat("ink", color=(0.92,0.9,0.82), roughness=0.6)')
# toggle switch: nut, guard, lever
e('nut = cyl(0.016, 0.012, segs=6, axis=y, at=(0.06, -0.013, -0.045)) | mat("steel", color=(0.7,0.7,0.72), metallic=0.95, roughness=0.25)')
e('guardL = box(0.006, 0.03, 0.05, at=(0.035, -0.022, -0.045)) | mat("red", color=(0.75,0.08,0.06), roughness=0.35)')
e('guardR = box(0.006, 0.03, 0.05, at=(0.085, -0.022, -0.045)) | mat("red", color=(0.75,0.08,0.06), roughness=0.35)')
e('lever = cyl(0.0045, 0.045, axis=y, at=(0.06, -0.04, -0.045)) | add(sphere(0.008, at=(0.06, -0.063, -0.045))) | mat("chrome", color=(0.9,0.9,0.92), metallic=1, roughness=0.12)')
e('safe = text3d("SAFE", height=0.014, depth=0.002) | rot(90, 0, 0) | move(-0.012, -0.0095, -0.085) | mat("ink", color=(0.92,0.9,0.82), roughness=0.6)')
e('arm = text3d("ARM", height=0.014, depth=0.002) | rot(90, 0, 0) | move(0.095, -0.0095, -0.085) | mat("redink", color=(0.9,0.2,0.15), roughness=0.6)')
print("\n".join(L))

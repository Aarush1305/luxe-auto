#!/usr/bin/env python3
"""Assemble the final 9:16 video from shots + voiceover + word timings.

    python3 render.py --project projects/<slug> [--music bed.mp3] [--preview]

Project folder layout:
    script.md        shot-tagged Hinglish script (see SKILL.md)
    vo.mp3|wav|m4a   the user's voiceover
    words.json       from align_vo.py
    shots/S01.mp4    animated clip for shot S01 (preferred), or
    shots/S01.png    still (gets a camera move from motion=...)
                     missing shots render as a labelled placeholder card
Output: <project>/out/final.mp4 (and captions.ass, shot_times.json)

Each shot starts on the first spoken word of its script line, so every cut
lands on the voice. Captions show 1-3 words at a time with a pop-in.
"""
import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from script_parser import parse_script  # noqa: E402

SKILL_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(SKILL_DIR, "assets", "fonts")
W, H, FPS = 1080, 1920, 30

MOTIONS = {
    # zoompan expressions; N = frames in shot
    "push_in": ("1.0+0.14*on/{N}", "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"),
    "pull_out": ("1.14-0.14*on/{N}", "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"),
    "pan_left": ("1.15", "(iw-iw/zoom)*(1-on/{N})", "ih/2-(ih/zoom/2)"),
    "pan_right": ("1.15", "(iw-iw/zoom)*on/{N}", "ih/2-(ih/zoom/2)"),
    "pan_up": ("1.15", "iw/2-(iw/zoom/2)", "(ih-ih/zoom)*(1-on/{N})"),
    "pan_down": ("1.15", "iw/2-(iw/zoom/2)", "(ih-ih/zoom)*on/{N}"),
    "punch": ("if(lt(on,4),1.25-0.05*on,1.05+0.03*on/{N})",
              "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"),
    "shake": ("1.08", "iw/2-(iw/zoom/2)+8*sin(on*2.1)",
              "ih/2-(ih/zoom/2)+6*cos(on*1.7)"),
    "static": ("1.03", "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"),
}
DEFAULT_CYCLE = ["push_in", "pan_right", "pull_out", "pan_left", "push_in",
                 "punch"]


def run(cmd):
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode:
        sys.stderr.write(res.stderr[-3000:])
        raise SystemExit(f"command failed: {' '.join(cmd[:6])} ...")


def find_media(proj, sid):
    for ext in ("mp4", "mov", "webm"):
        p = os.path.join(proj, "shots", f"{sid}.{ext}")
        if os.path.exists(p):
            return p, "video"
    for ext in ("png", "jpg", "jpeg", "webp"):
        p = os.path.join(proj, "shots", f"{sid}.{ext}")
        if os.path.exists(p):
            return p, "image"
    return None, None


def ass_time(t):
    t = max(0.0, t)
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def ass_escape(text):
    return text.replace("\\", "").replace("{", "(").replace("}", ")")


def chunk_words(words, max_words=2, max_chars=14):
    chunks, cur = [], []
    for w in words:
        cur.append(w)
        text = " ".join(x["text"] for x in cur)
        if (len(cur) >= max_words or len(text) >= max_chars
                or re.search(r"[.!?,:;]$", w["text"])):
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    return chunks


def build_ass(words, shots, shot_times, path, caption_y, style):
    hl = "&H0000D7FF&"  # yellow (ASS is BGR)
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Poppins ExtraBold,{style['size']},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,{style['outline']},3,5,60,60,0,1
Style: Big,Poppins Black,230,&H0000D7FF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,12,6,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = []
    cy = int(H * caption_y)
    chunks = chunk_words(words, style["max_words"])
    for i, ch in enumerate(chunks):
        start = ch[0]["start"]
        nxt = chunks[i + 1][0]["start"] if i + 1 < len(chunks) else ch[-1]["end"] + 0.6
        end = min(nxt, ch[-1]["end"] + 0.9)
        if end - start < 0.12:
            end = start + 0.12
        parts = []
        for w in ch:
            t = ass_escape(w["text"])
            parts.append(f"{{\\c{hl}}}{t}{{\\c&H00FFFFFF&}}" if w["highlight"] else t)
        anim = ("{\\an5\\pos(%d,%d)\\fscx70\\fscy70"
                "\\t(0,90,\\fscx108\\fscy108)\\t(90,160,\\fscx100\\fscy100)}"
                % (W // 2, cy))
        lines.append(f"Dialogue: 1,{ass_time(start)},{ass_time(end)},Cap,,0,0,0,,"
                     f"{anim}{' '.join(parts)}")
    for s in shots:
        big = s["opts"].get("big")
        if big:
            t0, t1 = shot_times[s["id"]]
            fs = min(230, int(1500 / max(1, len(big) * 0.62)))
            anim = ("{\\an5\\pos(%d,%d)\\fs%d\\fscx40\\fscy40"
                    "\\t(0,140,\\fscx112\\fscy112)\\t(140,240,\\fscx100\\fscy100)}"
                    % (W // 2, int(H * 0.40), fs))
            lines.append(f"Dialogue: 2,{ass_time(t0)},{ass_time(t1)},Big,,0,0,0,,"
                         f"{anim}{ass_escape(big)}")
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(head + "\n".join(lines) + "\n")


# Re-framings used when a shot runs past --max-shot: a tighter crop on a
# different part of the same picture, so the viewer still gets a new view.
# (zoom, focus x, focus y) as fractions of the frame.
REFRAMES = [(1.35, 0.5, 0.38), (1.3, 0.3, 0.55), (1.3, 0.7, 0.5),
            (1.45, 0.5, 0.6)]


def render_shot(src, kind, motion, dur, out, sid, label, preview,
                variant=0, offset=0.0):
    frames = max(2, round(dur * FPS))
    common = ["-r", str(FPS), "-pix_fmt", "yuv420p", "-c:v", "libx264",
              "-preset", "ultrafast" if preview else "medium", "-crf",
              "26" if preview else "18", "-an"]
    fill = (f"scale={W}:{H}:force_original_aspect_ratio=increase,"
            f"crop={W}:{H},setsar=1")
    if kind == "video":
        # A gentle push on top of the clip keeps it alive even if the
        # generated motion is slow. Variants crop tighter on another area.
        zf, fx, fy = (1.06, 0.5, 0.5) if not variant else \
            REFRAMES[(variant - 1) % len(REFRAMES)]
        sw, sh = int(W * zf), int(H * zf)
        vf = (f"{fill},scale={sw}:{sh},"
              f"crop={W}:{H}:{int((sw - W) * fx)}:{int((sh - H) * fy)},fps={FPS}")
        run(["ffmpeg", "-y", "-stream_loop", "-1", "-ss", f"{offset:.3f}", "-i",
             src, "-t", f"{dur:.3f}", "-vf", vf, *common, out])
        return
    if kind == "image" and variant:
        zf, fx, fy = REFRAMES[(variant - 1) % len(REFRAMES)]
        z = f"{zf}+0.06*on/{frames}"
        x = f"(iw-iw/zoom)*{fx}"
        y = f"(ih-ih/zoom)*{fy}"
        motion = "reframe"
    if kind == "image":
        if motion != "reframe":
            z, x, y = MOTIONS.get(motion, MOTIONS["push_in"])
            z, x, y = (e.replace("{N}", str(frames)) for e in (z, x, y))
        scale = 1 if preview else 2
        vf = (f"scale={W*scale}:{H*scale}:force_original_aspect_ratio=increase,"
              f"crop={W*scale}:{H*scale},"
              f"zoompan=z='{z}':x='{x}':y='{y}':d={frames}:s={W}x{H}:fps={FPS},"
              "setsar=1")
        run(["ffmpeg", "-y", "-i", src, "-vf", vf, "-frames:v", str(frames),
             *common, out])
        return
    # placeholder card: shot id + wrapped prompt
    import textwrap
    font = f"{FONTS}/Poppins-ExtraBold.ttf"
    rows = [f"{sid} (missing)"] + textwrap.wrap(label, 28)[:6]
    draws = []
    for k, row in enumerate(rows):
        row = re.sub(r"[^\w ,.-]", "", row)
        size = 64 if k == 0 else 42
        draws.append(f"drawtext=fontfile={font}:text='{row}':fontcolor=white:"
                     f"fontsize={size}:x=(w-tw)/2:y=h*0.18+{k*70}")
    run(["ffmpeg", "-y", "-f", "lavfi", "-i",
         f"color=c=0x2b3a55:s={W}x{H}:d={dur:.3f}:r={FPS}",
         "-vf", ",".join(draws), *common,
         out])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--music", help="background music bed (optional)")
    ap.add_argument("--music-volume", type=float, default=0.07)
    ap.add_argument("--no-music", action="store_true", help="skip the default synthesized music bed")
    ap.add_argument("--trans", type=float, default=0.22, help="transition length in seconds between shots (0 = hard cuts)")
    ap.add_argument("--whoosh", help="short sfx played on every cut (optional)")
    ap.add_argument("--caption-y", type=float, default=0.66,
                    help="caption centre as fraction of height (0.66 = lower third, clear of the UI)")
    ap.add_argument("--max-words", type=int, default=2)
    ap.add_argument("--max-shot", type=float, default=6.0,
                    help="longest time one visual may stay on screen; longer shots get re-framed cuts")
    ap.add_argument("--preview", action="store_true", help="fast low-quality render")
    args = ap.parse_args()

    proj = os.path.abspath(args.project)
    shots, _ = parse_script(os.path.join(proj, "script.md"))
    with open(os.path.join(proj, "words.json"), encoding="utf-8") as fh:
        wdata = json.load(fh)
    words = wdata["words"]
    vo = next((p for p in sorted(glob.glob(os.path.join(proj, "vo.*")))), None)
    if not vo:
        raise SystemExit("no vo.* file in project")
    total = wdata["duration"] + 0.5

    # shot boundaries on the first word of each shot
    starts = [0.0] + [words[s["first_word"]]["start"] for s in shots[1:]]
    # cut a few frames before the word so the picture lands with the voice
    starts = [0.0] + [max(0.0, t - 0.06) for t in starts[1:]]
    ends = starts[1:] + [total]
    shot_times = {s["id"]: (a, b) for s, a, b in zip(shots, starts, ends)}

    out_dir = os.path.join(proj, "out")
    tmp = os.path.join(out_dir, "tmp")
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp, exist_ok=True)

    # Frame-exact durations: round cumulative boundaries, not each shot.
    # Each shot (re-frame parts hard-cut together) is rendered T seconds
    # longer so the next shot can cross into it with an xfade transition.
    T = args.trans if args.trans > 0 else 0
    shot_files, shot_durs, missing, long_shots = [], [], [], []
    for i, s in enumerate(shots):
        f0, f1 = round(starts[i] * FPS), round(ends[i] * FPS)
        extra = round(T * FPS) if i < len(shots) - 1 else 0
        src, kind = find_media(proj, s["id"])
        if not src:
            missing.append(s["id"])
        motion = s["opts"].get("motion") or DEFAULT_CYCLE[i % len(DEFAULT_CYCLE)]
        parts = max(1, -(-(f1 - f0) // round(args.max_shot * FPS)))
        if parts > 1:
            long_shots.append(f"{s['id']} ({(f1 - f0) / FPS:.1f}s)")
        parts_files = []
        for j in range(parts):
            g0 = f0 + (f1 - f0) * j // parts
            g1 = f0 + (f1 - f0) * (j + 1) // parts + (extra if j == parts - 1 else 0)
            seg = os.path.join(tmp, f"{i:03d}_{j}_{s['id']}.mp4")
            render_shot(src, kind, motion, max(2, g1 - g0) / FPS, seg, s["id"],
                        s["opts"].get("prompt", ""), args.preview,
                        variant=j, offset=(g0 - f0) / FPS)
            parts_files.append(seg)
        if len(parts_files) == 1:
            shot_files.append(parts_files[0])
        else:
            lst = os.path.join(tmp, f"{i:03d}_list.txt")
            with open(lst, "w") as fh:
                fh.writelines(f"file '{p}'\n" for p in parts_files)
            joined = os.path.join(tmp, f"{i:03d}_{s['id']}_all.mp4")
            run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", joined])
            shot_files.append(joined)
        shot_durs.append((f1 - f0) / FPS)
        print(f"[render] {s['id']:>5} {starts[i]:6.2f}-{ends[i]:6.2f}s "
              f"{kind or 'placeholder'} {motion}"
              + (f" (+{parts - 1} reframe cut)" if parts > 1 else ""))

    silent = os.path.join(tmp, "silent.mp4")
    if T and len(shot_files) > 1:
        # zoomin/hblur/pixel-style xfades produce blocky frames at short durations: keep clean ones only
        cycle = ["fade", "smoothleft", "fade", "smoothright", "fade", "circleopen"]
        inputs_v = []
        for f in shot_files:
            inputs_v += ["-i", f]
        chain, prev, off = [], "[0:v]", 0.0
        for k in range(1, len(shot_files)):
            off += shot_durs[k - 1]
            tr = shots[k]["opts"].get("trans") or cycle[k % len(cycle)]
            if tr == "cut":
                tr = "fade"
            out = f"[x{k}]" if k < len(shot_files) - 1 else "[vout]"
            chain.append(f"{prev}[{k}:v]xfade=transition={tr}:duration={T:.3f}:offset={off:.3f}{out}")
            prev = out
        run(["ffmpeg", "-y", *inputs_v, "-filter_complex", ";".join(chain), "-map", "[vout]",
             "-c:v", "libx264", "-preset", "veryfast" if args.preview else "medium", "-crf", "16",
             "-pix_fmt", "yuv420p", silent])
    else:
        lst = os.path.join(tmp, "list.txt")
        with open(lst, "w") as fh:
            fh.writelines(f"file '{p}'\n" for p in shot_files)
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent])

    ass = os.path.join(out_dir, "captions.ass")
    build_ass(words, shots, shot_times, ass, args.caption_y,
              {"size": 118, "outline": 10, "max_words": args.max_words})

    # ---- sound: VO + music bed (ducked) + transition whooshes + per-shot SFX
    sfx_dir = os.path.join(SKILL_DIR, "assets", "sfx")
    have_sfx = os.path.isdir(sfx_dir)
    sfx = lambda name: os.path.join(sfx_dir, f"{name}.wav")  # noqa: E731
    inputs = ["-i", silent, "-i", vo]
    afilt = "[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=1.0,asplit=2[vo][vokey]"
    mix = ["[vo]"]
    n = 2
    music = args.music or (sfx(next((sh["opts"]["music"] for sh in shots if sh["opts"].get("music")), "music_tanpura")) if have_sfx and not args.no_music else None)
    if music:
        inputs += ["-stream_loop", "-1", "-i", music]
        # director rule: the bed drops out just before a payoff. Shots tagged hush=1 silence it for their length.
        hush = "".join(f",volume=enable='between(t,{max(0, starts[i] - 0.25):.2f},{ends[i]:.2f})':volume=0.08"
                       for i, sh in enumerate(shots) if sh["opts"].get("hush"))
        afilt += (f";[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={args.music_volume}{hush},"
                  f"afade=t=out:st={max(0, total - 1.5):.2f}:d=1.5[mb];"
                  f"[mb][vokey]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[mbd]")
        mix.append("[mbd]")
        n += 1
    else:
        afilt += ";[vokey]anullsink"
    events = []  # (file, start, dur or None, volume)
    whoosh = args.whoosh or (sfx("whoosh") if have_sfx else None)
    if whoosh:
        for t0 in starts[1:]:
            events.append((whoosh, max(0, t0 - 0.2), None, 0.14))
    if have_sfx:
        for i, s in enumerate(shots):
            a0, a1 = starts[i], ends[i]
            names = [x for x in s["opts"].get("sfx", "").split("+") if x]
            if s["opts"].get("motion") == "punch" and "boom" not in names:
                names.append("boom")
            if s["opts"].get("big") and "ding" not in names:
                names.append("ding")
            for tok in names:
                # name, name@0.6 (at 60% of the shot), name@0.1-0.7 (loop between), name@0.1-0.9/6 (6 hits spread)
                nm, _, when = tok.partition("@")
                if not os.path.exists(sfx(nm)):
                    print(f"[render] unknown sfx '{nm}' on {s['id']}")
                    continue
                loop = nm in ("crickets", "wind", "fire", "plane", "crowd", "fan", "war", "grinder", "scooter", "siren", "jet", "hiss", "pump", "tractor", "pencil")
                vol = {"boom": 0.45, "ding": 0.3, "riser": 0.35, "tick": 0.4, "glass": 0.5, "clank": 0.5, "step": 0.35,
                       "grinder": 0.28, "scooter": 0.35, "siren": 0.2,
                       "wind": 0.12, "crowd": 0.12, "fan": 0.12, "crickets": 0.12, "fire": 0.18, "plane": 0.15, "war": 0.15,
                       "jet": 0.16, "hiss": 0.2, "pump": 0.16, "tractor": 0.16, "pencil": 0.3, "click": 0.6, "beep": 0.3,
                       "tear": 0.5, "chute": 0.4, "thud": 0.55, "dig": 0.3, "stamp": 0.5, "paper": 0.35, "type": 0.35}.get(nm, 0.3)
                L = a1 - a0
                if not when:
                    events.append((sfx(nm), a0, (L + T) if loop else None, vol)); continue
                rng_, _, cnt = when.partition("/")
                u0, _, u1 = rng_.partition("-")
                u0 = float(u0); u1 = float(u1) if u1 else None
                if cnt:
                    c = int(cnt)
                    for j in range(c):
                        u = u0 + (u1 - u0) * (j + 0.5) / c
                        events.append((sfx(nm), a0 + u * L, None, vol * (0.85 + 0.3 * ((j * 7) % 3) / 2)))
                elif u1 is not None and loop:
                    events.append((sfx(nm), a0 + u0 * L, max(0.2, (u1 - u0) * L), vol))
                else:
                    events.append((sfx(nm), a0 + u0 * L, None, vol))
    for k, (f, st, dur, vol) in enumerate(events):
        ms = int(st * 1000)
        if dur:
            inputs += ["-stream_loop", "-1", "-t", f"{dur:.3f}", "-i", f]
            fd = min(0.25, dur / 3)
            afilt += (f";[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={vol},"
                      f"afade=t=in:d={fd:.2f},afade=t=out:st={max(0, dur - fd):.2f}:d={fd:.2f},adelay={ms}|{ms}[e{k}]")
        else:
            inputs += ["-i", f]
            afilt += f";[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={vol},adelay={ms}|{ms}[e{k}]"
        mix.append(f"[e{k}]")
        n += 1
    afilt += f";{''.join(mix)}amix=inputs={len(mix)}:normalize=0:duration=first,alimiter=limit=0.95[a]"
    ass_esc = ass.replace(":", "\\:").replace("'", "\\'")
    vf = f"ass='{ass_esc}':fontsdir='{FONTS}'"
    final = os.path.join(out_dir, "final.mp4")
    run(["ffmpeg", "-y", *inputs, "-filter_complex", f"[0:v]{vf}[v];{afilt}",
         "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset",
         "veryfast" if args.preview else "slow", "-crf", "24" if args.preview else "18",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.3f}",
         "-movflags", "+faststart", final])
    with open(os.path.join(out_dir, "shot_times.json"), "w") as fh:
        json.dump(shot_times, fh, indent=1)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"[render] wrote {final}")
    if missing:
        print(f"[render] placeholders for missing shots: {', '.join(missing)}")
    if long_shots:
        print(f"[render] over {args.max_shot}s, re-framed automatically "
              f"(better: split the line and add a new image): {', '.join(long_shots)}")


if __name__ == "__main__":
    main()

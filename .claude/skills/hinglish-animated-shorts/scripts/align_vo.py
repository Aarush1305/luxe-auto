#!/usr/bin/env python3
"""Give every script word a start/end time inside the voiceover.

    python3 align_vo.py --audio vo.mp3 --script script.md --out words.json
           [--engine auto|whisper|proportional] [--lang hi] [--model small]

Engines
  whisper       Transcribe with word timestamps (faster-whisper, else
                openai-whisper), then match the transcript to the script
                words. Hindi output in Devanagari is transliterated to Roman
                (indic_transliteration if installed) before matching.
                Script words with no match are interpolated.
  proportional  No model needed. Finds speech with ffmpeg silencedetect and
                spreads the words over the speech by letter count. Pauses in
                the audio land on sentence breaks. Good enough for captions
                and cuts when the VO reads the script word for word.
  auto          whisper if a model loads, otherwise proportional.
"""
import argparse
import difflib
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from script_parser import norm, parse_script  # noqa: E402


def audio_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def speech_intervals(path, noise_db=-35, min_sil=0.18):
    dur = audio_duration(path)
    res = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", path, "-af",
         f"silencedetect=noise={noise_db}dB:d={min_sil}", "-f", "null", "-"],
        capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", res.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", res.stderr)]
    sil = list(zip(starts, ends + [dur] * (len(starts) - len(ends))))
    speech, t = [], 0.0
    for s, e in sil:
        if s - t > 0.05:
            speech.append([t, s])
        t = e
    if dur - t > 0.05:
        speech.append([t, dur])
    return speech or [[0.0, dur]], dur


def proportional(words, audio):
    speech, _ = speech_intervals(audio)
    # Each sentence-ending word gets extra weight so it is more likely to
    # sit right before a real pause.
    weights = []
    for w in words:
        wt = len(norm(w["text"])) + 2
        weights.append(wt)
    total_w = sum(weights)
    total_s = sum(e - s for s, e in speech)

    def to_real(pos):  # position on the speech-only timeline -> real seconds
        acc = 0.0
        for s, e in speech:
            if pos <= acc + (e - s):
                return s + (pos - acc)
            acc += e - s
        return speech[-1][1]

    # Snap sentence ends to pauses: walk words, and when a word ends a
    # sentence and a pause boundary is near, nudge the cursor to it.
    bounds, acc = [], 0.0
    for s, e in speech:
        acc += e - s
        bounds.append(acc)
    out, cur = [], 0.0
    for w, wt in zip(words, weights):
        d = total_s * wt / total_w
        start, end = cur, cur + d
        if re.search(r"[.!?,:;]$", w["text"]):
            near = min(bounds, key=lambda b: abs(b - end))
            if abs(near - end) < d * 1.5:
                end = max(start + 0.08, near)
        out.append({**w, "start": round(to_real(start), 3),
                    "end": round(to_real(end - 1e-4), 3)})
        cur = end
    return out


def pcm16k(path):
    """Decode with ffmpeg ourselves (avoids PyAV version mismatches)."""
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1",
                          "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def load_whisper_words(audio, lang, model_name):
    try:
        from faster_whisper import WhisperModel
        model = WhisperModel(model_name, compute_type="int8")
        segs, _ = model.transcribe(pcm16k(audio), language=lang, word_timestamps=True)
        return [{"text": w.word.strip(), "start": w.start, "end": w.end}
                for s in segs for w in (s.words or [])]
    except ImportError:
        pass
    import whisper  # openai-whisper
    model = whisper.load_model(model_name)
    res = model.transcribe(pcm16k(audio), language=lang, word_timestamps=True)
    return [{"text": w["word"].strip(), "start": w["start"], "end": w["end"]}
            for s in res["segments"] for w in s.get("words", [])]


def romanize(text):
    if not re.search(r"[\u0900-\u097F]", text):
        return text
    try:
        from indic_transliteration import sanscript
        from indic_transliteration.sanscript import transliterate
        return transliterate(text, sanscript.DEVANAGARI, sanscript.HK)
    except ImportError:
        return text


def match(script_words, asr_words):
    a = [norm(w["text"]) for w in script_words]
    b = [norm(romanize(w["text"])) for w in asr_words]
    n, m = len(a), len(b)
    # Needleman-Wunsch style DP on fuzzy similarity.
    gap = -0.4
    score = [[0.0] * (m + 1) for _ in range(n + 1)]
    back = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        score[i][0], back[i][0] = i * gap, 1
    for j in range(1, m + 1):
        score[0][j], back[0][j] = j * gap, 2
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            sim = difflib.SequenceMatcher(None, a[i - 1], b[j - 1]).ratio()
            opts = (score[i - 1][j - 1] + (sim * 2 - 1), score[i - 1][j] + gap,
                    score[i][j - 1] + gap)
            k = max(range(3), key=lambda x: opts[x])
            score[i][j], back[i][j] = opts[k], k
    pairs, i, j = {}, n, m
    while i > 0 and j > 0:
        k = back[i][j]
        if k == 0:
            pairs[i - 1] = j - 1
            i, j = i - 1, j - 1
        elif k == 1:
            i -= 1
        else:
            j -= 1
    out = []
    for idx, w in enumerate(script_words):
        if idx in pairs:
            aw = asr_words[pairs[idx]]
            out.append({**w, "start": aw["start"], "end": aw["end"]})
        else:
            out.append({**w, "start": None, "end": None})
    # interpolate the gaps
    known = [k for k, w in enumerate(out) if w["start"] is not None]
    if not known:
        raise RuntimeError("no script words matched the transcript")
    for k, w in enumerate(out):
        if w["start"] is not None:
            continue
        prev = max([x for x in known if x < k], default=None)
        nxt = min([x for x in known if x > k], default=None)
        t0 = out[prev]["end"] if prev is not None else 0.0
        t1 = out[nxt]["start"] if nxt is not None else out[prev]["end"] + 0.4
        lo = prev if prev is not None else -1
        hi = nxt if nxt is not None else len(out)
        frac0 = (k - lo - 1) / (hi - lo - 1)
        frac1 = (k - lo) / (hi - lo - 1)
        w["start"] = t0 + (t1 - t0) * frac0
        w["end"] = t0 + (t1 - t0) * frac1
    for w in out:
        w["start"], w["end"] = round(w["start"], 3), round(w["end"], 3)
    return out, len(pairs) / max(1, len(script_words))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio", required=True)
    ap.add_argument("--script", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--engine", default="auto",
                    choices=["auto", "whisper", "proportional"])
    ap.add_argument("--lang", default="hi")
    ap.add_argument("--model", default="small")
    args = ap.parse_args()

    shots, words = parse_script(args.script)
    engine, quality = args.engine, None
    if engine in ("auto", "whisper"):
        try:
            asr = load_whisper_words(args.audio, args.lang, args.model)
            words_t, quality = match(words, asr)
            engine = "whisper"
        except Exception as exc:  # model missing, no network, etc.
            if args.engine == "whisper":
                raise
            print(f"[align] whisper unavailable ({exc}); using proportional",
                  file=sys.stderr)
            engine = "proportional"
    if engine == "proportional":
        words_t = proportional(words, args.audio)

    data = {"engine": engine, "match_rate": quality,
            "duration": audio_duration(args.audio), "words": words_t}
    with open(args.out, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    msg = f"[align] {len(words_t)} words via {engine}"
    if quality is not None:
        msg += f", {quality:.0%} matched to transcript"
    print(msg)


if __name__ == "__main__":
    main()

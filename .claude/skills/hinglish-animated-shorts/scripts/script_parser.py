"""Parse a shot script (script.md) into shots and words.

Format: one shot per line, an optional [S01 key=value ...] tag, then the
spoken Hinglish text. Lines starting with '#' or '>' are comments.

    [S01 motion=push_in] Ek khet tha... aur uske chaaro taraf
    [S02 motion=pan_left big="1000 RS"] *hathiyaar* wale sipahi.

*word* marks a word to highlight in yellow in the captions.
A line without a tag continues the previous shot.
"""
import re
import shlex

TAG_RE = re.compile(r"^\s*\[(S[\w-]+)([^\]]*)\]\s*(.*)$")


def parse_script(path):
    shots = []
    words = []
    with open(path, encoding="utf-8") as fh:
        for raw in fh:
            line = raw.strip()
            if not line or line.startswith("#") or line.startswith(">"):
                continue
            m = TAG_RE.match(line)
            if m:
                sid, opts, text = m.group(1), m.group(2), m.group(3)
                opt = {}
                for tok in shlex.split(opts):
                    if "=" in tok:
                        k, v = tok.split("=", 1)
                        opt[k.strip()] = v
                shots.append({"id": sid, "opts": opt, "first_word": len(words)})
            else:
                text = line
                if not shots:
                    shots.append({"id": "S01", "opts": {}, "first_word": 0})
            for tok in text.split():
                hl = tok.startswith("*") or tok.rstrip(".,!?:;\"'").endswith("*")
                clean = tok.replace("*", "")
                if clean:
                    words.append({"text": clean, "highlight": hl,
                                  "shot": shots[-1]["id"]})
    # drop shots that got no words (keep them visual-only is not supported)
    shots = [s for s in shots if s["first_word"] < len(words)]
    return shots, words


def norm(word):
    """Lowercase, strip punctuation, collapse doubled vowels for matching."""
    w = re.sub(r"[^a-z0-9]", "", word.lower())
    w = re.sub(r"(aa|ee|oo)", lambda m: m.group(0)[0], w)
    return w.replace("w", "v").replace("z", "j")

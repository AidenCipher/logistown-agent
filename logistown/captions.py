"""Word-chunk captions in the reference style: bold white, thick black outline, lower-centre."""
from .common import settings

def _ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

def build_ass(lines, durations, pause, out_path):
    s = settings()
    W, H, n = s["width"], s["height"], s["caption_words_per_chunk"]
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,{s["caption_font"]},{s["caption_size"]},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,7,3,2,80,80,{s.get("caption_margin_v", 440)},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    events, t0 = [], 0.0
    for text, dur in zip(lines, durations):
        words = text.split()
        chunks = [" ".join(words[i:i + n]) for i in range(0, len(words), n)]
        total = sum(len(c) for c in chunks) or 1
        t = t0
        for c in chunks:
            d = dur * len(c) / total
            events.append(f"Dialogue: 0,{_ts(t)},{_ts(t + d)},Cap,,0,0,0,,{c}")
            t += d
        t0 += dur + pause
    out_path.write_text(head + "\n".join(events) + "\n")

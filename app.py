#!/usr/bin/env python3
"""pypinyin-web - A web-based Chinese to Pinyin converter."""

from flask import Flask, render_template, request, jsonify
from pypinyin import pinyin, Style, lazy_pinyin

app = Flask(__name__)


def get_tone_color(tone: int) -> str:
    """Return a hex color for the given tone number (1-5, 5=neutral)."""
    colors = {
        1: "#E74C3C",  # red - first tone
        2: "#E67E22",  # orange - second tone
        3: "#27AE60",  # green - third tone
        4: "#2980B9",  # blue - fourth tone
        5: "#7F8C8D",  # gray - neutral/light tone
    }
    return colors.get(tone, "#7F8C8D")


def convert_hanzi_to_pinyin(text: str, fmt: str = "tone") -> dict:
    """Convert Chinese text to pinyin with tone marking.

    Args:
        text: Chinese characters to convert.
        fmt: Output format - 'tone' (accents), 'num' (numbers), 'none' (no tones).

    Returns:
        dict with keys: 'result' (plain text), 'segments' (list of {text, pinyin, tone}),
        'format', 'original'.
    """
    if not text or not text.strip():
        return {"result": "", "segments": [], "format": fmt, "original": text}

    style_map = {
        "tone": Style.TONE3,
        "num": Style.TONE3,
        "none": Style.NORMAL,
    }
    style = style_map.get(fmt, Style.TONE3)

    raw = pinyin(text, style=style, heteronym=True)

    segments = []
    pinyin_parts = []

    for i, char in enumerate(text):
        char_pinyins = raw[i]
        # pick the first reading for plain output
        first = char_pinyins[0]
        pinyin_parts.append(first)

        # detect tone number from the last digit in the pinyin string
        tone = 5
        if fmt == "num":
            # tone number is appended by TONE3 style
            # TONE3 produces things like "ni3", "hao3"
            if first and first[-1].isdigit():
                tone = int(first[-1])
        elif fmt == "tone":
            # find tone from raw pinyin (TONE3 yields trailing digit)
            for pyr in char_pinyins:
                if pyr and pyr[-1].isdigit():
                    tone = int(pyr[-1])
                    break
        elif fmt == "none":
            tone = 5

        # For tone display format, strip the trailing digit
        display_pinyin = first.rstrip("0123456789") if fmt == "tone" else first
        if fmt == "num" and display_pinyin[-1:].isdigit():
            pass  # keep the number
        elif fmt == "none":
            display_pinyin = first

        segments.append({
            "char": char,
            "pinyin": first.rstrip("0123456789") if fmt == "tone" else first,
            "tone": tone,
            "alternatives": char_pinyins,
            "display": display_pinyin,
        })

    if fmt == "tone":
        # remove trailing digits from the joined result
        result = " ".join(p.rstrip("0123456789") for p in pinyin_parts)
    else:
        result = " ".join(pinyin_parts)

    return {"result": result, "segments": segments, "format": fmt, "original": text}


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/convert", methods=["POST"])
def api_convert():
    data = request.get_json(silent=True) or {}
    text = data.get("text", "")
    fmt = data.get("format", "tone")
    if fmt not in ("tone", "num", "none"):
        fmt = "tone"
    result = convert_hanzi_to_pinyin(text, fmt)
    return jsonify(result)


@app.route("/api/health")
def api_health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

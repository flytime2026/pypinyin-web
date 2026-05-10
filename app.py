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
        "tone": Style.TONE,
        "num": Style.TONE3,
        "none": Style.NORMAL,
    }
    style = style_map.get(fmt, Style.TONE)

    # For tone format we need two passes: Style.TONE for display, Style.TONE3 for tone numbers
    if fmt == "tone":
        # Get accented pinyin for display
        accented = pinyin(text, style=Style.TONE, heteronym=True)
        # Get tone numbers from TONE3
        tone3 = pinyin(text, style=Style.TONE3, heteronym=True)
        segments = []
        parts = []
        for i, char in enumerate(text):
            accented_options = accented[i]
            tone3_options = tone3[i]
            first_accented = accented_options[0]
            first_tone3 = tone3_options[0]
            parts.append(first_accented)

            # Detect tone from trailing digit
            tone = 5
            if first_tone3 and first_tone3[-1].isdigit():
                tone = int(first_tone3[-1])

            segments.append({
                "char": char,
                "pinyin": first_accented,
                "tone": tone,
                "alternatives": accented_options,
                "display": first_accented,
            })
        result = " ".join(parts)
    else:
        raw = pinyin(text, style=style, heteronym=True)
        segments = []
        parts = []
        for i, char in enumerate(text):
            options = raw[i]
            first = options[0]
            parts.append(first)

            tone = 5
            if fmt == "num" and first and first[-1].isdigit():
                tone = int(first[-1])

            segments.append({
                "char": char,
                "pinyin": first,
                "tone": tone,
                "alternatives": options,
                "display": first,
            })
        result = " ".join(parts)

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

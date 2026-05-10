# pypinyin Web 🔤

A web-based Chinese-to-Pinyin converter built with **Flask** and the [pypinyin](https://github.com/mozillazg/python-pinyin) library. Features tone-colored highlighting, multiple output formats, and a companion Chrome extension.

---

## Screenshots

```
[ Screenshot Preview ]
┌──────────────────────────────────────┐
│  🖥  pypinyin Web                    │
│                                     │
│  [ Enter Chinese text…          ]   │
│                                     │
│  🎵 With Tones ▼  [Convert] [Clear] │
│                                     │
│  ┌──────────────────────────────┐   │
│  │  你 nǐ  好 hǎo  世 shì  界 jiè │   │
│  │  (red)  (green)  (blue) (blue)│   │
│  └──────────────────────────────┘   │
│                                     │
│  Tone Legend: ˉ ˊ ˇ ˋ              │
└──────────────────────────────────────┘
```

> _Replace this placeholder with an actual screenshot when ready._

---

## Features

- **Real-time conversion** — paste Chinese characters, get pinyin instantly
- **Tone color coding**:
  - 🟥 **1st tone** (ˉ) — red
  - 🟧 **2nd tone** (ˊ) — orange
  - 🟩 **3rd tone** (ˇ) — green
  - 🟦 **4th tone** (ˋ) — blue
  - ⬜ **Neutral tone** — gray
- **Multiple output formats**:
  - With tone marks: `nǐ hǎo`
  - With tone numbers: `ni3 hao3`
  - Without tones: `ni hao`
- **Multi-character support** — polyphonic characters are handled with the most common reading
- **One-click copy** — copy the result to your clipboard
- **Chrome extension** — convert selected text from any webpage

---

## Quick Start

### Prerequisites

- Python 3.8+
- pip

### Installation

```bash
# Clone or enter the project directory
cd pypinyin-web

# Install dependencies
pip install -r requirements.txt

# Alternative: install manually
pip install flask pypinyin
```

### Run the Server

```bash
python app.py
```

The server starts at **http://localhost:5000**.

---

## API Documentation

### `POST /api/convert`

Convert Chinese text to pinyin.

**Request Body:**

```json
{
    "text": "你好世界",
    "format": "tone"
}
```

**`format` options:**

| Value    | Description                | Example Output     |
|----------|----------------------------|--------------------|
| `tone`   | Pinyin with tone marks     | `nǐ hǎo shì jiè`   |
| `num`    | Pinyin with tone numbers   | `ni3 hao3 shi4 jie4` |
| `none`   | Pinyin without tones       | `ni hao shi jie`   |

**Response:**

```json
{
    "result": "nǐ hǎo shì jiè",
    "segments": [
        { "char": "你", "pinyin": "nǐ", "tone": 3, "display": "nǐ", "alternatives": ["nǐ"] },
        { "char": "好", "pinyin": "hǎo", "tone": 3, "display": "hǎo", "alternatives": ["hǎo", "hào"] },
        { "char": "世", "pinyin": "shì", "tone": 4, "display": "shì", "alternatives": ["shì"] },
        { "char": "界", "pinyin": "jiè", "tone": 4, "display": "jiè", "alternatives": ["jiè"] }
    ],
    "format": "tone",
    "original": "你好世界"
}
```

### `GET /api/health`

Health check endpoint.

```json
{ "status": "ok" }
```

---

## Chrome Extension

### Installation (Developer Mode)

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the `extension/` folder inside this project
5. The pypinyin icon should appear in your toolbar

### Usage

- Click the extension icon to open the popup
- Enter Chinese text or paste from anywhere
- Alternatively, right-click selected text on any page and choose **"Convert to Pinyin"**
- Result appears with tone-colored highlighting

> **Note:** The extension requires the pypinyin server to be running at `http://localhost:5000`.

---

## Project Structure

```
pypinyin-web/
├── app.py                  # Flask backend
├── requirements.txt        # Python dependencies
├── .gitignore
├── README.md
├── templates/
│   └── index.html          # Main web page
├── static/
│   ├── style.css           # Styles
│   └── app.js              # Frontend logic
└── extension/
    ├── manifest.json       # Chrome extension manifest (v3)
    ├── popup.html          # Extension popup UI
    ├── popup.js            # Extension popup logic
    ├── background.js       # Service worker (context menu)
    └── icon.png            # Extension icon
```

---

## Pricing 💰

| Edition    | Price  | Description                        |
|------------|--------|------------------------------------|
| Chrome Ext | $1.99  | Standalone Chrome extension        |
| Desktop    | $9.99  | Full desktop application + updates |

---

## Tech Stack

- **Backend:** Python, Flask
- **Pinyin Library:** [pypinyin](https://github.com/mozillazg/python-pinyin) by mozillazg
- **Frontend:** Vanilla HTML, CSS, JavaScript
- **Extension:** Chrome Manifest V3

---

## License

MIT License.

_This project is for educational and personal use. The pypinyin library (MIT) is used under its own license._

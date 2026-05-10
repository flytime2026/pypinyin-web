# pypinyin Web — Chinese Pinyin Converter

Online tool to convert Chinese characters to pinyin with tone color highlighting and multi-character disambiguation.

## Features

- **汉字→拼音**: Type Chinese, get pinyin instantly
- **声调颜色**: 1st tone (red), 2nd tone (orange), 3rd tone (green), 4th tone (blue)
- **多音字标注**: Disambiguates polyphonic characters
- **3 Output Formats**: Toned letters, numeric tones, no tones
- **Chrome Extension**: Right-click any selected text to convert

## Quick Start

```bash
pip install -r requirements.txt
python app.py
# Open http://localhost:5000
```

## Chrome Extension

1. Open `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" → select `extension/` folder
4. Select text on any page → right-click → "Convert to Pinyin"

## API

### POST /api/convert
```json
{"text": "你好世界"}
→ {"result": "nǐ hǎo shì jiè", "format": "marked"}
```

Query params: `format=marked|numeric|plain`

## Pricing
- Chrome Extension: **$1.99**
- Desktop Version: **$9.99** (offline + advanced features)

## License
MIT

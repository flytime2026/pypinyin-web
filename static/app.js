/* pypinyin Web - Frontend JavaScript */

const inputText = document.getElementById("input-text");
const convertBtn = document.getElementById("convert-btn");
const clearBtn = document.getElementById("clear-btn");
const formatSelect = document.getElementById("format-select");
const pinyinDisplay = document.getElementById("pinyin-display");
const pinyinText = document.getElementById("pinyin-text");
const copyBtn = document.getElementById("copy-btn");

/**
 * Convert Chinese text to pinyin via the backend API.
 */
async function convertText() {
    const text = inputText.value.trim();
    if (!text) {
        pinyinDisplay.innerHTML = '<span class="placeholder">Please enter Chinese characters first.</span>';
        pinyinText.classList.add("hidden");
        copyBtn.classList.add("hidden");
        return;
    }

    const format = formatSelect.value;

    try {
        const resp = await fetch("/api/convert", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, format }),
        });

        if (!resp.ok) {
            throw new Error(`Server error: ${resp.status}`);
        }

        const data = await resp.json();

        renderResult(data);
    } catch (err) {
        pinyinDisplay.innerHTML = `<span class="placeholder" style="color:#E74C3C">Error: ${err.message}</span>`;
        pinyinText.classList.add("hidden");
        copyBtn.classList.add("hidden");
    }
}

/**
 * Render the pinyin result with tone-colored segments.
 */
function renderResult(data) {
    const { segments, result } = data;

    if (!segments || segments.length === 0) {
        pinyinDisplay.innerHTML = '<span class="placeholder">No Chinese characters found.</span>';
        pinyinText.classList.add("hidden");
        copyBtn.classList.add("hidden");
        return;
    }

    // Build colored HTML display (segment view)
    let html = "";
    let plainSegments = [];

    for (const seg of segments) {
        if (seg.char.trim() === "" || /^[\s,.!?;:()""''《》【】\-—…～·]+$/.test(seg.char)) {
            // Punctuation or whitespace - display as-is
            html += `<span class="pinyin-segment">
                <span class="char">&nbsp;</span>
                <span class="pinyin" style="color:var(--text-light)">${escapeHtml(seg.char)}</span>
            </span>`;
            plainSegments.push(seg.char);
            continue;
        }

        const toneColor = getToneColor(seg.tone);
        const pinyinText_ = seg.display || seg.pinyin;

        html += `<span class="pinyin-segment">
            <span class="char">${escapeHtml(seg.char)}</span>
            <span class="pinyin" style="color:${toneColor}">${escapeHtml(pinyinText_)}</span>
        </span>`;

        plainSegments.push(seg.char);
    }

    pinyinDisplay.innerHTML = html;

    // Show plain text version
    pinyinText.textContent = result;
    pinyinText.classList.remove("hidden");

    // Show copy button
    copyBtn.classList.remove("hidden");
}

/**
 * Map tone number to its color.
 */
function getToneColor(tone) {
    const colors = {
        1: "#E74C3C",  // red
        2: "#E67E22",  // orange
        3: "#27AE60",  // green
        4: "#2980B9",  // blue
    };
    return colors[tone] || "#7F8C8D";
}

/**
 * Escape HTML special characters.
 */
function escapeHtml(str) {
    const div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

/**
 * Copy result text to clipboard.
 */
async function copyResult() {
    const text = pinyinText.textContent;
    if (!text) return;

    try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = "✅ Copied!";
        setTimeout(() => {
            copyBtn.textContent = "📋 Copy Result";
        }, 2000);
    } catch {
        // Fallback
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        copyBtn.textContent = "✅ Copied!";
        setTimeout(() => {
            copyBtn.textContent = "📋 Copy Result";
        }, 2000);
    }
}

// --- Event listeners ---

convertBtn.addEventListener("click", convertText);

clearBtn.addEventListener("click", () => {
    inputText.value = "";
    pinyinDisplay.innerHTML = '<span class="placeholder">Converted pinyin will appear here...</span>';
    pinyinText.classList.add("hidden");
    copyBtn.classList.add("hidden");
    inputText.focus();
});

copyBtn.addEventListener("click", copyResult);

// Auto-convert on Ctrl+Enter
inputText.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        convertText();
    }
});

// Auto-convert on load if ?text= query param
const urlParams = new URLSearchParams(window.location.search);
const initialText = urlParams.get('text');
if (initialText) {
  inputText.value = initialText;
  setTimeout(convertText, 500);
}

// Also auto-convert when format changes (if there's input)
formatSelect.addEventListener("change", () => {
    if (inputText.value.trim()) {
        convertText();
    }
});

/* pypinyin Chrome Extension - Popup Script */

const input = document.getElementById("input");
const output = document.getElementById("output");
const formatSelect = document.getElementById("format");
const convertBtn = document.getElementById("convert");

const API_URL = "http://localhost:5000/api/convert";

async function convertText() {
    const text = input.value.trim();
    if (!text) {
        output.innerHTML = '<span class="placeholder">Please enter Chinese characters.</span>';
        return;
    }

    const format = formatSelect.value;

    try {
        const resp = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, format }),
        });

        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

        const data = await resp.json();
        renderResult(data);
    } catch (err) {
        output.innerHTML = `<span class="status-err">Error: ${err.message}. Is the pypinyin server running?</span>`;
    }
}

function renderResult(data) {
    const { segments } = data;
    if (!segments || segments.length === 0) {
        output.innerHTML = '<span class="placeholder">No Chinese characters found.</span>';
        return;
    }

    const toneColors = { 1: "#E74C3C", 2: "#E67E22", 3: "#27AE60", 4: "#2980B9" };

    let html = "";
    for (const seg of segments) {
        const color = toneColors[seg.tone] || "#7F8C8D";
        const py = seg.display || seg.pinyin;
        html += `<span class="pinyin-word">
            <span class="char">${escapeHtml(seg.char)}</span>
            <span class="py" style="color:${color}">${escapeHtml(py)}</span>
        </span>`;
    }

    output.innerHTML = html;
}

function escapeHtml(str) {
    const d = document.createElement("div");
    d.appendChild(document.createTextNode(str));
    return d.innerHTML;
}

convertBtn.addEventListener("click", convertText);

input.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        convertText();
    }
});

// Auto-focus input
input.focus();

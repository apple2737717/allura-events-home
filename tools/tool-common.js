// Shared helpers for the tool pages (loaded before each tool's own script).
const $ = id => document.getElementById(id);
const num = id => { const v = parseFloat(String($(id).value).replace(/[,\s$%€£]/g, "")); return Number.isFinite(v) ? v : 0; };
const money = v => Number.isFinite(v)
  ? v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: Math.abs(v) < 100 ? 2 : 0 })
  : "–";
const pct = v => Number.isFinite(v) ? v.toLocaleString("en-US", { maximumFractionDigits: 2 }) + "%" : "–";
const times = v => Number.isFinite(v) ? v.toLocaleString("en-US", { maximumFractionDigits: 2 }) + "×" : "–";
const count = v => Number.isFinite(v) ? Math.ceil(v).toLocaleString("en-US") : "–";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Run fn now and whenever any of the inputs change
const bind = (ids, fn) => { ids.forEach(id => { $(id).addEventListener("input", fn); $(id).addEventListener("change", fn); }); fn(); };

// Verdict line: kind is "good", "bad" or "" (neutral)
const verdict = (id, kind, text) => { const el = $(id); el.className = "verdict" + (kind ? " " + kind : ""); el.textContent = text; };

// Copy text to the clipboard with button feedback
async function copyText(btn, text) {
  const label = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = "Copied ✓"; }
  catch { btn.textContent = "Select & copy"; }
  setTimeout(() => btn.textContent = label, 1600);
}

// Character counters for any input/textarea with data-max: shows "n/max", red when over
function initCounters(root = document) {
  root.querySelectorAll("[data-max]").forEach(el => {
    if (el._counter) return;
    const c = document.createElement("span");
    c.className = "counter";
    el.insertAdjacentElement("afterend", c);
    el._counter = c;
    const update = () => {
      const n = el.value.length, max = +el.dataset.max;
      c.textContent = `${n}/${max}`;
      c.classList.toggle("over", n > max);
    };
    el.addEventListener("input", update);
    update();
  });
}

// Segmented toggle: <div class="seg" data-target="name"><button data-value="a">…</button>…</div>
// Sets data-<name>="value" on <body>, which CSS uses to show/hide panels; calls onChange(value).
function initSeg(el, onChange) {
  const name = el.dataset.target;
  const set = v => {
    el.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.value === v)));
    document.body.dataset[name] = v;
    onChange?.(v);
  };
  el.addEventListener("click", e => { const b = e.target.closest("button[data-value]"); if (b) set(b.dataset.value); });
  set(el.querySelector("button").dataset.value);
}

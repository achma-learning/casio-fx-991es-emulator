"use strict";
const $ = (id) => document.getElementById(id);
const { evaluate, format, exact, quadratic, table } = window.FX;
const entry = $("entry");
const state = { unit: "Deg", Ans: 0, M: 0 };
let last = null;   // last result, kept for the exact/decimal key
let showExact = true;
let done = false;  // a result is shown: the next key starts a new calculation

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

// [label, text to insert or action, spoken name]
const FUNCTION_KEYS = [
  ["sin", "sin("], ["cos", "cos("], ["tan", "tan("], ["ln", "ln("], ["log", "log("], ["logₐ", "log(;", "logarithme de base a"],
  ["sin⁻¹", "sin⁻¹(", "arc sinus"], ["cos⁻¹", "cos⁻¹(", "arc cosinus"], ["tan⁻¹", "tan⁻¹(", "arc tangente"], ["sinh", "sinh("], ["cosh", "cosh("], ["tanh", "tanh("],
  ["x²", "²", "au carré"], ["x³", "³", "au cube"], ["xʸ", "^", "puissance"], ["x⁻¹", "⁻¹", "inverse"], ["√", "√(", "racine carrée"], ["∛", "∛(", "racine cubique"],
  ["n!", "!", "factorielle"], ["nPr", "P", "arrangements"], ["nCr", "C", "combinaisons"], ["%", "%", "pour cent"], ["|x|", "abs(", "valeur absolue"], ["S⇔D", toggleExact, "forme exacte ou décimale"],
  ["M+", () => remember(1), "ajouter à la mémoire"], ["M−", () => remember(-1), "retirer de la mémoire"], ["M", "M", "mémoire"], ["MC", clearMemory, "vider la mémoire"], ["π", "π", "pi"], ["e", "e"],
];
const DIGIT_KEYS = [
  ["7"], ["8"], ["9"], ["DEL", erase, "effacer un caractère"], ["AC", clear, "tout effacer"],
  ["4"], ["5"], ["6"], ["×", "×", "fois"], ["÷", "÷", "divisé par"],
  ["1"], ["2"], ["3"], ["+", "+", "plus"], ["−", "−", "moins"],
  ["0"], ["."], ["(", "(", "parenthèse ouvrante"], [")", ")", "parenthèse fermante"], ["Ans", "Ans", "dernier résultat"],
  ["×10ˣ", "×10^", "fois dix puissance"], [";", ";", "point-virgule"], ["=", calculate, "égal"],
];
const CONTINUES = /^[+−×÷²³⁻^!%PC]/; // keys that go on from the last result

function insert(text) {
  if (done) {
    entry.value = CONTINUES.test(text) ? "Ans" : "";
    entry.setSelectionRange(entry.value.length, entry.value.length);
    done = false;
  }
  entry.setRangeText(text, entry.selectionStart, entry.selectionEnd, "end");
  if (text === "log(;") entry.setSelectionRange(entry.selectionEnd - 1, entry.selectionEnd - 1);
}

function erase() {
  done = false;
  const { selectionStart: a, selectionEnd: b } = entry;
  // A whole function name goes at once: "sin⁻¹(" or "Ans"
  const word = /(?:(?:sin|cos|tan)h?⁻¹\(|(?:sin|cos|tan)h?\(|(?:log|ln|abs|√|∛)\(|Ans|⁻¹|.)$/u.exec(entry.value.slice(0, a));
  if (a !== b) entry.setRangeText("", a, b, "end");
  else if (word) entry.setRangeText("", a - word[0].length, a, "end");
}

function clear() {
  entry.value = "";
  last = null;
  done = false;
  $("result").textContent = "0";
}

// Name each error in French; the engine keeps the calculator's own names.
const explain = (e) => ({ "Math ERROR": "Math ERROR : calcul impossible", "Syntax ERROR": "Syntax ERROR : vérifiez l'écriture" })[e.message] || "Erreur";

function both(v) {
  const e = exact(v);
  return e ? `${e} = ${format(v)}` : format(v);
}
function showResult() {
  $("result").textContent = (showExact && exact(last)) || format(last);
}
function toggleExact() {
  if (last === null) return;
  showExact = !showExact;
  showResult();
}

// Returns true when the entry has a value, now in "last" and Ans.
function run() {
  const text = entry.value.trim();
  if (!text) return false;
  try { last = evaluate(text, state); } catch (e) {
    last = null;
    done = false;
    $("result").textContent = explain(e);
    return false;
  }
  state.Ans = last;
  showExact = true;
  done = true;
  showResult();
  return true;
}
function calculate() {
  const text = entry.value.trim();
  if (!run()) return;
  $("no-history").hidden = true;
  const value = both(last);
  const button = el("button", { type: "button" }, el("span", { textContent: text }), el("strong", { textContent: `= ${value}` }));
  button.addEventListener("click", () => { entry.value = text; done = false; entry.focus(); });
  $("history").prepend(el("li", {}, button));
  while ($("history").children.length > 20) $("history").lastChild.remove();
}

function showMemory() { $("memory-shown").hidden = state.M === 0; }
function remember(sign) {
  if (!run()) return;
  try { state.M = evaluate(sign > 0 ? "M+Ans" : "M−Ans", state); } catch (e) { $("result").textContent = explain(e); }
  showMemory();
}
function clearMemory() { state.M = 0; showMemory(); }

function setUnit(unit) {
  state.unit = unit;
  $("unit-shown").textContent = unit;
  for (const b of document.querySelectorAll("[data-unit]")) b.setAttribute("aria-pressed", String(b.dataset.unit === unit));
}

function addKeys(box, keys) {
  for (const [label, action = label, name] of keys) {
    const b = el("button", { type: "button", textContent: label });
    if (name) b.setAttribute("aria-label", name);
    if (label === "=") b.className = "equal";
    if (label === "DEL" || label === "AC") b.className = "clear";
    b.addEventListener("mousedown", (e) => e.preventDefault()); // keeps the cursor in the calculation
    b.addEventListener("click", () => (typeof action === "string" ? insert(action) : action()));
    box.append(b);
  }
}

const TYPED = { "*": "×", "/": "÷", "-": "−" };
entry.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Enter") calculate();
  else if (e.key === "Escape") clear();
  else if (e.key === "Backspace") erase();
  else if (e.key.length === 1 && (done || TYPED[e.key])) insert(TYPED[e.key] || e.key);
  else { if (e.key.startsWith("Arrow")) done = false; return; }
  e.preventDefault();
});
entry.addEventListener("input", () => { done = false; });
entry.addEventListener("click", () => { done = false; });

const field = (form, name) => evaluate(form.elements[name].value, state);

// A real solution. When it has no simple exact form, write it as (−b ± √Δ)/2a.
function withRoot(a, b, delta, x, k) {
  const root = exact(Math.sqrt(delta));
  if (exact(x) || Number.isInteger(x) || !Number.isInteger(a) || !Number.isInteger(b) || !root) return both(x);
  const s = Math.sign(a); // solutions are sorted: with a > 0, the first one takes the minus sign
  return `(${format(-b * s)} ${k ? "+" : "−"} ${root})/${format(2 * a * s)} = ${format(x)}`;
}

$("equation").addEventListener("submit", (e) => {
  e.preventDefault();
  const box = $("solutions");
  try {
    const [a, b, c] = ["a", "b", "c"].map((n) => field(e.target, n));
    const { delta, roots } = quadratic(a, b, c);
    const lines = roots.map(({ re, im }, k) => {
      const name = roots.length > 1 ? `x${"₁₂"[k]}` : "x₀";
      if (!im) return `${name} = ${withRoot(a, b, delta, re, k)}`;
      const part = (f) => {
        const size = f(Math.abs(im));
        const i = size === "1" ? "i" : size.includes("/") ? `(${size})i` : `${size}i`;
        return re ? `${f(re)} ${im < 0 ? "−" : "+"} ${i}` : `${im < 0 ? "−" : ""}${i}`;
      };
      const inExact = part((v) => exact(v) || format(v)), inDecimal = part(format);
      return `${name} = ${inExact}${inExact === inDecimal ? "" : ` = ${inDecimal}`}`;
    });
    const count = delta > 0 ? "deux solutions réelles" : delta === 0 ? "une solution double" : "deux solutions complexes conjuguées";
    box.replaceChildren(el("p", { textContent: `Δ = b² − 4ac = ${both(delta)} : ${count}` }), ...lines.map((t) => el("p", { textContent: t })));
  } catch (err) {
    box.textContent = e.target.elements.a.value.trim() === "0" ? "a doit être différent de 0." : explain(err);
  }
});

$("table").addEventListener("submit", (e) => {
  e.preventDefault();
  const box = $("values"), f = e.target;
  try {
    const rows = table(f.elements.f.value, field(f, "start"), field(f, "end"), field(f, "step"), state);
    box.replaceChildren(el("table", {},
      el("thead", {}, el("tr", {}, el("th", { scope: "col", textContent: "x" }), el("th", { scope: "col", textContent: "f(x)" }))),
      el("tbody", {}, ...rows.map(({ x, y }) => el("tr", {}, el("td", { textContent: format(x) }),
        el("td", { textContent: y === null ? "non définie" : format(y) }))))));
  } catch (err) {
    box.textContent = err.message === "Math ERROR" ? "Vérifiez début, fin et pas (30 lignes au plus)." : explain(err);
  }
});

addKeys($("functions"), FUNCTION_KEYS);
addKeys($("digits"), DIGIT_KEYS);
for (const b of document.querySelectorAll("[data-unit]")) b.addEventListener("click", () => setUnit(b.dataset.unit));
setUnit("Deg");
entry.focus({ preventScroll: true });

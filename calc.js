"use strict";
// Calculation engine. No page code here, so tests/calc.test.js can run it in Node.
// Rules follow "Calculation Priority Sequence" in the fx-991ES PLUS user's guide (manual/, page 75).
(() => {
  const fail = (kind) => { throw new Error(`${kind} ERROR`); };
  // 15 digits, like the calculator: hides binary noise such as sin(30°) = 0.49999999999999994.
  const round15 = (v) => Number(v.toPrecision(15));
  function check(v) {
    if (!Number.isFinite(v) || Math.abs(v) >= 1e100) fail("Math");
    return Math.abs(v) < 1e-99 ? 0 : v;
  }

  const QUARTER = { Deg: 90, Rad: Math.PI / 2, Gra: 100 };
  function trig(name, v, unit) {
    const turns = v / QUARTER[unit];
    const n = Math.round(turns);
    // Exact at multiples of a quarter turn: sin(π) must be 0, and tan(90°) an error.
    if (n !== 0 && Math.abs(turns - n) <= 4e-15 * Math.abs(turns)) {
      const sin = [0, 1, 0, -1][((n % 4) + 4) % 4], cos = [1, 0, -1, 0][((n % 4) + 4) % 4];
      if (name === "tan") return cos === 0 ? fail("Math") : 0;
      return name === "sin" ? sin : cos;
    }
    return Math[name](unit === "Rad" ? v : (turns % 4) * (Math.PI / 2));
  }

  const FUNCTIONS = {
    sin: (v, u) => trig("sin", v, u), cos: (v, u) => trig("cos", v, u), tan: (v, u) => trig("tan", v, u),
    asin: (v, u) => Math.asin(v) / (Math.PI / 2) * QUARTER[u],
    acos: (v, u) => Math.acos(v) / (Math.PI / 2) * QUARTER[u],
    atan: (v, u) => Math.atan(v) / (Math.PI / 2) * QUARTER[u],
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, asinh: Math.asinh, acosh: Math.acosh, atanh: Math.atanh,
    ln: Math.log, log: Math.log10, abs: Math.abs, "√": Math.sqrt, "∛": Math.cbrt,
  };
  const ALIAS = { sqrt: "√", cbrt: "∛", pi: "π", "*": "×", "/": "÷", "-": "−" };

  const whole = (v) => (Number.isInteger(v) && v >= 0 ? v : fail("Math"));
  function factorial(n) {
    if (whole(n) > 69) fail("Math");
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }
  function arrange(n, r, ordered) {
    if (whole(r) > whole(n) || n >= 1e10) fail("Math");
    const k = ordered ? r : Math.min(r, n - r);
    let v = 1;
    for (let i = 0; i < k; i++) v = check(ordered ? v * (n - i) : Math.round((v * (n - i)) / (i + 1)));
    return v;
  }
  function power(a, b) {
    if (a === 0 && b <= 0) fail("Math");
    if (a < 0 && !Number.isInteger(b)) { // odd roots of negatives: (−8)^(1÷3) = −2
      const k = Math.round(1 / b);
      if (Math.abs(1 / b - k) < 1e-12 && k % 2 !== 0) return -((-a) ** b);
    }
    return a ** b;
  }

  // Token: number (dot or comma) | inverse function "sin⁻¹" | word | P or C | any single symbol
  const TOKEN = /\s*(?:(\d+(?:[.,]\d*)?|[.,]\d+)|((?:sin|cos|tan)h?⁻¹)|(a?(?:sin|cos|tan)h?|sqrt|cbrt|log|ln|abs|Ans|pi)|(\S))/y;
  function tokenize(text) {
    const tokens = [];
    TOKEN.lastIndex = 0;
    const end = text.trimEnd().length;
    while (TOKEN.lastIndex < end) {
      const m = TOKEN.exec(text);
      if (m[1]) tokens.push(Number(m[1].replace(",", ".")));
      else {
        const t = m[2] ? `a${m[2].slice(0, -2)}` : m[3] || m[4];
        tokens.push(ALIAS[t] || t);
      }
    }
    return tokens;
  }

  // settings: { unit: "Deg" | "Rad" | "Gra", Ans, M, x }
  function evaluate(text, settings = {}) {
    const { unit = "Deg" } = settings;
    const values = { π: Math.PI, e: Math.E, Ans: settings.Ans ?? 0, M: settings.M ?? 0, x: settings.x };
    const tokens = tokenize(text);
    let i = 0;
    const take = (...wanted) => (wanted.includes(tokens[i]) ? tokens[i++] : undefined);
    const close = () => { if (!take(")") && i < tokens.length) fail("Syntax"); }; // a final ")" can be left out

    function primary() {
      const t = tokens[i++];
      if (typeof t === "number") return t;
      if (t === "(") { const v = sum(); close(); return v; }
      if (Object.hasOwn(values, t ?? "")) return values[t] ?? fail("Syntax");
      if (!Object.hasOwn(FUNCTIONS, t ?? "")) fail("Syntax");
      if (!take("(")) return t === "√" || t === "∛" ? check(FUNCTIONS[t](primary())) : fail("Syntax");
      let v = sum();
      if (t === "log" && take(";")) { // log(base ; value)
        const base = v;
        v = sum();
        close();
        return round15(check(Math.log(v) / Math.log(base)));
      }
      close();
      return round15(check(FUNCTIONS[t](v, unit)));
    }
    function postfix() {
      let v = primary();
      for (;;) {
        const t = take("²", "³", "⁻", "!", "%", "^");
        if (!t) return v;
        if (t === "²") v **= 2;
        else if (t === "³") v **= 3;
        else if (t === "⁻") { if (!take("¹")) fail("Syntax"); v = 1 / v; }
        else if (t === "!") v = factorial(v);
        else if (t === "%") v /= 100;
        else v = power(v, take("−") ? -primary() : primary());
        v = check(v);
      }
    }
    const negative = () => (take("−") ? -negative() : take("+") ? negative() : postfix());
    function implied() { // 2π, 3(1+2): comes before × and ÷, so 6÷2(1+2) = 1
      let v = negative();
      while (tokens[i] === "(" || Object.hasOwn(values, tokens[i] ?? "") || Object.hasOwn(FUNCTIONS, tokens[i] ?? "")) v = check(v * postfix());
      return v;
    }
    function choose() {
      let v = implied(), t;
      while ((t = take("P", "C"))) v = arrange(v, implied(), t === "P");
      return v;
    }
    function product() {
      let v = choose(), t;
      while ((t = take("×", "÷"))) v = check(t === "×" ? v * choose() : v / choose());
      return v;
    }
    function sum() {
      let v = product(), t;
      while ((t = take("+", "−"))) {
        const b = product();
        const r = check(t === "+" ? v + b : v - b);
        v = Math.abs(r) < 1e-15 * Math.abs(v) ? 0 : r; // 0.1 × 3 − 0.3 is 0
      }
      return v;
    }
    const v = sum();
    if (i < tokens.length) fail("Syntax");
    return round15(v);
  }

  // Ten digits, with a power of ten outside 1e-9 to 1e10 ("Norm 2").
  function format(v) {
    const r = Number(v.toPrecision(10));
    const size = Math.abs(r);
    if (r === 0) return "0";
    if (size >= 1e10 || size < 1e-9) {
      const [m, p] = r.toExponential().split("e");
      return `${m}×10^${Number(p)}`.replaceAll("-", "−");
    }
    const digits = Math.min(20, Math.max(0, 9 - Math.floor(Math.log10(size))));
    const s = r.toFixed(digits);
    return (s.includes(".") ? s.replace(/\.?0+$/, "") : s).replace("-", "−");
  }

  // v as [p, q] with a small q, or null. The limit on q keeps chance matches very unlikely.
  function fraction(v) {
    const max = Math.min(9999, Math.sqrt(1e7 / Math.abs(v)));
    let [p0, q0, p1, q1, rest] = [0, 1, 1, 0, v];
    for (let n = 0; n < 30; n++) { // continued fraction
      const a = Math.floor(rest);
      [p0, q0, p1, q1] = [p1, q1, a * p1 + p0, a * q1 + q0];
      if (q1 > max) return null;
      if (Math.abs(v - p1 / q1) <= 1e-13 * Math.abs(v)) return [p1, q1];
      rest = 1 / (rest - a);
    }
    return null;
  }
  const over = (top, q) => (q === 1 ? top : `${top}/${q}`);
  const times = (n, symbol) => (n === 1 ? symbol : `${n}${symbol}`);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  // Exact form of a result (3/4, π/6, √3/2), or null when there is none to show.
  function exact(v) {
    if (v === 0 || Number.isInteger(v)) return null;
    if (v < 0) { const s = exact(-v); return s && `−${s}`; }
    let f = fraction(v);
    if (f) return over(String(f[0]), f[1]);
    f = fraction(v / Math.PI);
    if (f) return over(times(f[0], "π"), f[1]);
    f = fraction(v * v); // v = √(p/q) = √(pq)/q
    if (!f) return null;
    let out = 1, inside = f[0] * f[1];
    if (inside > 1e9) return null;
    for (let d = 2; d * d <= inside; d++) while (inside % (d * d) === 0) { inside /= d * d; out *= d; }
    if (inside >= 1000) return null;
    const g = gcd(out, f[1]);
    return over(times(out / g, `√${inside}`), f[1] / g);
  }

  // Solutions of ax² + bx + c = 0: { delta, roots: [{ re, im }] }
  function quadratic(a, b, c) {
    if (a === 0) fail("Math");
    let delta = check(b * b - 4 * a * c);
    if (Math.abs(delta) < 1e-14 * Math.max(b * b, Math.abs(4 * a * c))) delta = 0;
    delta = round15(delta);
    const root = (re, im = 0) => ({ re: round15(re) || 0, im: round15(im) });
    if (delta === 0) return { delta, roots: [root(-b / (2 * a))] };
    if (delta < 0) {
      const im = Math.sqrt(-delta) / Math.abs(2 * a);
      return { delta, roots: [root(-b / (2 * a), im), root(-b / (2 * a), -im)] };
    }
    const q = -(b + (b < 0 ? -1 : 1) * Math.sqrt(delta)) / 2; // avoids subtracting close numbers
    return { delta, roots: [q / a, c / q].sort((m, n) => m - n).map((v) => root(v)) };
  }

  // Table of f(x). At most 30 lines, like the calculator.
  function table(text, start, end, step, settings) {
    const n = Math.floor((end - start) / step + 1e-9) + 1;
    if (!(step > 0) || !(n >= 1) || n > 30) fail("Math");
    return Array.from({ length: n }, (_, k) => {
      const x = round15(start + k * step);
      try { return { x, y: evaluate(text, { ...settings, x }) }; } catch (e) {
        if (e.message === "Syntax ERROR") throw e;
        return { x, y: null };
      }
    });
  }

  globalThis.FX = { evaluate, format, exact, quadratic, table };
})();

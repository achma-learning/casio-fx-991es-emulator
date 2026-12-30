# casio-fx-991es-emulator — AI Context File
_Last synced: 2026-12-30 @ 8a47b74_

## 1. What This Is (Plain English)
- **In one sentence:** a free scientific calculator that opens in a web browser and calculates like a Casio fx-991ES PLUS, with the Casio manuals next to it.
- **Why it exists:** students need a good calculator for maths. Casio's emulator is old, Windows only and paid; the owner wants something that works right away, Linux included (`plan.txt`).
- **Who uses it:** public, mostly students. The `achma-learning/bac` site links here.
- **Vibe:** small personal project. No framework, no build, no dependencies.

The repo is a fork of `kishyassin/casio-fx-991es-emulator`, which only held Casio's Windows installer. Those files are still here, next to the web calculator, but the web calculator does not use them.

## 2. How To Run It
- **Setup once:** nothing to install.
- **Run dev:** open `index.html` in a browser (double-click works).
- **Test:** `node --test tests/calc.test.js` (checked with Node 22).
- **Build / deploy:** no build. Every path is relative, so GitHub Pages can serve the repo root. Pages was off on 2026-12-30.
- **Required env vars:** none.

## 3. Tech Stack
- **Language + runtime:** plain HTML, CSS and JavaScript, in the browser. Node only for the tests.
- **Framework / key libraries:** none.
- **What kind of project:** static website.
- **External services:** none. The page makes no network request; it only links to casio.com.

## 4. Code Map (The Important Files Only)
- `index.html` — **open this first.** The page: calculator, equation solver, table of values, list of manuals. In French.
- `calc.js` — the engine: reads the text of a calculation and returns a number. Never touches the page. Exposes `FX`.
- `app.js` — keys, keyboard, history, memory, forms. Calls `FX`.
- `style.css` — light and dark colours, phone layout.
- `tests/calc.test.js` — engine tests. The "manual examples" come from the Casio guide.
- `doc/versions.md` — names of the calculators and emulators, and what the C adds.
- `manual/` — 16 PDF files. Names can mislead, see §6.
- `plan.txt` — the owner's notes and links. Theirs: do not rewrite.
- `doc/how-it-works.md` — study of the Casio v4.00 `.exe`: its parts, the nX-U8/100 processor, the memory map.
- `doc/preview.png` — the README screenshot, a real capture of the page.
- `fx-991ES PLUS C Emulator Ver.4.00.*`, `original-zip/`, `doc/instructions.txt` — Casio's Windows software and the original fork's notes.

## 5. Rules For Editing This Code
- Keep it dependency-free, and working from `file://`: classic `<script>` tags, no ES modules, no `fetch`.
- Never use `eval` or `Function` on what the user types. Extend the parser in `calc.js`.
- A change in `calc.js` needs a test. When unsure of a rule, the manual decides (page 75, "Calculation Priority Sequence").
- Text shown on the page is in French. Code, comments and docs are in English.
- Put results in the page with `textContent` or `el()`, never `innerHTML`.
- Do not patch the `.exe`. For a real emulator that can be changed, use `devilAPI/casio-emu-rs` (GPL-3.0, no firmware included).
- Casio's software is copyrighted and its licence forbids redistribution (`License.rtf`, article 2.3, in Casio's v4 package). Do not promote it, repackage it, or publish an activation key or a way around activation. Link to Casio's own download.

## 6. Fragile Bits & Landmines
**Looks like a bug, but is on purpose**
- `6÷2(1+2)` is 1 and `1÷2π` is 1÷(2π): multiplication without a sign comes before ÷ (`implied()` in `calc.js`).
- `2^3^2` is 64: same-priority operations go left to right, as the manual says.
- `P` and `C` come after implied multiplication but before × and ÷ (`choose()`).
- `,` is a decimal comma, so `log` takes `;` between base and value: `log(2;16)`.
- A missing final `)` is accepted; a number right after `)` or π is a Syntax ERROR.

**Hard-won fixes**
- `round15()` hides binary noise. Without it, sin(30°) shows as 0.49999999999999994 internally and exact forms fail.
- `trig()` treats multiples of a quarter turn as exact. Without it, sin(π) is not 0 and tan(90°) gives a huge number instead of an error.
- `fraction()` lowers its limit on the denominator as the value grows. A fixed limit would invent exact forms for ordinary decimals; a test runs 20,000 of them.
- Exact forms are recognised from the decimal result, not computed symbolically. Sums such as √2+√3 stay decimal.
- The minus sign is U+2212 (−) in the engine; `TYPED` in `app.js` and `ALIAS` in `calc.js` convert the keyboard's `-`.
- `erase()` in `app.js` removes a whole function name. A new function key must be added to its pattern too.
- `mousedown` is cancelled on the keys so that the cursor stays in the calculation.

**Files that look removable or wrong**
- `.nojekyll` makes GitHub Pages serve the files as they are.
- `manual/` names: the "(1)" files are not copies. One is Portuguese (570ES/991ES PLUS), the other Spanish (115ES/991ES). `casio-fx-991es-user-guide.pdf` is Chinese.
- One real duplicate: `Casio-fx-570ES-PLUS-and-fx-991ES-PLUS-Users-Guide.pdf` and `casio-fx-570es-plus-fx-991es-plus-user-guide.pdf`. The page links to neither.
- "2013 manuel fx-ES PLUS Emulator Subscription" is the guide of version 5.00, made in 2020. The guide from 2013 is "fx-ES PLUS Emulator Ver.4".
- Renaming a manual breaks its link in `index.html`.
- `doc/instructions.txt` names an `emulator.exe` that does not exist.
- The Casio v4.00 installer is unsigned and was tampered with: the program it installs (`Data2.cab`) differs by 9 bytes from Casio's own copy (`Data1.cab`). See `doc/how-it-works.md` §6. The v5.00 installer on the Internet Archive is signed by Casio, and its hash matches the signature.

## 7. Current State
- **Focus:** the fx-991ES PLUS and PLUS C, first editions, and version 4.00 of the emulator. Version 5.00 (2nd editions) goes to a separate repository.
- **Last shipped:** the web calculator, the manuals, the study of the emulator and these docs.
- **Working on now:** stabilising. The owner has not yet confirmed that the web calculator works for them, so nothing is marked known good.
- **Next up:** turn on GitHub Pages; decide what to do with Casio's files; pick a licence for the new code.
- **Not there yet, compared with a fx-991ES PLUS:** statistics, matrices, vectors, complex mode, base-n, integrals and derivatives, cubic equations and systems. Also missing from the C: remainder, FACT, GCD, LCM, Π, INEQ, VERIFY, DIST, PreAns.
- **Look:** the owner prefers a layout close to the real calculator. The web page has its own layout. Draw keys in CSS; do not copy Casio's pictures or logo.

## 8. Update Protocol (Verbatim)
> **For the AI Assistant:** When asked to "Update CONTEXT.md":
> 1. Re-run Phase 0 — check for new or changed `CLAUDE.md` / `AGENTS.md` / `GEMINI.md` / `.github/` files, merge what's new, and re-run Phase 3 so each of them still points to `CONTEXT.md`.
> 2. Re-scan the tree, manifests, and `.github/workflows/` for drift.
> 3. Read our recent conversation for new decisions, fragile bits discovered, or shifted goals.
> 4. Refresh the `_Last synced_` line with today's date and current commit SHA.
> 5. Rewrite — do not append. One clean source of truth. Preserve still-true content, revise the rest.
> 6. Keep §1 and §2 in plain English. Keep the file under ~200 lines.

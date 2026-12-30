# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). There is no version yet, so [Semantic Versioning](https://semver.org/spec/v2.0.0.html) does not apply so far: past work is in dated sections.

**How to read this:**
- Newest first. Dates are commit dates. The whole history is here; search it (`Ctrl+F`) for an error message, a file name or a feature.
- `(8829229)` is a short SHA — `git show 8829229` to see the diff.
- Entries explain symptom + cause, not just "fixed."
- Last known-good commit: search for `✅`. The first hit from the top is the newest version or change that was checked and worked.

---

## [Unreleased]
_Changes since the last version._

### Added
- Web calculator (`index.html`, `calc.js`, `app.js`): works in any browser, offline, Linux included, because Casio's emulator is Windows only. `(17200e6)` ✅ verified (17200e6)
- Exact results (`√3/2`, `π/6`, `3/4`), history, memory, degrees, radians and grads. `(17200e6)`
- Quadratic equation solver with Δ and complex solutions, and a table of values for f(x). `(17200e6)`
- List of manuals on the page, with language and page count, because the file names do not tell. `(17200e6)`
- `tests/calc.test.js`: engine tests, including worked examples from the Casio guide. `(17200e6)`
- `doc/how-it-works.md`: how the version 4.00 emulator works inside, for students who want to learn from it. `(04fed04)`
- `manual/`: guides of the fx-991ES PLUS C (first edition, 2012) and of the version 4.00 emulator (2013): the ones for this exact model were missing. `(fc1fd99)`
- `doc/versions.md`: which fx-991ES is which, and the functions that only the C has. `(fc1fd99)`
- `CONTEXT.md`: what an AI assistant needs to know before editing. `(fb43563)`

### Changed
- `README.md`: now presents the web calculator and lists the manuals; Casio's emulator is linked at Casio. `(33732b7)`

### Removed
- `README.md`: steps to run the Windows installer with a shared activation key. It is paid software, so it is not coming back. `(33732b7)`

### Security
- `README.md`, `doc/how-it-works.md`: warn that the version 4.00 `.exe` installs a program with 9 changed bytes, not Casio's own. `(8a47b74)`

### Broken
- `fx-991ES PLUS C Emulator Ver.4.00.exe` is still in the repository, although changed and unsigned. Get the emulator from Casio instead. `(a61bade)`

---

## 2026-12-30 — release idea

### Changed
- `plan.txt`: note on what a first release could contain. `(4c6949e)`

---

## 2026-12-29 — the fork, manuals and plan

### Added
- `plan.txt`: goals (students, works right away, Debian and Fedora) and links to related projects. `(13be144, 805164e, 3e19183, 6085c3c, 957f895, bf639d8, 95d6852)`
- `original-zip/`: copies of the original project and of a fx-570VN PLUS emulator. `(2ff4d93)`
- `manual/`: guide of Casio's Windows emulator, in many languages. `(b3e4e9c)`
- `manual/`: fx-991ES PLUS C guide, and the "Learning Mathematics with ES PLUS" book. `(cc9403b, 38dc2e9)`
- `manual/`: ten more PDF files: guides for the ES and ES PLUS models, appendix, comparison, 2006-2007 catalogue. `(3b7d095)`

### Changed
- `Md2B5GGtFWHMa5Hl.pdf` renamed to `Casio-fx-570ES-PLUS-and-fx-991ES-PLUS-Users-Guide.pdf`, so its name says what it is. `(27504c6)`
- `README.md`: model, years (2013-2017) and version (4) of the emulator. `(51302f8, f34c212)`

### Broken
- `manual/` holds the same guide twice (`Casio-fx-570ES-PLUS-and-…` and `casio-fx-570es-plus-…`): uploaded again under another name. `(3b7d095)`

---

## 2025-01-01 — the original project, by kishyassin

- Project started: a README with the name and purpose. `(f73e1df)`

### Added
- Casio's Windows installer for the fx-991ES PLUS C emulator, version 4.00, with its `.ini` and `.bmp`. `(a61bade)`
- Installation notes in `README.md` and `doc/instructions.txt`, and a picture of the calculator. `(8829229)`

### Broken
- `doc/instructions.txt` says to run `emulator.exe`, a file that never existed here: the installer has another name. `(8829229)`

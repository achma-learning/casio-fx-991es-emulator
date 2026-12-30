# casio-fx-991es-emulator

> A free scientific calculator for students that works like a Casio fx-991ES PLUS, right in your browser.

**Quick start:** 1. [Download the ZIP](https://github.com/achma-learning/casio-fx-991es-emulator/archive/refs/heads/main.zip) and unzip it · 2. Open `index.html` · 3. The calculator is ready, even offline.

![The calculator showing 2√(3)÷4 = √3/2, with the history next to it](./doc/preview.png)

## What it is

A scientific calculator for maths students, with the manuals of the Casio fx-991ES PLUS next to it. It runs on Linux (Debian, Fedora and the rest), Windows, Mac and phones, with nothing to install and no key to enter.

It is written from scratch, and it follows the calculation rules printed in the Casio guide. So `6÷2(1+2)` gives **1**, as on the real one, not 9. The page is in French.

A physical calculator is still the one to have, but a digital one is a gem to own.

## Install & run

Any recent browser is enough. Download the ZIP above, or clone:

```bash
git clone https://github.com/achma-learning/casio-fx-991es-emulator.git
```

Then open `index.html` with a double-click. To run the tests (Node 22):

```bash
node --test tests/calc.test.js
```

## Usage

Type `sin(60)` and press <kbd>Enter</kbd>: the screen shows `√3/2`. Press **S⇔D** to see `0.8660254038`.

| To do this | Write |
|---|---|
| Powers and roots | `2^10`, `sqrt(2)`, `(−8)^(1/3)` |
| Logarithm in base 2 | `log(2;16)` |
| Arrangements, combinations | `10P4`, `10C4` |
| Use the last result | `Ans×2` |

Lower on the page:

- **Quadratic equations**, with Δ and complex solutions
- **Table of values** for a function f(x)

Not there yet: statistics, matrices, vectors, integrals and complex mode.

## Manuals

Not sure which model you have? See [which fx-991ES is which](./doc/versions.md): the **C** is the Canadian version and has more functions than the PLUS.

In French, on Casio's site: [fx-991ES PLUS C, online](https://support.casio.com/global/fr/calc/manual/fx-115ESPLUS_991ESPLUSC_fr/). For the fx-991ES PLUS: [PDF](https://www.casio.com/content/dam/casio/global/support/manuals/calculators/pdf/004-fr/f/fx-570ESPLUS_991ESPLUS_FR.pdf) or [online](https://support.casio.com/global/fr/calc/manual/fx-570ESPLUS_991ESPLUS_fr/). In this repository:

| Manual | Language | Pages |
|---|---|---|
| [fx-991ES PLUS C, 1st edition](<./manual/fx-991ES PLUS C - Users Guide (first edition, 2012).pdf>) | English | 59 |
| [fx-991ES PLUS C, 2nd edition](<./manual/2019 manuel fx-115ESPLUS_991ESPLUSC_EN.pdf>) | English | 106 |
| [fx-991ES PLUS, 2nd edition](<./manual/CASIO-fx-570ES-PLUS-fx-991ES-PLUS-fx-9910NG-PLUS-Users-Guide.pdf>) | English | 84 |
| [fx-991ES PLUS, 1st edition](<./manual/fx-570_991ES_PLUS_EN.pdf>) | English | 46 |
| [fx-991ES PLUS](<./manual/Casio-fx-570ES-PLUS-fx-991ES-PLUS-User-Guide (1).pdf>) | Portuguese | 48 |
| [fx-991ES](<./manual/casio-fx-115es-fx-991es-user-guide.pdf>) | English | 75 |
| [fx-991ES](<./manual/casio-fx-115es-fx-991es-user-guide (1).pdf>) | Spanish | 75 |
| [fx-991ES](<./manual/casio-fx-991es-user-guide.pdf>) | Chinese | 76 |
| [Learning Mathematics with ES PLUS](<./manual/learning-mathematics-with-es-plus-series-scientific-h6ufai7lbv.pdf>) (activity book) | English | 172 |
| [Casio's emulator, version 4.00](<./manual/fx-ES PLUS Emulator Ver.4 - Users Guide (2013).pdf>) | 20+ languages, with French | 182 |
| [Casio's emulator, version 5.00](<./manual/2013 manuel fx-ES PLUS Emulator Subscription.pdf>) | 20+ languages, with French | 92 |

The [`manual`](./manual) folder also has an appendix of examples, a comparison of models and a 2006-2007 catalogue.

## Casio's own emulator

Want the exact calculator on Windows? Get it from [Casio](https://edu.casio.com/intl/software/emulators/product/es_plus/), with a 90-day free trial. The version 4.00 installer in this repository comes from the [original project](https://github.com/kishyassin/casio-fx-991es-emulator) this one was forked from. It is Casio's paid software and needs a Casio licence. **It is not the original file:** someone changed 9 bytes of the program it installs ([details](./doc/how-it-works.md#6-is-this-file-authentic-no)).

## How does it work inside?

[How the emulator works](./doc/how-it-works.md) takes the version 4.00 `.exe` apart, from the file to the processor, with exercises.

## What's new

A calculator that runs in the browser, on any system. [Full changelog →](./CHANGELOG.md)

## Why I built this

I like the fx-991ES PLUS a lot, but its emulator is old software for Windows. I wanted something students can open and use without any trouble, on Linux too.

## License

No licence chosen yet for the code. The manuals and the Windows emulator belong to Casio. This project is not affiliated with Casio.

## See also

- [`CONTEXT.md`](./CONTEXT.md) — for AI assistants joining the project
- [`CHANGELOG.md`](./CHANGELOG.md) — what shipped when

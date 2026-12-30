# How the fx-991ES PLUS C emulator works

A study of `fx-991ES PLUS C Emulator Ver.4.00.exe`, from the file down to the processor.

**The one idea to keep:** the program contains no sine, no square root and no equation solver of its own. It imitates the calculator's *processor*, and that processor runs the calculator's own program. The maths is in that program, called the firmware.

**How this was done.** The installer was unpacked and its files were read, but never run. Only their structure was studied: file headers, imported and exported function names, resources and texts. The firmware was not extracted, the licence check was not studied, and nothing was modified. Hardware details come from the open-source project [casio-emu-rs](https://github.com/devilAPI/casio-emu-rs), and are marked **[C]**. Conclusions that are likely but not proven are marked **[?]**.

## 1. The box inside the box

```
fx-991ES PLUS C Emulator Ver.4.00.exe     14.2 MB, an InstallShield launcher
└── MSI package                           Windows installer database
    ├── Data1.cab                         41 files
    │   ├── fx_991es_plus_c_emulator.exe  the window and the menus
    │   ├── fxesplus_p16.dll              the look of this model
    │   ├── simu8.dll, simu8engine.dll    the processor
    │   ├── es03.ttf, es04.ttf            fonts that draw the keys
    │   ├── emulatorusersguide.pdf        the user's guide
    │   ├── license.rtf ... license.rtf21 the licence, in 22 files
    │   └── Microsoft libraries           MFC, C++ 2010, GDI+
    └── Data2.cab                         1 file: a changed copy of the window program (see section 6)
```

So the 14 MB file is mostly packaging. The calculator itself is the four files below.

## 2. Four parts, four jobs

```mermaid
flowchart LR
  You([You]) -->|click a key| EXE["fx-991ES PLUS C Emulator.exe<br>window, menus, key log"]
  EXE -->|where is each key?| P16["fxESPLUS_P16.dll<br>pictures and key positions"]
  EXE -->|write a key, read the screen| SIM["SimU8.dll<br>start, stop, reset, memory"]
  SIM --> ENG["SimU8engine.dll<br>executes instructions"]
  ENG -->|runs| FW[("Casio firmware")]
```

| File | Made by | What proves its job |
|---|---|---|
| `fx_991es_plus_c_emulator.exe` (1.3 MB) | Casio, 2013 | Menus such as *Pop-up Display*, *Capture Setting* and *KeyLog*. Imports 15 functions of `SimU8.dll` |
| `fxesplus_p16.dll` (2.6 MB) | Casio, 2013 | 202 pictures. Functions such as `GetKeyInfo` and `GetDisplayPosition` |
| `simu8.dll` (1.7 MB) | OKI Semiconductor, 2010 | `SimStart`, `SimStop`, `SimReset`, `ReadDataMemory`, `WriteCodeMemory` |
| `simu8engine.dll` (47 KB) | OKI Semiconductor, 2010 | `m_Execute`, `m_CheckInterrupt`, `instCalc`, `instShift` |

Two things are worth noticing.

- **The processor is the smallest part.** Imitating a CPU takes 47 KB. The pictures take fifty times more.
- **Casio did not write the simulator.** OKI, which designed the processor, did. `LoadHexFile`, `LogStart` and `ReadReg` are tools for engineers who develop a chip, reused here in a product for schools.

One design covers a whole family. Casio sells many ES PLUS models, and each one gets its own `_P` DLL: P16 for this one. Internal names in the installer still mention version 3.0 and the fx-300ES PLUS, so this package was adapted from an older one **[?]**.

## 3. The processor: nX-U8/100

A small 8-bit processor, made to live for years on a battery. **[C]**

| Part | Size | Role |
|---|---|---|
| R0 to R15 | 16 × 8 bits | working values, which can be paired for 16 bits |
| PC + CSR | 16 bits + segment | address of the next instruction |
| SP | 16 bits | the stack |
| LR | 16 bits | where to return after a function |
| EA | 16 bits | address of data being read in sequence |
| DSR | 8 bits | which 64 KB segment of data is read |
| PSW | 8 bits | flags: zero, carry, sign, interrupts allowed... |

Why segments? A 16-bit address reaches 2¹⁶ = 65,536 bytes, but the firmware takes 128 KB. The extra segment number chooses which half is seen.

### Memory map **[C]**

| Address | Size | Content |
|---|---|---|
| segments 0 and 1 | 128 KB | firmware (ROM) |
| `0x8000` | 3.5 KB | RAM: what you type, Ans, A to F, M, X, Y **[?]** |
| `0x8E00` | 3 bytes | key "mailbox", in the emulator only |
| `0xF000` | | chip controls: timer, interrupts, keyboard |
| `0xF800` | 512 bytes | the screen |

This page alone would not fit in 3.5 KB of RAM. With so little room, every byte counts: the guide limits a calculation to 99 bytes.

## 4. What happens when you press 1

1. You click. The EXE asks the P16 DLL which key is under the mouse.
2. The keys form a grid. Key `1` is at input line `0x01` and output line `0x01`; key `2` is at input `0x01` and output `0x02`. **[C]**
3. The EXE writes these two numbers in the mailbox at `0x8E00`. On a real calculator, the chip scans the wires of the grid instead. **[C]**
4. The firmware finds the key, adds it to the calculation in RAM, and draws a `1` in the screen memory.
5. The EXE reads the screen memory with `ReadDataMemory` and paints the dots in the window.

Between two keys, a real calculator stops its processor completely and a key press wakes it up. **[C]** That is how it lasts so long on one battery.

### Reading the screen by hand

The screen has 96 × 31 dots, plus one more line in memory for symbols such as **D**, **S** and **M** **[?]**. One bit is one dot, and each line takes 16 bytes. Line 0 is the first one in memory.

> dot (x, y) is in byte `0xF800 + 16·y + ⌊x/8⌋`, at bit `7 − (x mod 8)`

*Exercise.* Where is dot (10, 3)? *Answer:* `0xF800 + 48 + 1 = 0xF831`, bit 5.

## 5. How it calculates

Your computer counts in base 2, where 0.1 has no exact form. So `0.1 + 0.2 − 0.3` gives about 5.55 × 10⁻¹⁷ instead of 0. The calculator works with 15 **decimal** digits, so 0.1 is exact.

You can see these digits. The guide says that π is stored as `3.14159265358980`, while the true value ends in …`979`. Try this on a real calculator:

> π − 3.141592653

From the stored value, it should show 5.898 × 10⁻¹⁰. The true answer is 5.89793… × 10⁻¹⁰, which is what the web calculator of this repository shows. The subtraction removes the first digits and uncovers where the stored π stops.

It is called **cancellation**: subtracting two close numbers loses precision, on any machine.

## 6. Is this file authentic? No

**The program that gets installed is not the one Casio built.** Someone changed it and repacked the installer.

- The package holds two copies of the window program. They have the same size, name and build date (8 April 2013), but **9 bytes of code differ**.
- The first copy is in `Data1.cab` with Casio's other 40 files. The changed copy is alone in `Data2.cab`, added at the end.
- The installer's own list of files (number 42, after the 41 of `Data1.cab`) points to the changed copy. The original stays in the package, unused.
- The installer has no digital signature. The version 5.00 installer that was checked is signed by Casio.

A shared "activation key" made only of zeros suggests that the change concerns the licence **[?]**. This study did not look into what the 9 bytes do. No other sign of tampering was seen, but this was not a security check.

The file on kishyassin's release page is identical to the one here (SHA-256 `78a5b28f…b1e3984`), so the change was already there. **For a program you can trust, get the emulator from [Casio](https://edu.casio.com/intl/software/emulators/product/es_plus/).**

*How to find this yourself:* unpack both `.cab` files, then compare the two programs with `sha256sum`. If a single byte differs, the two results have nothing in common.

## 7. What could be better, and where

| Weak point of version 4.00 | Answer |
|---|---|
| Windows only, 32-bit | [casio-emu-rs](https://github.com/devilAPI/casio-emu-rs): Linux, Windows, macOS, browser |
| Two window sizes, ×2 and ×3 | casio-emu-rs resizes freely |
| Needs C++ 2010 and MFC libraries | the web calculator here needs only a browser |
| Changed and unsigned installer | Casio's current version, from Casio |
| English menus only | the web calculator here is in French |

**Why the `.exe` itself is not modified.** Its licence forbids copying, modifying (article 2.2), reverse engineering (2.1) and distributing it, even for free (2.3). It would also be the hard way: the source code is not available, so each change means patching machine code.

**casio-emu-rs is the improved `.exe`.** It is free software (GPL-3.0), its source is public, and its authors report that it matches a reference emulator on 10 million instructions for this exact model. You can study it, change it and share it. It comes without the firmware, which belongs to Casio: you need a copy you are licensed to use. It has not been tested for this study.

## 8. Go further

1. Read `src/cpu.rs` in casio-emu-rs: a complete processor in one file.
2. Read `src/keys.rs`: the grid of keys from section 4.
3. Write a tiny processor of your own: 4 registers and the instructions *load*, *add*, *jump if zero*. Make it multiply by repeated addition.
4. The guide for this calculator (first edition, 2012) is on [Casio's site](https://support.casio.com/pdf/004/fx-115_991ES_PLUS_C_E.pdf).

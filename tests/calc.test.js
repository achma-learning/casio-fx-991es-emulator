"use strict";
// Run with: node --test tests/calc.test.js
// "manual" cases come from manual/CASIO-fx-570ES-PLUS-fx-991ES-PLUS-fx-9910NG-PLUS-Users-Guide.pdf
const test = require("node:test");
const assert = require("node:assert/strict");
require("../calc.js");
const { evaluate, format, exact, quadratic, table } = globalThis.FX;
const show = (text, settings) => format(evaluate(text, settings));

function cases(name, list, settings) {
  test(name, () => { for (const [text, want] of list) assert.equal(show(text, settings), want, text); });
}

cases("manual examples", [
  ["4×sin(30)×(30+10×3)", "120"], ["4sin(30)(30+10×3", "120"], ["4×3+2", "14"], ["4×3−7", "5"],
  ["sin(30)", "0.5"], ["sin⁻¹(0.5)", "30"], ["sinh(1)", "1.175201194"], ["cosh⁻¹(1)", "0"],
  ["log(1000)", "3"], ["log(2;16)", "4"], ["log(2;4³)", "6"], ["log(2;4)³", "8"], ["1.2×10^3", "1200"],
  ["10P4", "5040"], ["10C4", "210"], ["99√(999)", "3129.089165"], ["π", "3.141592654"], ["e", "2.718281828"],
]);
cases("priority", [
  ["6÷2(1+2)", "1"], ["1÷2π", "0.1591549431"], ["−2²", "−4"], ["(−2)²", "4"], ["2^−2", "0.25"], ["2^3^2", "64"],
  ["2+3×4", "14"], ["10−4−3", "3"], ["2×5C2", "20"], ["3!²", "36"], ["2−−3", "5"], ["200×15%", "30"], ["4⁻¹", "0.25"],
]);
cases("numbers", [
  ["0,1+0,2", "0.3"], ["0.1×3−0.3", "0"], ["69!", "1.711224524×10^98"], ["1÷3", "0.3333333333"], ["10^10", "1×10^10"],
  ["1÷10^12", "1×10^−12"], ["1÷1000000000", "0.000000001"], ["(−8)^(1÷3)", "−2"], ["∛(−27)", "−3"], ["√9", "3"], ["1000000", "1000000"],
]);
cases("radians", [["sin(π)", "0"], ["cos(π÷2)", "0"], ["sin(π÷6)", "0.5"], ["tan(π÷4)", "1"], ["sin(0.0001)", "0.00009999999983"]], { unit: "Rad" });
cases("degrees", [["cos(60)", "0.5"], ["cos(90)", "0"], ["sin(−90)", "−1"], ["tan(45)", "1"], ["tan(180)", "0"], ["sin(3630)", "0.5"]]);
cases("grads", [["sin(100)", "1"], ["tan(50)", "1"], ["tan⁻¹(1)", "50"]], { unit: "Gra" });
cases("memories", [["Ans÷30", "0.4"], ["2M", "10"], ["x²+1", "10"]], { Ans: 12, M: 5, x: 3 });

test("errors", () => {
  for (const t of ["1÷0", "√(−1)", "tan(90)", "70!", "2.5!", "ln(0)", "0^0", "10^100", "sin⁻¹(2)", "4C5", "(−2)^0.5", "log(1;5)"]) {
    assert.throws(() => evaluate(t), { message: "Math ERROR" }, t);
  }
  for (const t of ["", "2+", "2)", "sin", "3×÷2", "π2", "1.2.3", "x", "toString", "alert(1)", "()", "2;3"]) {
    assert.throws(() => evaluate(t), { message: "Syntax ERROR" }, t);
  }
});

test("exact forms", () => {
  const list = [["3÷4", "3/4"], ["0.1+0.2", "3/10"], ["−7÷3", "−7/3"], ["sin(60)", "√3/2"], ["√(8)", "2√2"], ["99√(999)", "297√111"],
    ["1÷√(2)", "√2/2"], ["π÷6", "π/6"], ["2π", "2π"], ["5", null], ["ln(2)", null], ["e", null], ["√(2)+√(3)", null]];
  for (const [t, want] of list) assert.equal(exact(evaluate(t)), want, t);
  let found = 0; // random decimals must not get a made-up exact form
  let seed = 1;
  for (let k = 0; k < 20000; k++) { seed = (seed * 48271) % 2147483647; if (exact(Math.log(seed))) found++; }
  assert.equal(found, 0);
});

test("equations", () => {
  assert.deepEqual(quadratic(2, 1, -3).roots.map((r) => r.re), [-1.5, 1]);
  assert.deepEqual(quadratic(1, evaluate("−2√(2)"), 2).roots.map((r) => exact(r.re)), ["√2"]);
  const [z] = quadratic(1, 1, 0.75).roots;
  assert.deepEqual([exact(z.re), exact(z.im)], ["−1/2", "√2/2"]);
  assert.equal(quadratic(1, -1, -1).delta, 5);
  assert.throws(() => quadratic(0, 1, 1), { message: "Math ERROR" });
});

test("table", () => {
  assert.deepEqual(table("1÷x", -1, 1, 1), [{ x: -1, y: -1 }, { x: 0, y: null }, { x: 1, y: 1 }]);
  assert.equal(table("x²", 0, 1, 0.1).length, 11);
  assert.throws(() => table("x", 0, 100, 1), { message: "Math ERROR" });
  assert.throws(() => table("x+", 0, 1, 1), { message: "Syntax ERROR" });
});

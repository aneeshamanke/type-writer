import { test } from "node:test";
import assert from "node:assert/strict";
import { layoutText, fitToSheet, MAX_LINES } from "./layout.ts";

const str = (t: string, cols?: number) =>
  layoutText(t, cols).map((l) => l.map((c) => c.ch).join(""));

test("empty text is one empty line", () => assert.deepEqual(str(""), [""]));
test("newlines split lines", () => assert.deepEqual(str("a\n\nb"), ["a", "", "b"]));
test("wraps on word boundaries", () => assert.deepEqual(str("hello world", 8), ["hello ", "world"]));
test("hard-breaks a long word", () => assert.deepEqual(str("abcdefghij", 4), ["abcd", "efgh", "ij"]));
test("full line advances the carriage", () => assert.deepEqual(str("abcd", 4), ["abcd", ""]));
test("cell indices point back into the source", () => {
  const t = "hello world again";
  for (const c of layoutText(t, 8).flat()) assert.equal(t[c.index], c.ch);
});
test("input is limited to one sheet", () => {
  assert.equal(layoutText(fitToSheet("x\n".repeat(100))).length, MAX_LINES);
  assert.equal(layoutText(fitToSheet("y".repeat(5000))).length, MAX_LINES);
});

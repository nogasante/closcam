import { test } from "node:test";
import assert from "node:assert/strict";
import { scanFlags } from "../lib/flags.ts";

function ids(text: string): string[] {
  return scanFlags(text).labels.map((label) => label.id);
}

test("a code request is flagged", () => {
  assert.ok(ids("Please send me the 6-digit code you just got").includes("pin"));
});

test("a prompt to approve is flagged", () => {
  assert.ok(ids("Approve the prompt to receive your refund").includes("approve"));
});

test("a wrong transfer story is flagged", () => {
  const found = ids("Hello I sent money to you by mistake, please send it back");
  assert.ok(found.includes("mistake"));
});

test("a fee before a prize is flagged", () => {
  const found = ids("You won GHS 5,000. Pay the small fee of GHS 50 to release it.");
  assert.ok(found.includes("pay-first"));
  assert.ok(found.includes("deal"));
});

test("a fake customer care line is flagged", () => {
  assert.ok(ids("This is PulsePay customer care. Your wallet will be blocked").includes("official"));
});

test("an ordinary message raises nothing", () => {
  assert.deepEqual(ids("See you at church on Sunday. Bring the rice."), []);
});

test("highlights never overlap", () => {
  const report = scanFlags("URGENT: customer care here. Approve the prompt now and send the code.");
  for (let i = 1; i < report.matches.length; i += 1) {
    assert.ok(report.matches[i - 1]!.end <= report.matches[i]!.start);
  }
});

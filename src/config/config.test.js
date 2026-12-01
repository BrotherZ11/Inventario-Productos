import { describe, expect, it } from "vitest";
import { toWhatsAppNumber } from "./index";

describe("toWhatsAppNumber", () => {
  it.each([
    ["633869448", "34633869448"],
    ["633 86 94 48", "34633869448"],
    ["+34 633 869 448", "34633869448"],
    ["0034633869448", "34633869448"],
    ["34633869448", "34633869448"],
    ["+1 415 555 0100", "14155550100"],
  ])("%s → %s", (input, expected) => {
    expect(toWhatsAppNumber(input)).toBe(expected);
  });
});

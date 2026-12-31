import { describe, expect, test } from "vitest";
import { isValidMachinePort } from "../src/ui/machine-validation";

describe("machine port validation", () => {
  test("accepts numeric ports within the SSH port range", () => {
    expect(isValidMachinePort("1")).toBe(true);
    expect(isValidMachinePort("22")).toBe(true);
    expect(isValidMachinePort("65535")).toBe(true);
  });

  test("rejects blank, non-numeric, and out-of-range ports", () => {
    for (const value of ["", "0", "65536", "22x", " 22"]) {
      expect(isValidMachinePort(value), `port ${JSON.stringify(value)}`).toBe(false);
    }
  });
});

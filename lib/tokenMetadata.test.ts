import { describe, expect, it } from "vitest";
import { MAX_TOKEN_DECIMALS, sanitizeDecimals, sanitizeSymbol } from "./tokenMetadata";

describe("sanitizeSymbol", () => {
  it("trims NUL-byte padding from a fixed-size on-chain slot", () => {
    expect(sanitizeSymbol("USDC\u0000\u0000\u0000\u0000")).toBe("USDC");
  });

  it("trims surrounding whitespace padding", () => {
    expect(sanitizeSymbol("  USDC  ")).toBe("USDC");
  });

  it("falls back to null when the padded value is empty after trimming", () => {
    expect(sanitizeSymbol("   \u0000\u0000   ")).toBeNull();
  });

  it("trims whitespace left exposed right at the length cap", () => {
    // 12 real chars of padding/whitespace followed by more content beyond
    // the cap: slicing to MAX_SYMBOL_LENGTH must not leave a trailing space.
    expect(sanitizeSymbol("ABCDEFGHIJK TOKEN")).toBe("ABCDEFGHIJK");
  });
});

describe("sanitizeDecimals", () => {
  it("accepts a plain number", () => {
    expect(sanitizeDecimals(7)).toBe(7);
  });

  it("tolerates a bigint", () => {
    expect(sanitizeDecimals(7n)).toBe(7);
  });

  it("tolerates a numeric string", () => {
    expect(sanitizeDecimals("7")).toBe(7);
  });

  it("tolerates a zero-padded numeric string", () => {
    expect(sanitizeDecimals("07")).toBe(7);
  });

  it("rejects a negative numeric string", () => {
    expect(sanitizeDecimals("-1")).toBeNull();
  });

  it("rejects a negative number", () => {
    expect(sanitizeDecimals(-1)).toBeNull();
  });

  it("rejects a negative bigint", () => {
    expect(sanitizeDecimals(-1n)).toBeNull();
  });

  it("rejects values above the supported maximum", () => {
    expect(sanitizeDecimals(MAX_TOKEN_DECIMALS + 1)).toBeNull();
  });

  it("accepts the supported maximum", () => {
    expect(sanitizeDecimals(MAX_TOKEN_DECIMALS)).toBe(MAX_TOKEN_DECIMALS);
  });

  it("rejects non-integer numbers", () => {
    expect(sanitizeDecimals(7.5)).toBeNull();
  });

  it("rejects non-numeric strings", () => {
    expect(sanitizeDecimals("abc")).toBeNull();
    expect(sanitizeDecimals("7.5")).toBeNull();
    expect(sanitizeDecimals("")).toBeNull();
  });

  it("rejects other types", () => {
    expect(sanitizeDecimals(null)).toBeNull();
    expect(sanitizeDecimals(undefined)).toBeNull();
    expect(sanitizeDecimals(true)).toBeNull();
    expect(sanitizeDecimals({})).toBeNull();
  });
});

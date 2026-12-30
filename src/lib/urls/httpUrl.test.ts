import { describe, expect, it } from "vitest";
import { isOptionalHttpUrl, parseHttpUrl } from "./httpUrl";

describe("parseHttpUrl", () => {
  it("accepts http and https URLs", () => {
    expect(parseHttpUrl("https://example.com/photo.jpg")).toBe("https://example.com/photo.jpg");
    expect(parseHttpUrl(" http://example.com ")).toBe("http://example.com");
  });

  it("rejects empty, relative, and non-http values", () => {
    expect(parseHttpUrl("")).toBeNull();
    expect(parseHttpUrl("/local.jpg")).toBeNull();
    expect(parseHttpUrl("javascript:alert(1)")).toBeNull();
    expect(parseHttpUrl("data:image/png;base64,abc")).toBeNull();
  });
});

describe("isOptionalHttpUrl", () => {
  it("allows omitted or blank values and rejects invalid URLs", () => {
    expect(isOptionalHttpUrl(undefined)).toBe(true);
    expect(isOptionalHttpUrl("")).toBe(true);
    expect(isOptionalHttpUrl("https://example.com")).toBe(true);
    expect(isOptionalHttpUrl("ftp://example.com")).toBe(false);
    expect(isOptionalHttpUrl(42)).toBe(false);
  });
});

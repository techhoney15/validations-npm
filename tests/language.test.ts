import { describe, expect, it } from "vitest";
import { detectLanguage } from "../src";

describe("detectLanguage", () => {
  it("reaches entries that v1 shadowed", () => {
    expect(detectLanguage("اردو ہماری زبان ہے").name).toBe("urdu");
    expect(detectLanguage("مرحبا").name).toBe("arabic");
    expect(detectLanguage("ᱚᱞ ᱪᱤᱠᱤ").name).toBe("olChiki");
    expect(detectLanguage("smørbrød").country).toBe("Norway, Denmark");
  });

  it("detects English text containing digits (v1 returned 'chakma')", () => {
    expect(detectLanguage("Hello world 2").name).toBe("english");
    expect(detectLanguage("Meet me at 5:30 (tomorrow)!").name).toBe("english");
  });
  it.each([
    ["नमस्ते दुनिया", "hindi"],
    ["Привет мир", "russian"],
    ["こんにちは", "japanese"],
    ["你好", "chinese"],
    ["안녕하세요", "korean"],
    ["مرحبا", "arabic"],
    ["שלום", "hebrew"],
    ["Γειά σου", "greek"],
    ["வணக்கம்", "tamil"],
    ["Hola, ¿cómo estás?", "spanish"],
    ["𞤀𞤁𞤂", "adlam"],
    ["𑄌𑄋𑄴𑄟𑄳𑄦", "chakma"],
  ])("detects %s as %s", (text, name) => {
    expect(detectLanguage(text).name).toBe(name);
  });
  it("returns an object for every input (v1 returned a bare string for {})", () => {
    expect(detectLanguage({})).toEqual({ name: "Unknown language detected", country: "Unknown" });
    expect(detectLanguage([])).toEqual({ name: "Unknown language detected", country: "Unknown" });
    expect(detectLanguage(null).name).toBe("Unknown language detected");
    expect(detectLanguage(undefined).name).toBe("Unknown language detected");
    expect(detectLanguage("").name).toBe("Unknown language detected");
    expect(detectLanguage("😀").name).toBe("Unknown language detected");
  });
  it("handles numbers and booleans", () => {
    expect(detectLanguage(42).name).toBe("number");
    expect(detectLanguage(BigInt(42)).name).toBe("number");
    expect(detectLanguage(" 123 ").name).toBe("number");
    expect(detectLanguage(true).name).toBe("boolean");
  });
  it("returns fresh objects", () => {
    const result = detectLanguage(null);
    result.name = "changed";
    expect(detectLanguage(null).name).toBe("Unknown language detected");
  });
});

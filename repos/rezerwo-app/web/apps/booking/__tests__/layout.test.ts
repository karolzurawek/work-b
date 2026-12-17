import { describe, expect, it } from "vitest";
import { metadata } from "../app/layout";

describe("booking layout metadata", () => {
  it("starts the tab title with the app name, not with Rezerwo", () => {
    expect(metadata.title).toBe("Rezerwacja sal \u00b7 Rezerwo");
  });

  it("keeps the page description", () => {
    expect(metadata.description).toBe("Rezerwacja sal w biurach w Warszawie i Lizbonie");
  });
});

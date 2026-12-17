import { describe, expect, it } from "vitest";
import { metadata } from "../app/layout";

describe("admin layout metadata", () => {
  it("starts the tab title with the panel name, not with Rezerwo", () => {
    expect(metadata.title).toBe("Panel managera \u00b7 Rezerwo");
  });

  it("keeps the page description", () => {
    expect(metadata.description).toBe("Sale i rezerwacje biura");
  });
});

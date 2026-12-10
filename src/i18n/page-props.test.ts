import { beforeEach, describe, expect, it, vi } from "vitest";

const notFound = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
const setRequestLocale = vi.fn();

vi.mock("next/navigation", () => ({ notFound }));
vi.mock("next-intl/server", () => ({ setRequestLocale }));

const { resolveLocale, setPageLocale } = await import("./page-props");

beforeEach(() => {
  notFound.mockClear();
  setRequestLocale.mockClear();
});

describe("resolveLocale", () => {
  it("returns a supported locale", async () => {
    await expect(resolveLocale(Promise.resolve({ locale: "ru" }))).resolves.toBe("ru");
    expect(notFound).not.toHaveBeenCalled();
  });

  it("404s on an unsupported locale", async () => {
    await expect(resolveLocale(Promise.resolve({ locale: "de" }))).rejects.toThrow(
      "NEXT_NOT_FOUND",
    );
    expect(notFound).toHaveBeenCalledOnce();
  });
});

describe("setPageLocale", () => {
  it("registers the locale for static rendering", async () => {
    await expect(setPageLocale(Promise.resolve({ locale: "uz" }))).resolves.toBe("uz");
    expect(setRequestLocale).toHaveBeenCalledWith("uz");
  });

  it("does not register an invalid locale", async () => {
    await expect(setPageLocale(Promise.resolve({ locale: "xx" }))).rejects.toThrow();
    expect(setRequestLocale).not.toHaveBeenCalled();
  });
});

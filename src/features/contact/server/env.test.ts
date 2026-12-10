import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { getTelegramConfig } = await import("./env");

const TOKEN = "123456:ABC-def_GHI";

describe("getTelegramConfig", () => {
  afterEach(() => vi.restoreAllMocks());

  it("returns config when both variables are valid", () => {
    expect(
      getTelegramConfig({ TELEGRAM_BOT_TOKEN: ` ${TOKEN} `, TELEGRAM_CHAT_ID: "-100123" }),
    ).toEqual({
      botToken: TOKEN,
      chatId: "-100123",
    });
  });

  it("returns null silently when nothing is set", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(getTelegramConfig({})).toBeNull();
    expect(error).not.toHaveBeenCalled();
  });

  it("returns null and logs only variable names when malformed", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(getTelegramConfig({ TELEGRAM_BOT_TOKEN: TOKEN })).toBeNull();
    expect(error).toHaveBeenCalledOnce();
    const logged = String(error.mock.calls[0]?.[0]);
    expect(logged).toContain("TELEGRAM_CHAT_ID");
    expect(logged).not.toContain(TOKEN);
  });
});

import { describe, expect, it, vi } from "vitest";
import type { ContactPayload } from "../schema";

vi.mock("server-only", () => ({}));

const { escapeHtml, formatLeadMessage, sendTelegramMessage } = await import("./telegram");

const config = { botToken: "123:abc", chatId: "-100" };

describe("escapeHtml", () => {
  it("escapes &, <, >, double and single quotes", () => {
    expect(escapeHtml(`<a href="x">Tom & 'Jerry'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;",
    );
  });
});

describe("formatLeadMessage", () => {
  const payload: ContactPayload = {
    name: `<b>"Eve"</b>`,
    phone: "+998 90 123 45 67",
    email: "eve@example.com",
    topic: "web",
    message: "Hi & <script>alert('x')</script>",
  };

  it("escapes every user-supplied field", () => {
    const text = formatLeadMessage(payload);
    expect(text).toContain("<b>Ism:</b> &lt;b&gt;&quot;Eve&quot;&lt;/b&gt;");
    expect(text).toContain("Hi &amp; &lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;");
    expect(text).not.toContain("<script>");
    expect(text).toContain("<b>Email:</b> eve@example.com");
  });

  it("renders a dash when email is empty", () => {
    expect(formatLeadMessage({ ...payload, email: "" })).toContain("<b>Email:</b> —");
  });
});

describe("sendTelegramMessage", () => {
  it("posts to the Bot API and returns ok", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response("{}", { status: 200 }));
    await expect(
      sendTelegramMessage(config, "hello", { timeoutMs: 1000, fetchImpl }),
    ).resolves.toEqual({
      ok: true,
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe("https://api.telegram.org/bot123:abc/sendMessage");
    expect(init?.method).toBe("POST");
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(String(init?.body))).toMatchObject({
      chat_id: "-100",
      text: "hello",
      parse_mode: "HTML",
    });
  });

  it("maps non-2xx responses to http", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response("bad", { status: 400 }));
    await expect(sendTelegramMessage(config, "x", { timeoutMs: 1000, fetchImpl })).resolves.toEqual(
      {
        ok: false,
        reason: "http",
      },
    );
  });

  it("maps an aborted request to timeout", async () => {
    const fetchImpl = vi.fn<typeof fetch>(
      (_url, init) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
        }),
    );
    await expect(sendTelegramMessage(config, "x", { timeoutMs: 10, fetchImpl })).resolves.toEqual({
      ok: false,
      reason: "timeout",
    });
  });

  it("maps other failures to network", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockRejectedValue(new TypeError("fetch failed"));
    await expect(sendTelegramMessage(config, "x", { timeoutMs: 1000, fetchImpl })).resolves.toEqual(
      {
        ok: false,
        reason: "network",
      },
    );
  });
});

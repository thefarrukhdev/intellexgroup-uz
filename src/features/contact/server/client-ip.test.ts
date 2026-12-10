import { describe, expect, it } from "vitest";
import { getClientKey, resolveTrustedIpHeader, UNKNOWN_CLIENT } from "./client-ip";

describe("resolveTrustedIpHeader", () => {
  it("uses x-real-ip on Vercel", () => {
    expect(resolveTrustedIpHeader({ VERCEL: "1" })).toBe("x-real-ip");
  });

  it("defaults to x-forwarded-for elsewhere", () => {
    expect(resolveTrustedIpHeader({})).toBe("x-forwarded-for");
  });

  it("honours an explicit, valid override", () => {
    expect(resolveTrustedIpHeader({ VERCEL: "1", TRUSTED_IP_HEADER: " X-Forwarded-For " })).toBe(
      "x-forwarded-for",
    );
    expect(resolveTrustedIpHeader({ TRUSTED_IP_HEADER: "x-real-ip" })).toBe("x-real-ip");
  });

  it("ignores unknown override values", () => {
    expect(resolveTrustedIpHeader({ TRUSTED_IP_HEADER: "cf-connecting-ip" })).toBe(
      "x-forwarded-for",
    );
  });
});

describe("getClientKey", () => {
  it("reads only the trusted header", () => {
    const headers = new Headers({ "x-real-ip": " 1.1.1.1 ", "x-forwarded-for": "2.2.2.2" });
    expect(getClientKey(headers, "x-real-ip")).toBe("1.1.1.1");
    expect(getClientKey(headers, "x-forwarded-for")).toBe("2.2.2.2");
  });

  it("takes the first x-forwarded-for hop", () => {
    const headers = new Headers({ "x-forwarded-for": " 2.2.2.2 , 3.3.3.3" });
    expect(getClientKey(headers, "x-forwarded-for")).toBe("2.2.2.2");
  });

  it("does not fall back to an untrusted header", () => {
    const headers = new Headers({ "x-forwarded-for": "4.4.4.4" });
    expect(getClientKey(headers, "x-real-ip")).toBe(UNKNOWN_CLIENT);
  });

  it("returns the fallback for blank values", () => {
    expect(getClientKey(new Headers({ "x-real-ip": "  " }), "x-real-ip")).toBe(UNKNOWN_CLIENT);
    expect(getClientKey(new Headers({ "x-forwarded-for": " ,5.5.5.5" }), "x-forwarded-for")).toBe(
      UNKNOWN_CLIENT,
    );
    expect(getClientKey(new Headers(), "x-forwarded-for")).toBe(UNKNOWN_CLIENT);
  });
});

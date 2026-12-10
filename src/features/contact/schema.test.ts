import { describe, expect, it } from "vitest";
import { contactPayloadSchema } from "./schema";

const valid = {
  name: "Aziz",
  phone: "+998 (90) 123-45-67",
  email: "aziz@example.com",
  topic: "web",
  message: "Need a new corporate website.",
};

describe("contactPayloadSchema", () => {
  it("accepts a valid payload", () => {
    expect(contactPayloadSchema.safeParse(valid).success).toBe(true);
  });

  it("accepts an empty or missing email", () => {
    expect(contactPayloadSchema.safeParse({ ...valid, email: "" }).success).toBe(true);
    expect(contactPayloadSchema.safeParse({ ...valid, email: undefined }).success).toBe(true);
  });

  it.each(["123", "+998 90 abc 45 67", "+998 90 123 45", "+998 90 123 45 678", "1".repeat(25)])(
    "rejects phone %j",
    (phone) => {
      expect(contactPayloadSchema.safeParse({ ...valid, phone }).success).toBe(false);
    },
  );

  it("rejects an invalid email and unknown topic", () => {
    expect(contactPayloadSchema.safeParse({ ...valid, email: "nope" }).success).toBe(false);
    expect(contactPayloadSchema.safeParse({ ...valid, topic: "other" }).success).toBe(false);
  });
});

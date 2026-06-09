import { describe, it, expect } from "vitest";
import { createProductSchema, paginationSchema, registerSchema } from "../lib/validators";

describe("createProductSchema", () => {
  it("accepts valid product data", () => {
    const data = createProductSchema.parse({ name: "T-shirt", price: 2999 });
    expect(data.name).toBe("T-shirt");
    expect(data.price).toBe(2999);
    expect(data.stock).toBe(0);
  });

  it("rejects missing name", () => {
    expect(() => createProductSchema.parse({ price: 2999 })).toThrow();
  });

  it("rejects negative price", () => {
    expect(() => createProductSchema.parse({ name: "x", price: -1 })).toThrow();
  });
});

describe("paginationSchema", () => {
  it("defaults to page 1 limit 20", () => {
    const data = paginationSchema.parse({});
    expect(data.page).toBe(1);
    expect(data.limit).toBe(20);
  });
});

describe("registerSchema", () => {
  it("rejects short password", () => {
    expect(() => registerSchema.parse({ name: "a", email: "a@b.com", password: "123" })).toThrow();
  });
});

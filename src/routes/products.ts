import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { products } from "../db/schema";

const productsRouter = new Hono();

productsRouter.get("/", async (c) => {
  try {
    const result = await db.select().from(products);
    return c.json({ success: true, data: result }, 200);
  } catch (error) {
    console.error("Error fetching products:", error);
    return c.json({ success: false, error: "Internal server error" }, 500);
  }
});

productsRouter.get("/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const result = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (result.length === 0) {
      return c.json({ success: false, error: "Product not found" }, 404);
    }

    return c.json({ success: true, data: result[0] }, 200);
  } catch (error) {
    console.error("Error fetching product:", error);
    return c.json({ success: false, error: "Internal server error" }, 500);
  }
});

productsRouter.post("/", async (c) => {
  try {
    const body = await c.req.json();
    const { name, description, price, stock } = body;

    if (!name || price === undefined) {
      return c.json(
        { success: false, error: "Name and price are required" },
        400,
      );
    }

    const id = crypto.randomUUID();

    await db.insert(products).values({
      id,
      name,
      description: description ?? null,
      price,
      stock: stock ?? 0,
    });

    const created = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    return c.json({ success: true, data: created[0] }, 201);
  } catch (error) {
    console.error("Error creating product:", error);
    return c.json({ success: false, error: "Internal server error" }, 500);
  }
});

productsRouter.put("/:id", async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();
    const { name, description, price, stock } = body;

    const existing = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (existing.length === 0) {
      return c.json({ success: false, error: "Product not found" }, 404);
    }

    await db
      .update(products)
      .set({
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price }),
        ...(stock !== undefined && { stock }),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(products.id, id));

    const updated = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    return c.json({ success: true, data: updated[0] }, 200);
  } catch (error) {
    console.error("Error updating product:", error);
    return c.json({ success: false, error: "Internal server error" }, 500);
  }
});

productsRouter.delete("/:id", async (c) => {
  try {
    const { id } = c.req.param();

    const existing = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (existing.length === 0) {
      return c.json({ success: false, error: "Product not found" }, 404);
    }

    await db.delete(products).where(eq(products.id, id));

    return c.json({ success: true, data: null }, 200);
  } catch (error) {
    console.error("Error deleting product:", error);
    return c.json({ success: false, error: "Internal server error" }, 500);
  }
});

export default productsRouter;

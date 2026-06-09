import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { products } from "../db/schema.js";
import { getStorage } from "../lib/storage.js";
import { env } from "../lib/env.js";
import {
  createProductSchema,
  updateProductSchema,
  paginationSchema,
} from "../lib/validators.js";
import { auth } from "../middleware/auth.js";
import { AppError } from "../lib/error-handler.js";

const productsRouter = new Hono();

productsRouter.get("/", async (c) => {
  const query = paginationSchema.parse(c.req.query());
  const offset = (query.page - 1) * query.limit;

  const result = await db
    .select()
    .from(products)
    .limit(query.limit)
    .offset(offset);

  return c.json({ success: true, data: result }, 200);
});

productsRouter.get("/:id", async (c) => {
  const { id } = c.req.param();
  const result = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (result.length === 0) {
    throw new AppError(404, "Product not found");
  }

  return c.json({ success: true, data: result[0] }, 200);
});

productsRouter.post("/", auth, async (c) => {
  const contentType = c.req.header("content-type") ?? "";
  const isMultipart = contentType.includes("multipart/form-data");

  let name: string;
  let description: string | null = null;
  let price: number;
  let stock = 0;
  let imageUrl: string | null = null;

  if (isMultipart) {
    const form = await c.req.parseBody();
    const data = createProductSchema.parse(form);
    name = data.name;
    description = data.description ?? null;
    price = data.price;
    stock = data.stock;

    const file = form["image"] as File | undefined;
    if (file && file.size > 0) {
      if (file.size > env.MAX_FILE_SIZE) {
        throw new AppError(400, `File too large. Max ${env.MAX_FILE_SIZE / 1024 / 1024}MB`);
      }
      const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!allowed.includes(file.type)) {
        throw new AppError(400, "Invalid file type. Allowed: jpeg, png, webp, gif");
      }
      const result = await getStorage().upload(file);
      imageUrl = result.url;
    }
  } else {
    const body = await c.req.json();
    const data = createProductSchema.parse(body);
    name = data.name;
    description = data.description ?? null;
    price = data.price;
    stock = data.stock;
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  await db.insert(products).values({
    id,
    name,
    description,
    price,
    stock,
    imageUrl,
    createdAt: now,
    updatedAt: now,
  });

  const created = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  return c.json({ success: true, data: created[0] }, 201);
});

productsRouter.put("/:id", auth, async (c) => {
  const { id } = c.req.param();
  const contentType = c.req.header("content-type") ?? "";
  const isMultipart = contentType.includes("multipart/form-data");

  const existing = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (existing.length === 0) {
    throw new AppError(404, "Product not found");
  }

  let updates: Record<string, unknown> = {};

  if (isMultipart) {
    const form = await c.req.parseBody();
    const data = updateProductSchema.parse(form);
    if (data.name !== undefined) updates.name = data.name;
    if (data.description !== undefined) updates.description = data.description;
    if (data.price !== undefined) updates.price = data.price;
    if (data.stock !== undefined) updates.stock = data.stock;

    const file = form["image"] as File | undefined;
    if (file && file.size > 0) {
      if (file.size > env.MAX_FILE_SIZE) {
        throw new AppError(400, `File too large. Max ${env.MAX_FILE_SIZE / 1024 / 1024}MB`);
      }
      const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!allowed.includes(file.type)) {
        throw new AppError(400, "Invalid file type. Allowed: jpeg, png, webp, gif");
      }
      const result = await getStorage().upload(file);
      updates.imageUrl = result.url;
    }
  } else {
    const body = await c.req.json();
    const data = updateProductSchema.parse(body);
    if (data.name !== undefined) updates.name = data.name;
    if (data.description !== undefined) updates.description = data.description;
    if (data.price !== undefined) updates.price = data.price;
    if (data.stock !== undefined) updates.stock = data.stock;
  }

  updates.updatedAt = new Date().toISOString();

  await db
    .update(products)
    .set(updates)
    .where(eq(products.id, id));

  const updated = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  return c.json({ success: true, data: updated[0] }, 200);
});

productsRouter.delete("/:id", auth, async (c) => {
  const { id } = c.req.param();

  const existing = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (existing.length === 0) {
    throw new AppError(404, "Product not found");
  }

  await db.delete(products).where(eq(products.id, id));

  return c.json({ success: true, data: null }, 200);
});

export default productsRouter;

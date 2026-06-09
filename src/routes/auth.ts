import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { compare, hash } from "bcryptjs";
import { sign } from "hono/jwt";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { env } from "../lib/env.js";
import { registerSchema, loginSchema } from "../lib/validators.js";
import { auth } from "../middleware/auth.js";
import { AppError } from "../lib/error-handler.js";

const authRouter = new Hono();

authRouter.post("/register", async (c) => {
  const body = await c.req.json();
  const data = registerSchema.parse(body);

  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, data.email))
    .limit(1);

  if (existing.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  const id = crypto.randomUUID();
  const passwordHash = await hash(data.password, 12);
  const now = new Date().toISOString();

  await db.insert(users).values({
    id,
    name: data.name,
    email: data.email,
    passwordHash,
    createdAt: now,
    updatedAt: now,
  });

  const token = await sign(
    { sub: id, email: data.email, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 },
    env.JWT_SECRET,
  );

  return c.json({ success: true, data: { token, user: { id, name: data.name, email: data.email } } }, 201);
});

authRouter.post("/login", async (c) => {
  const body = await c.req.json();
  const data = loginSchema.parse(body);

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, data.email))
    .limit(1);

  if (!user || !user.passwordHash) {
    throw new AppError(401, "Invalid email or password");
  }

  const valid = await compare(data.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = await sign(
    { sub: user.id, email: user.email, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 },
    env.JWT_SECRET,
  );

  return c.json({
    success: true,
    data: { token, user: { id: user.id, name: user.name, email: user.email } },
  }, 200);
});

authRouter.get("/me", auth, async (c) => {
  const payload = c.get("jwtPayload") as { sub: string };
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, payload.sub))
    .limit(1);

  if (!user) {
    throw new AppError(404, "User not found");
  }

  return c.json({ success: true, data: { id: user.id, name: user.name, email: user.email } }, 200);
});

export default authRouter;

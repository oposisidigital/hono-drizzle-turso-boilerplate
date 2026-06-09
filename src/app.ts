import "dotenv/config";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { errorHandler } from "./lib/error-handler.js";
import productsRouter from "./routes/products.js";
import authRouter from "./routes/auth.js";
import { env } from "./lib/env.js";

const app = new Hono();

app.onError(errorHandler);

app.use("*", cors({ origin: env.CORS_ORIGIN === "*" ? "*" : env.CORS_ORIGIN.split(",") }));
app.use("*", logger());

app.route("/api/products", productsRouter);
app.route("/api/auth", authRouter);

app.get("/api/health", (c) => {
  return c.json({ success: true, message: "OK" }, 200);
});

export default app;

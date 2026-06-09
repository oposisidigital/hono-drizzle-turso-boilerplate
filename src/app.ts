import "dotenv/config";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import productsRouter from "./routes/products";

const app = new Hono();

app.use("*", cors());
app.use("*", logger());

app.route("/api/products", productsRouter);

app.get("/api/health", (c) => {
  return c.json({ success: true, message: "OK" }, 200);
});

export default app;

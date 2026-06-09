import "dotenv/config";
import { serve } from "@hono/node-server";
import app from "./app.js";

app.get("/uploads/*", async (c) => {
  const { readFile } = await import("node:fs/promises");
  const { join } = await import("node:path");

  const filename = c.req.path.replace("/uploads/", "");
  const uploadsDir = join(process.cwd(), "uploads");
  const filePath = join(uploadsDir, filename);

  if (!filePath.startsWith(uploadsDir)) {
    return c.text("Forbidden", 403);
  }

  try {
    const data = await readFile(filePath);
    return c.body(data);
  } catch {
    return c.text("Not Found", 404);
  }
});

const PORT = parseInt(process.env.PORT ?? "3000", 10);

serve(
  {
    fetch: app.fetch,
    port: PORT,
  },
  (info) => {
    console.log(`Server running at http://localhost:${info.port}`);
  },
);

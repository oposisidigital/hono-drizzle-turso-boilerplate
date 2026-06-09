const { handle } = await import("hono/vercel");
const { default: app } = await import("../src/app");

const handler = handle(app);

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const DELETE = handler;
export const PATCH = handler;

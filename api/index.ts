let _handler: any;

async function getHandler() {
  if (!_handler) {
    const [{ handle }, { default: app }] = await Promise.all([
      import("hono/vercel"),
      import("../dist/src/app.js"),
    ]);
    _handler = handle(app);
  }
  return _handler;
}

export const GET = (req: Request) => getHandler().then((h: any) => h(req));
export const POST = (req: Request) => getHandler().then((h: any) => h(req));
export const PUT = (req: Request) => getHandler().then((h: any) => h(req));
export const DELETE = (req: Request) => getHandler().then((h: any) => h(req));
export const PATCH = (req: Request) => getHandler().then((h: any) => h(req));

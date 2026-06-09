import { jwt } from "hono/jwt";
import { env } from "../lib/env.js";

export const auth = jwt({ secret: env.JWT_SECRET, alg: "HS256" });

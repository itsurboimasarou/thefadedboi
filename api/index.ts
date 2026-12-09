import { handle } from "@hono/node-server/vercel";
import { app } from "@thefadedboi/photograph/api";

export const config = {
  maxDuration: 30,
};

export default handle(app);

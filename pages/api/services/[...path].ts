import type { NextApiRequest, NextApiResponse } from "next";
import { createHandler } from "@thefadedboi/photograph/server";

export const config = { api: { bodyParser: { sizeLimit: "16kb" } } };

const services = createHandler();

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  return services(req, res);
}

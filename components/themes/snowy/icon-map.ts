import type { AnimationType } from "motion-icons-react";
import { motionIconNames, motionIconSet } from "@/lib/motion-icons";

const RING: AnimationType = "swing";

const names: Record<string, string> = {
  ...Object.fromEntries(Object.entries(motionIconNames).map(([key, [name]]) => [key, name])),
  startrail: "Snowflake",
  snowflake: "Snowflake",
};

export default motionIconSet(
  Object.fromEntries(Object.entries(names).map(([key, name]) => [key, [name, RING] as [string, AnimationType]])),
);

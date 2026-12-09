import { createSetting } from "./setting";

export const ABOUT_CTRL_VERSION_KEY = "about-ctrl-version";
export const ABOUT_EXTRA_VISITOR_KEY = "about-extra-visitor";

export const ctrlVersionSetting = createSetting<boolean>({
  key: ABOUT_CTRL_VERSION_KEY,
  event: "about-ctrl-version-change",
  fallback: true,
  parse: (raw) => (raw === null ? true : raw === "1"),
  serialize: (v) => (v ? "1" : "0"),
});

export const extraVisitorSetting = createSetting<boolean>({
  key: ABOUT_EXTRA_VISITOR_KEY,
  event: "about-extra-visitor-change",
  fallback: false,
  parse: (raw) => raw === "1",
  serialize: (v) => (v ? "1" : "0"),
});

export const useShowCtrlVersion = ctrlVersionSetting.use;
export const useShowExtraVisitor = extraVisitorSetting.use;

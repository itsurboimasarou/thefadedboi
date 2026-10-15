export interface AccentVariant {
  accent: string;
  soft: string;
  contrast: string;
}

export interface AccentColorDef {
  key: string;
  label: string;
  dark: AccentVariant;
  light: AccentVariant;
}

export interface AccentSetDef {
  key: string;
  label: string;
  defaultKey: string;
  colors: AccentColorDef[];
}

const genshin: AccentColorDef[] = [
  {
    key: "anemo", label: "Anemo",
    dark: { accent: "#6fd6b4", soft: "#a8ecd6", contrast: "#06291f" },
    light: { accent: "#037757", soft: "#1f8463", contrast: "#ffffff" },
  },
  {
    key: "geo", label: "Geo",
    dark: { accent: "#e8b74a", soft: "#f5d68f", contrast: "#3a2600" },
    light: { accent: "#905d04", soft: "#9e6a1d", contrast: "#ffffff" },
  },
  {
    key: "electro", label: "Electro",
    dark: { accent: "#b385e0", soft: "#d9c2f5", contrast: "#26123d" },
    light: { accent: "#7c3fc4", soft: "#9056dc", contrast: "#ffffff" },
  },
  {
    key: "dendro", label: "Dendro",
    dark: { accent: "#a8d64a", soft: "#d0ec97", contrast: "#1f2b06" },
    light: { accent: "#507204", soft: "#5d801d", contrast: "#ffffff" },
  },
  {
    key: "hydro", label: "Hydro",
    dark: { accent: "#4cc3f0", soft: "#a3e4f7", contrast: "#052a3a" },
    light: { accent: "#046cb0", soft: "#1e79be", contrast: "#ffffff" },
  },
  {
    key: "pyro", label: "Pyro",
    dark: { accent: "#f0784a", soft: "#f7ac8c", contrast: "#3a1206" },
    light: { accent: "#b93e02", soft: "#c94d1c", contrast: "#ffffff" },
  },
  {
    key: "cryo", label: "Cryo",
    dark: { accent: "#9be7ec", soft: "#d3f5f7", contrast: "#062b2d" },
    light: { accent: "#017287", soft: "#1f8095", contrast: "#ffffff" },
  },
];

const wuwa: AccentColorDef[] = [
  {
    key: "fusion", label: "Fusion",
    dark: { accent: "#ec3d6c", soft: "#f58aa5", contrast: "#2b0410" },
    light: { accent: "#c81f45", soft: "#d93452", contrast: "#ffffff" },
  },
  {
    key: "glacio", label: "Glacio",
    dark: { accent: "#7fd8ea", soft: "#bdeef7", contrast: "#043038" },
    light: { accent: "#047289", soft: "#1f7f96", contrast: "#ffffff" },
  },
  {
    key: "aero", label: "Aero",
    dark: { accent: "#7fe0c4", soft: "#bdf3e3", contrast: "#04291d" },
    light: { accent: "#06775a", soft: "#208466", contrast: "#ffffff" },
  },
  {
    key: "electro", label: "Electro",
    dark: { accent: "#c79bec", soft: "#e3cbf7", contrast: "#2a1240" },
    light: { accent: "#8536c9", soft: "#9a4ee1", contrast: "#ffffff" },
  },
  {
    key: "spectro", label: "Spectro",
    dark: { accent: "#e9c95a", soft: "#f5e2a0", contrast: "#3a2a02" },
    light: { accent: "#816505", soft: "#8e711c", contrast: "#ffffff" },
  },
  {
    key: "havoc", label: "Havoc",
    dark: { accent: "#e888b4", soft: "#f5c0d8", contrast: "#3a0a20" },
    light: { accent: "#a8266e", soft: "#c54387", contrast: "#ffffff" },
  },
];

const endfield: AccentColorDef[] = [
  {
    key: "heat", label: "Heat",
    dark: { accent: "#f2966a", soft: "#f8c2a5", contrast: "#3a1503" },
    light: { accent: "#b84000", soft: "#c74e1a", contrast: "#ffffff" },
  },
  {
    key: "electric", label: "Electric",
    dark: { accent: "#f0da5c", soft: "#f8eca0", contrast: "#3a3202" },
    light: { accent: "#7e6600", soft: "#8b731a", contrast: "#ffffff" },
  },
  {
    key: "cryo", label: "Cryo",
    dark: { accent: "#82dce8", soft: "#bdf0f5", contrast: "#04262b" },
    light: { accent: "#047384", soft: "#1f8091", contrast: "#ffffff" },
  },
  {
    key: "nature", label: "Nature",
    dark: { accent: "#c3e06a", soft: "#e2f0ab", contrast: "#232f04" },
    light: { accent: "#577204", soft: "#637f1b", contrast: "#ffffff" },
  },
  {
    key: "physical", label: "Physical",
    dark: { accent: "#c7cdd3", soft: "#e2e6ea", contrast: "#20262b" },
    light: { accent: "#5e6a73", soft: "#6b7780", contrast: "#ffffff" },
  },
];

export const accentSets: AccentSetDef[] = [
  { key: "genshin", label: "Genshin Impact", defaultKey: genshin[0].key, colors: genshin },
  { key: "wuwa", label: "Wuthering Waves", defaultKey: wuwa[0].key, colors: wuwa },
  { key: "endfield", label: "Arknights: Endfield", defaultKey: endfield[0].key, colors: endfield },
];

export const DEFAULT_SET = "genshin";

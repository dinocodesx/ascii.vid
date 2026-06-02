import type { ConverterState } from "../types";

export const initialState: ConverterState = {
  cols: 120,
  aspectCorr: 0.45,
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: 7,
  letterSpacing: 0,
  lineHeight: 1.0,
  fgColor: "#6c63ff",
  bgColor: "transparent",
  colorMode: false,
  invert: false,
  charset: "@%#*+=-:. ",
  contrast: 1.0,
  brightness: 0,
  fps: 10,
  edgeDetect: false,
  greyscale: true,
};

export const charsets = [
  { label: "Dense", value: "@%#*+=-:. " },
  { label: "Blocks", value: "█▓▒░ " },
  {
    label: "Ultra",
    value:
      "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,\\\"^`'. ",
  },
  { label: "Minimal", value: "#+. " },
  { label: "Binary", value: "01" },
  { label: "Shapes", value: "▲▼◆○●□■" },
];

export const fpsOptions = [10, 20, 30, 60];

export const presetsColors = [
  "#6c63ff",
  "#3ddc84",
  "#f0f0f5",
  "#ff5e5e",
  "#ffb547",
  "#00d8ff",
  "#ff69b4",
  "#ffd700",
];

export const bgOptions = [
  { label: "Transparent", value: "transparent" },
  { label: "Black", value: "#000000" },
  { label: "Dark", value: "#0a0a0c" },
  { label: "White", value: "#ffffff" },
];

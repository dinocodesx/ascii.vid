import type React from "react";

export interface ConverterState {
  cols: number;
  aspectCorr: number;
  fontFamily: string;
  fontSize: number;
  letterSpacing: number;
  lineHeight: number;
  fgColor: string;
  bgColor: string;
  colorMode: boolean;
  invert: boolean;
  charset: string;
  contrast: number;
  brightness: number;
  fps: number;
  edgeDetect: boolean;
  greyscale: boolean;
}

export interface FileInfo {
  name: string;
  size: string;
  type: string;
}

export interface ConverterContextType {
  st: ConverterState;
  setSt: React.Dispatch<React.SetStateAction<ConverterState>>;
  isPlaying: boolean;
  setIsPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  loaded: boolean;
  setLoaded: React.Dispatch<React.SetStateAction<boolean>>;
  fileInfo: FileInfo | null;
  setFileInfo: React.Dispatch<React.SetStateAction<FileInfo | null>>;
  duration: number;
  setDuration: React.Dispatch<React.SetStateAction<number>>;
  currentTime: number;
  setCurrentTime: React.Dispatch<React.SetStateAction<number>>;
  volume: number;
  setVolume: React.Dispatch<React.SetStateAction<number>>;
  videoRes: string;
  setVideoRes: React.Dispatch<React.SetStateAction<string>>;
  videoFormat: string;
  setVideoFormat: React.Dispatch<React.SetStateAction<string>>;
  toast: string | null;
  showToast: (msg: string) => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  asciiCanvasRef: React.RefObject<HTMLDivElement | null>;
  previewRef: React.RefObject<HTMLDivElement | null>;
  asciiLinesRef: React.MutableRefObject<string[]>;
  canvasWrapRef: React.RefObject<HTMLDivElement | null>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  renderFrame: () => void;
  fitAscii: () => void;
}

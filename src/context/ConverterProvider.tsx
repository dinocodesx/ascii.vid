import type { ReactNode } from "react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { initialState } from "../constants";
import type { ConverterState, FileInfo } from "../types";
import { ConverterContext } from "./ConverterContext";

export const ConverterProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [st, setSt] = useState<ConverterState>(initialState);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [videoRes, setVideoRes] = useState<string>("—");
  const [videoFormat, setVideoFormat] = useState<string>("—");
  const [toast, setToast] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const asciiCanvasRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const asciiLinesRef = useRef<string[]>([]);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const animRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const renderFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const asciiCanvas = asciiCanvasRef.current;
    const previewChip = previewRef.current;
    if (!loaded || !video || !canvas || !asciiCanvas || video.readyState < 2)
      return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cols = st.cols;
    const charAspect = st.aspectCorr;
    const rows = Math.round(
      (video.videoHeight / video.videoWidth) * cols * charAspect,
    );

    canvas.width = cols;
    canvas.height = rows;

    ctx.filter = `contrast(${st.contrast}) brightness(${1 + st.brightness / 100})`;
    ctx.drawImage(video, 0, 0, cols, rows);
    ctx.filter = "none";

    const imgData = ctx.getImageData(0, 0, cols, rows).data;
    const charset = (st.charset || "@%#*+=-:. ").split("");
    const cLen = charset.length - 1;

    if (st.colorMode) {
      let html = "";
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const r = imgData[i],
            g = imgData[i + 1],
            b = imgData[i + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          let idx = Math.round((lum / 255) * cLen);
          if (st.invert) idx = cLen - idx;
          const ch = charset[Math.max(0, Math.min(cLen, idx))];
          html += `<span style="color:rgb(${r},${g},${b})">${ch === " " ? "&nbsp;" : ch}</span>`;
        }
        html += "\n";
      }
      asciiCanvas.innerHTML = html;
      asciiLinesRef.current = [];
      if (previewChip)
        previewChip.textContent =
          "Coloured mode enabled (RGB preview not shown here)";
    } else {
      const lines: string[] = [];
      for (let y = 0; y < rows; y++) {
        let line = "";
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const r = imgData[i],
            g = imgData[i + 1],
            b = imgData[i + 2];
          let lum;
          if (st.greyscale) {
            lum = 0.299 * r + 0.587 * g + 0.114 * b;
          } else {
            lum = (r + g + b) / 3;
          }

          if (st.edgeDetect && x > 0 && y > 0) {
            const pi = ((y - 1) * cols + x) * 4;
            const pl = (y * cols + x - 1) * 4;
            const prevLum =
              0.299 * imgData[pi] +
              0.587 * imgData[pi + 1] +
              0.114 * imgData[pi + 2];
            const leftLum =
              0.299 * imgData[pl] +
              0.587 * imgData[pl + 1] +
              0.114 * imgData[pl + 2];
            lum = Math.min(
              255,
              Math.abs(lum - prevLum) * 4 + Math.abs(lum - leftLum) * 4,
            );
          }

          let idx = Math.round((lum / 255) * cLen);
          if (st.invert) idx = cLen - idx;
          line += charset[Math.max(0, Math.min(cLen, idx))];
        }
        lines.push(line);
      }
      asciiCanvas.textContent = lines.join("\n");
      asciiLinesRef.current = lines;
      if (previewChip) {
        previewChip.textContent = lines
          .slice(0, 5)
          .map((l) => l.substring(0, 40))
          .join("\n");
      }
    }
  }, [st, loaded, videoRef, canvasRef, asciiCanvasRef]);

  const fitAscii = useCallback(() => {
    const asciiCanvas = asciiCanvasRef.current;
    const wrap = canvasWrapRef.current;
    if (!asciiCanvas || !wrap) return;

    const wW = wrap.clientWidth - 32;
    const wH = wrap.clientHeight - 32;
    const aW = asciiCanvas.scrollWidth;
    const aH = asciiCanvas.scrollHeight;

    if (aW && aH) {
      const scale = Math.min(wW / aW, wH / aH, 1.5);
      asciiCanvas.style.transform = `scale(${scale})`;
      asciiCanvas.style.transformOrigin = "top left";
      asciiCanvas.style.position = "absolute";
      asciiCanvas.style.top = "16px";
      asciiCanvas.style.left = "16px";
    }
  }, [asciiCanvasRef, canvasWrapRef]);

  // Handle initialization and resize
  useEffect(() => {
    if (loaded) {
      renderFrame();
      fitAscii();
    }
  }, [st, loaded, renderFrame, fitAscii]);

  useEffect(() => {
    const handleResize = () => {
      if (loaded) fitAscii();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [loaded, fitAscii]);

  // Centralized loop logic using latest ref pattern
  const renderLoopRef = useRef<(ts: number) => void>(null!);
  useEffect(() => {
    renderLoopRef.current = (ts: number) => {
      const fpsInterval = 1000 / st.fps;
      if (ts - lastFrameTimeRef.current >= fpsInterval) {
        lastFrameTimeRef.current = ts;
        renderFrame();
      }
      animRef.current = requestAnimationFrame((t) => renderLoopRef.current(t));
    };
  }, [st.fps, renderFrame]);

  useEffect(() => {
    if (isPlaying) {
      animRef.current = requestAnimationFrame((ts) =>
        renderLoopRef.current(ts),
      );
    } else if (animRef.current) {
      cancelAnimationFrame(animRef.current);
    }
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying]);

  return (
    <ConverterContext.Provider
      value={{
        st,
        setSt,
        isPlaying,
        setIsPlaying,
        loaded,
        setLoaded,
        fileInfo,
        setFileInfo,
        duration,
        setDuration,
        currentTime,
        setCurrentTime,
        volume,
        setVolume,
        videoRes,
        setVideoRes,
        videoFormat,
        setVideoFormat,
        toast,
        showToast,
        videoRef,
        canvasRef,
        asciiCanvasRef,
        previewRef,
        asciiLinesRef,
        canvasWrapRef,
        fileInputRef,
        renderFrame,
        fitAscii,
      }}
    >
      {children}
    </ConverterContext.Provider>
  );
};

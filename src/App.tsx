import React, { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";

interface State {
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

const initialState: State = {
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

const charsets = [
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

const fpsOptions = [10, 20, 30, 60];

const presetsColors = [
  "#6c63ff",
  "#3ddc84",
  "#f0f0f5",
  "#ff5e5e",
  "#ffb547",
  "#00d8ff",
  "#ff69b4",
  "#ffd700",
];

const bgOptions = [
  { label: "Transparent", value: "transparent" },
  { label: "Black", value: "#000000" },
  { label: "Dark", value: "#0a0a0c" },
  { label: "White", value: "#ffffff" },
];

const App: React.FC = () => {
  const [st, setSt] = useState<State>(initialState);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [fileInfo, setFileInfo] = useState<{
    name: string;
    size: string;
    type: string;
  } | null>(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [videoRes, setVideoRes] = useState<string>("—");
  const [videoFormat, setVideoFormat] = useState<string>("—");
  const [toast, setToast] = useState<string | null>(null);
  const [asciiHtml, setAsciiHtml] = useState<string>("");
  const [asciiLines, setAsciiLines] = useState<string[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const asciiCanvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const animRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return m + ":" + String(sec).padStart(2, "0");
  };

  const renderFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!loaded || !video || !canvas || video.readyState < 2) return;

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
      setAsciiHtml(html);
      setAsciiLines([]);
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
      setAsciiLines(lines);
      setAsciiHtml("");
    }
  }, [st, loaded]);

  const canvasWrapRef = useRef<HTMLDivElement>(null);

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
  }, []);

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

  const renderLoop = (ts: number) => {
    const fpsInterval = 1000 / st.fps;
    if (ts - lastFrameTimeRef.current >= fpsInterval) {
      lastFrameTimeRef.current = ts;
      renderFrame();
    }
    animRef.current = requestAnimationFrame(renderLoop);
  };

  useEffect(() => {
    if (isPlaying) {
      animRef.current = requestAnimationFrame(renderLoop);
    } else if (animRef.current) {
      cancelAnimationFrame(animRef.current);
    }
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, st.fps, renderFrame]);

  const handleFile = (file: File) => {
    if (!file || !file.type.startsWith("video/")) {
      showToast("Please select a video file");
      return;
    }
    const url = URL.createObjectURL(file);
    const video = videoRef.current;
    if (video) {
      video.src = url;
      video.load();
      video.volume = volume;
    }

    setFileInfo({
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(1) + " MB",
      type: file.type,
    });

    const onLoadedMetadata = () => {
      setLoaded(true);
      if (video) {
        setDuration(video.duration);
        setVideoRes(
          `${Math.round(video.videoWidth)}×${Math.round(video.videoHeight)}`,
        );
        setVideoFormat(file.type.split("/")[1].toUpperCase());
        video.currentTime = 0;
        setTimeout(renderFrame, 100);
      }
      showToast("Video loaded — " + file.name.substring(0, 30));
    };

    video?.addEventListener("loadedmetadata", onLoadedMetadata, { once: true });
  };

  const togglePlay = () => {
    if (!loaded) return;
    const video = videoRef.current;
    if (isPlaying) {
      video?.pause();
      setIsPlaying(false);
    } else {
      video?.play();
      setIsPlaying(true);
    }
  };

  const stopAscii = () => {
    if (!loaded) return;
    const video = videoRef.current;
    video?.pause();
    if (video) video.currentTime = 0;
    setIsPlaying(false);
    renderFrame();
  };

  const restartAscii = () => {
    if (!loaded) return;
    const video = videoRef.current;
    if (video) video.currentTime = 0;
    if (!isPlaying) {
      video?.play();
      setIsPlaying(true);
    }
  };

  const handleTimelineChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!loaded) return;
    const val = parseFloat(e.target.value);
    const video = videoRef.current;
    if (video) {
      video.currentTime = val;
      setCurrentTime(val);
      renderFrame();
    }
  };

  const handleExport = () => {
    if (!loaded) return;
    const text = asciiLines.join("\n");
    const { fontSize: fs, fontFamily, lineHeight: lh, bgColor, fgColor } = st;
    const lines = text.split("\n");
    const ew = lines[0] ? lines[0].length * (fs * 0.62) : 400;
    const eh = lines.length * fs * lh;

    const ec = document.createElement("canvas");
    ec.width = ew;
    ec.height = eh;
    const ec2 = ec.getContext("2d");
    if (!ec2) return;

    ec2.fillStyle = bgColor === "transparent" ? "#000000" : bgColor;
    ec2.fillRect(0, 0, ew, eh);
    ec2.font = `${fs}px ${fontFamily}`;
    ec2.fillStyle = fgColor;
    lines.forEach((line, i) => {
      ec2.fillText(line, 0, (i + 1) * fs * lh);
    });

    const a = document.createElement("a");
    a.download = "ascii-frame.png";
    a.href = ec.toDataURL("image/png");
    a.click();
    showToast("Frame exported as PNG");
  };

  return (
    <div className="App">
      <header>
        <div className="logo">
          ASCII<span>.VID</span>
        </div>
        <div className="header-badge">CONVERTER</div>
        <div className="header-sep"></div>
        <div className="header-stat">{videoRes}</div>
        <div className="header-stat" style={{ marginLeft: "12px" }}>
          {videoFormat}
        </div>
      </header>

      <div className="workspace">
        <div className="canvas-area">
          <div
            className="canvas-wrap"
            ref={canvasWrapRef}
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add("drag-over");
            }}
            onDragLeave={(e) => e.currentTarget.classList.remove("drag-over")}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove("drag-over");
              if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
            }}
          >
            {!loaded && (
              <div
                className="drop-zone"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="drop-zone-ring">
                  <div className="drop-zone-icon">▶</div>
                </div>
                <h2>Drop a video here</h2>
                <p>
                  Import any video file and watch it rendered in real-time ASCII
                  art with full customization controls
                </p>
                <button className="drop-btn">Browse File</button>
              </div>
            )}

            <div
              id="ascii-canvas"
              ref={asciiCanvasRef}
              style={{
                display: loaded ? "block" : "none",
                fontFamily: st.fontFamily,
                fontSize: `${st.fontSize}px`,
                letterSpacing: `${st.letterSpacing}px`,
                lineHeight: st.lineHeight,
                color: st.fgColor,
                background:
                  st.bgColor === "transparent" ? "transparent" : st.bgColor,
              }}
              dangerouslySetInnerHTML={
                st.colorMode ? { __html: asciiHtml } : undefined
              }
            >
              {!st.colorMode ? asciiLines.join("\n") : null}
            </div>

            <video
              ref={videoRef}
              id="video-el"
              crossOrigin="anonymous"
              playsInline
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              onEnded={() => setIsPlaying(false)}
            />
            <canvas
              ref={canvasRef}
              id="proc-canvas"
              style={{ display: "none" }}
            />
          </div>

          <div className="playback-bar">
            <button
              className="pb-btn"
              onClick={restartAscii}
              disabled={!loaded}
              title="Restart"
            >
              ⟨⟨
            </button>
            <button
              className="pb-btn play-btn"
              onClick={togglePlay}
              disabled={!loaded}
            >
              {isPlaying ? "⏸" : "▶"}
            </button>
            <button
              className="pb-btn"
              onClick={stopAscii}
              disabled={!loaded}
              title="Stop"
            >
              ■
            </button>

            <div className="timeline-wrap">
              <input
                type="range"
                className="timeline"
                min="0"
                max={duration}
                value={currentTime}
                step="0.1"
                onChange={handleTimelineChange}
              />
              <div className="time-display">
                <span>{formatTime(currentTime)}</span>
                <span style={{ color: "var(--text-muted)" }}>/</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            <div className="vol-wrap">
              <span className="vol-icon">🔊</span>
              <input
                type="range"
                className="vol-slider"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setVolume(val);
                  if (videoRef.current) videoRef.current.volume = val;
                }}
              />
            </div>

            <button
              className="export-btn"
              onClick={handleExport}
              disabled={!loaded}
            >
              ⬇ Export Frame
            </button>
          </div>
        </div>

        <div className="sidebar">
          <div className="sb-section">
            <div className="sb-title">Source</div>
            <div
              className="import-zone"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="imp-icon">⬆</div>
              <p>
                <strong>Click to import</strong> or drag a video
                <br />
                MP4, WebM, MOV, AVI
              </p>
            </div>
            {fileInfo && (
              <div className="file-info" style={{ display: "block" }}>
                <div className="fi-name">{fileInfo.name}</div>
                <div className="fi-meta">
                  {fileInfo.size} · {fileInfo.type}
                </div>
              </div>
            )}
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              accept="video/*"
              onChange={(e) =>
                e.target.files?.[0] && handleFile(e.target.files[0])
              }
            />
          </div>

          <div className="sb-section">
            <div className="sb-title">Resolution</div>
            <label className="ctrl-label">
              Columns <span className="val-badge">{st.cols}</span>
            </label>
            <input
              type="range"
              className="ctrl-range"
              min="40"
              max="300"
              value={st.cols}
              step="4"
              onChange={(e) => setSt({ ...st, cols: parseInt(e.target.value) })}
            />
            <label className="ctrl-label">
              Aspect Correction{" "}
              <span className="val-badge">{st.aspectCorr}</span>
            </label>
            <input
              type="range"
              className="ctrl-range"
              min="0.2"
              max="0.8"
              value={st.aspectCorr}
              step="0.01"
              onChange={(e) =>
                setSt({ ...st, aspectCorr: parseFloat(e.target.value) })
              }
            />
          </div>

          <div className="sb-section">
            <div className="sb-title">Typography</div>
            <label className="ctrl-label">Font Family</label>
            <select
              className="ctrl-select"
              value={st.fontFamily}
              onChange={(e) => setSt({ ...st, fontFamily: e.target.value })}
            >
              <option value="'JetBrains Mono', monospace">
                JetBrains Mono
              </option>
              <option value="'Courier New', monospace">Courier New</option>
              <option value="'Lucida Console', monospace">
                Lucida Console
              </option>
              <option value="monospace">System Mono</option>
              <option value="'Share Tech Mono', monospace">
                Share Tech Mono
              </option>
              <option value="'IBM Plex Mono', monospace">IBM Plex Mono</option>
            </select>
            <label className="ctrl-label">
              Font Size <span className="val-badge">{st.fontSize}px</span>
            </label>
            <input
              type="range"
              className="ctrl-range"
              min="4"
              max="20"
              value={st.fontSize}
              step="1"
              onChange={(e) =>
                setSt({ ...st, fontSize: parseInt(e.target.value) })
              }
            />
            <label className="ctrl-label">
              Letter Spacing{" "}
              <span className="val-badge">{st.letterSpacing}px</span>
            </label>
            <input
              type="range"
              className="ctrl-range"
              min="-2"
              max="4"
              value={st.letterSpacing}
              step="0.5"
              onChange={(e) =>
                setSt({ ...st, letterSpacing: parseFloat(e.target.value) })
              }
            />
            <label className="ctrl-label">
              Line Height <span className="val-badge">{st.lineHeight}</span>
            </label>
            <input
              type="range"
              className="ctrl-range"
              min="0.7"
              max="1.5"
              value={st.lineHeight}
              step="0.05"
              onChange={(e) =>
                setSt({ ...st, lineHeight: parseFloat(e.target.value) })
              }
            />
          </div>

          <div className="sb-section">
            <div className="sb-title">Colour</div>
            <div className="color-section">
              <label className="ctrl-label" style={{ marginBottom: "4px" }}>
                Text Colour
              </label>
              <div className="color-grid">
                {presetsColors.map((color) => (
                  <div
                    key={color}
                    className={`color-swatch ${st.fgColor === color ? "active" : ""}`}
                    style={{ background: color }}
                    onClick={() => setSt({ ...st, fgColor: color })}
                  />
                ))}
              </div>
              <div className="custom-color-row">
                <input
                  type="color"
                  value={st.fgColor}
                  onChange={(e) => setSt({ ...st, fgColor: e.target.value })}
                />
                <span className="custom-color-label">{st.fgColor}</span>
              </div>
            </div>

            <div className="color-section">
              <label className="ctrl-label" style={{ marginBottom: "6px" }}>
                Background
              </label>
              <div className="bg-color-toggle">
                {bgOptions.map((opt) => (
                  <div
                    key={opt.value}
                    className={`bg-pill ${st.bgColor === opt.value ? "active" : ""}`}
                    onClick={() => setSt({ ...st, bgColor: opt.value })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="toggle-row">
              <span className="toggle-label">Coloured mode (RGB)</span>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={st.colorMode}
                  onChange={(e) =>
                    setSt({ ...st, colorMode: e.target.checked })
                  }
                />
                <div className="toggle-track"></div>
                <div className="toggle-thumb"></div>
              </label>
            </div>

            <div className="toggle-row">
              <span className="toggle-label">Invert brightness</span>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={st.invert}
                  onChange={(e) => setSt({ ...st, invert: e.target.checked })}
                />
                <div className="toggle-track"></div>
                <div className="toggle-thumb"></div>
              </label>
            </div>
          </div>

          <div className="sb-section">
            <div className="sb-title">Character Set</div>
            <div className="charset-grid">
              {charsets.map((cs) => (
                <div
                  key={cs.label}
                  className={`charset-pill ${st.charset === cs.value ? "active" : ""}`}
                  onClick={() => setSt({ ...st, charset: cs.value })}
                >
                  {cs.label}
                </div>
              ))}
            </div>
            <label className="ctrl-label" style={{ marginBottom: "4px" }}>
              Custom charset
            </label>
            <input
              type="text"
              className="ctrl-text-input"
              placeholder="Type characters..."
              value={
                charsets.some((cs) => cs.value === st.charset) ? "" : st.charset
              }
              onChange={(e) =>
                setSt({
                  ...st,
                  charset: e.target.value || initialState.charset,
                })
              }
            />
          </div>

          <div className="sb-section">
            <div className="sb-title">Processing</div>
            <label className="ctrl-label">
              Contrast <span className="val-badge">{st.contrast}</span>
            </label>
            <input
              type="range"
              className="ctrl-range"
              min="0.5"
              max="3.0"
              value={st.contrast}
              step="0.1"
              onChange={(e) =>
                setSt({ ...st, contrast: parseFloat(e.target.value) })
              }
            />
            <label className="ctrl-label">
              Brightness <span className="val-badge">{st.brightness}</span>
            </label>
            <input
              type="range"
              className="ctrl-range"
              min="-100"
              max="100"
              value={st.brightness}
              step="5"
              onChange={(e) =>
                setSt({ ...st, brightness: parseInt(e.target.value) })
              }
            />
            <label className="ctrl-label" style={{ marginBottom: "6px" }}>
              Render FPS
            </label>
            <div className="fps-row">
              {fpsOptions.map((f) => (
                <div
                  key={f}
                  className={`fps-pill ${st.fps === f ? "active" : ""}`}
                  onClick={() => setSt({ ...st, fps: f })}
                >
                  {f}
                </div>
              ))}
            </div>
            <div className="toggle-row">
              <span className="toggle-label">Edge detection</span>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={st.edgeDetect}
                  onChange={(e) =>
                    setSt({ ...st, edgeDetect: e.target.checked })
                  }
                />
                <div className="toggle-track"></div>
                <div className="toggle-thumb"></div>
              </label>
            </div>
            <div className="toggle-row">
              <span className="toggle-label">Greyscale input</span>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={st.greyscale}
                  onChange={(e) =>
                    setSt({ ...st, greyscale: e.target.checked })
                  }
                />
                <div className="toggle-track"></div>
                <div className="toggle-thumb"></div>
              </label>
            </div>
          </div>

          <div className="sb-section">
            <div className="sb-title">ASCII Preview</div>
            <div className="ascii-preview-chip">
              {loaded
                ? asciiLines
                    .slice(0, 5)
                    .map((l) => l.substring(0, 40))
                    .join("\n")
                : "Load a video to see the ASCII render here..."}
            </div>
          </div>
        </div>
      </div>

      <div className={`toast ${toast ? "show" : ""}`}>{toast}</div>
    </div>
  );
};

export default App;

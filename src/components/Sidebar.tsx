import React from "react";
import {
  bgOptions,
  charsets,
  fpsOptions,
  initialState,
  presetsColors,
} from "../constants";
import { useConverter } from "../hooks/useConverter";

const Sidebar: React.FC = () => {
  const { st, setSt, fileInfo, fileInputRef, loaded, previewRef } =
    useConverter();

  return (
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
          Aspect Correction <span className="val-badge">{st.aspectCorr}</span>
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
          <option value="'JetBrains Mono', monospace">JetBrains Mono</option>
          <option value="'Courier New', monospace">Courier New</option>
          <option value="'Lucida Console', monospace">Lucida Console</option>
          <option value="monospace">System Mono</option>
          <option value="'Share Tech Mono', monospace">Share Tech Mono</option>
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
          onChange={(e) => setSt({ ...st, fontSize: parseInt(e.target.value) })}
        />
        <label className="ctrl-label">
          Letter Spacing <span className="val-badge">{st.letterSpacing}px</span>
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
              onChange={(e) => setSt({ ...st, colorMode: e.target.checked })}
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
            setSt({ ...st, charset: e.target.value || initialState.charset })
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
              onChange={(e) => setSt({ ...st, edgeDetect: e.target.checked })}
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
              onChange={(e) => setSt({ ...st, greyscale: e.target.checked })}
            />
            <div className="toggle-track"></div>
            <div className="toggle-thumb"></div>
          </label>
        </div>
      </div>

      <div className="sb-section">
        <div className="sb-title">ASCII Preview</div>
        <div className="ascii-preview-chip" ref={previewRef}>
          {loaded ? "" : "Load a video to see the ASCII render here..."}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

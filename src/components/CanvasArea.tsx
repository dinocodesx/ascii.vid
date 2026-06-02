import React from "react";
import { useConverter } from "../hooks/useConverter";
import { useFileHandler } from "../hooks/useFileHandler";

const CanvasArea: React.FC = () => {
  const {
    loaded,
    st,
    videoRef,
    canvasRef,
    asciiCanvasRef,
    canvasWrapRef,
    fileInputRef,
    setCurrentTime,
    setIsPlaying,
  } = useConverter();

  const { handleFile } = useFileHandler();

  return (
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
              Import any video file and watch it rendered in real-time ASCII art
              with full customization controls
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
        />

        <video
          ref={videoRef}
          id="video-el"
          crossOrigin="anonymous"
          playsInline
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => setIsPlaying(false)}
          style={{ display: "none", position: "absolute" }}
        />
        <canvas ref={canvasRef} id="proc-canvas" style={{ display: "none" }} />
      </div>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept="video/*"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
    </div>
  );
};

export default CanvasArea;

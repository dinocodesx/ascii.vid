import React from "react";
import { useConverter } from "../hooks/useConverter";
import { exportFrame } from "../utils/exporter";
import { formatTime } from "../utils/formatters";
const PlaybackBar: React.FC = () => {
  const {
    loaded,
    isPlaying,
    setIsPlaying,
    duration,
    currentTime,
    setCurrentTime,
    volume,
    setVolume,
    videoRef,
    st,
    asciiLinesRef,
    showToast,
    renderFrame,
  } = useConverter();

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

  return (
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
        onClick={() => exportFrame(asciiLinesRef.current, st, showToast)}
        disabled={!loaded}
      >
        ⬇ Export Frame
      </button>
    </div>
  );
};

export default PlaybackBar;

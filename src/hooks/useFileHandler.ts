import { useCallback } from "react";
import { useConverter } from "./useConverter";

export const useFileHandler = () => {
  const {
    setLoaded,
    setFileInfo,
    setDuration,
    setVideoRes,
    setVideoFormat,
    videoRef,
    volume,
    showToast,
  } = useConverter();

  const handleFile = useCallback(
    (file: File) => {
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
        }
        showToast("Video loaded — " + file.name.substring(0, 30));
      };

      video?.addEventListener("loadedmetadata", onLoadedMetadata, {
        once: true,
      });
    },
    [
      videoRef,
      volume,
      setLoaded,
      setFileInfo,
      setDuration,
      setVideoRes,
      setVideoFormat,
      showToast,
    ],
  );

  return { handleFile };
};

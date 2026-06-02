import type { ConverterState } from "../types";

export const exportFrame = (
  asciiLines: string[],
  st: ConverterState,
  showToast: (msg: string) => void,
) => {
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

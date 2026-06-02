import React from "react";
import { useConverter } from "../hooks/useConverter";

const Header: React.FC = () => {
  const { videoRes, videoFormat } = useConverter();

  return (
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
  );
};

export default Header;

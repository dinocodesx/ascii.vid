import React from "react";
import { useConverter } from "../hooks/useConverter";

const Toast: React.FC = () => {
  const { toast } = useConverter();

  return <div className={`toast ${toast ? "show" : ""}`}>{toast}</div>;
};

export default Toast;

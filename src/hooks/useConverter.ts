import { useContext } from "react";
import { ConverterContext } from "../context/ConverterContext";

export const useConverter = () => {
  const context = useContext(ConverterContext);
  if (context === undefined) {
    throw new Error("useConverter must be used within a ConverterProvider");
  }
  return context;
};

import { createContext } from "react";
import type { ConverterContextType } from "../types";

export const ConverterContext = createContext<ConverterContextType | undefined>(
  undefined,
);

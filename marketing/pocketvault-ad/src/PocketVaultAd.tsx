import React from "react";
import { AbsoluteFill } from "remotion";

export type AdFormat = "9x16" | "1x1" | "16x9";

export const PocketVaultAd: React.FC<{ format: AdFormat }> = () => {
  return <AbsoluteFill style={{ backgroundColor: "#000000" }} />;
};

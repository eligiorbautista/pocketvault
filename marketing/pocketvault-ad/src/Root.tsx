import React from "react";
import { Composition } from "remotion";
import { PocketVaultAd } from "./PocketVaultAd";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PocketVaultAd-9x16"
        component={PocketVaultAd}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ format: "9x16" }}
      />
      <Composition
        id="PocketVaultAd-1x1"
        component={PocketVaultAd}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{ format: "1x1" }}
      />
      <Composition
        id="PocketVaultAd-16x9"
        component={PocketVaultAd}
        durationInFrames={450}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ format: "16x9" }}
      />
    </>
  );
};

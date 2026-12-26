'use client';

import { ParallaxBanner, ParallaxBannerLayer } from 'react-scroll-parallax';

interface ParallaxLayerProps {
  image: string;
  speed: number;
  bannerClassName: string;
  layerClassName: string;
}

export function ParallaxLayer({
  image,
  speed,
  bannerClassName,
  layerClassName,
}: ParallaxLayerProps) {
  return (
    <ParallaxBanner className={bannerClassName}>
      <ParallaxBannerLayer
        image={image}
        speed={speed}
        expanded
        className={layerClassName}
      />
    </ParallaxBanner>
  );
}

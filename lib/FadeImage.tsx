import React, { useCallback, useState } from 'react';
import { aspectFromUrl } from './motion';

type FadeImageProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  /** width / height. Inferred from the URL when possible. Pass `false` to disable. */
  aspect?: number | false;
};

/**
 * <img> that fades in once decoded instead of popping in, and reserves its
 * layout space up front (when the aspect ratio is known) so masonry grids
 * don't jump around while photos load.
 */
const FadeImage: React.FC<FadeImageProps> = ({
  src,
  aspect,
  className = '',
  style,
  onLoad,
  loading = 'lazy',
  ...rest
}) => {
  const [loaded, setLoaded] = useState(false);
  const ratio = aspect === false ? undefined : aspect ?? aspectFromUrl(src);

  // Handles images that are already cached (complete before React attaches onLoad)
  const ref = useCallback((node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    <img
      ref={ref}
      src={src}
      loading={loading}
      decoding="async"
      draggable={false}
      data-loaded={loaded}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      onError={() => setLoaded(true)}
      className={`fade-img ${className}`}
      style={ratio ? { aspectRatio: String(ratio), ...style } : style}
      {...rest}
    />
  );
};

export default FadeImage;

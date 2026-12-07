import { useState } from 'react';
import { FALLBACK_ROOM_IMAGE } from '../../utils/formatters';

const ImageWithFallback = ({ src, alt, className = '', ...props }) => {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_ROOM_IMAGE);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (imgSrc !== FALLBACK_ROOM_IMAGE) {
          setImgSrc(FALLBACK_ROOM_IMAGE);
        }
      }}
      {...props}
    />
  );
};

export default ImageWithFallback;

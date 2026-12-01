import { useCallback, useState } from 'react';
import { PhotoRecognitionError, photoSupported, recognizePhoto } from './recognizer.js';

export function usePhotoRecognition() {
  const [supported, setSupported] = useState(photoSupported);

  const recognize = useCallback(async (file, use = 'search', options = {}) => {
    try {
      return await recognizePhoto(file, use, options);
    } catch (error) {
      if (error instanceof PhotoRecognitionError && error.code === 'unavailable') setSupported(false);
      throw error;
    }
  }, []);

  return { supported, recognize };
}

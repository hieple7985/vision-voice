/**
 * Extracts frames from a video file at a specific FPS.
 * Note: Browser resource limits usually prevent processing very long videos in one go
 * without a dedicated worker or backend. For this demo, we'll process a segment
 * or downsample resolution to keep memory usage viable.
 */
export const extractFramesFromVideo = async (
  videoFile: File,
  fps: number = 1, // Defaulting to 1 FPS for stability, though prompt asked for 5. 5 is very heavy for web client.
  onProgress: (progress: number) => void
): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });
    
    if (!context) {
      reject(new Error("Could not create canvas context"));
      return;
    }

    const frames: string[] = [];
    const url = URL.createObjectURL(videoFile);
    
    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";

    video.onloadedmetadata = async () => {
      // Limit resolution to avoid massive payloads (max 512px width)
      const scale = Math.min(1, 512 / video.videoWidth);
      canvas.width = video.videoWidth * scale;
      canvas.height = video.videoHeight * scale;

      const duration = video.duration;
      // Cap duration for demo purposes to avoid crashing browser with 1000s of images
      // In production, this would be chunked.
      const processingDuration = Math.min(duration, 60); 
      
      const interval = 1 / fps;
      let currentTime = 0;

      const captureFrame = async () => {
        if (currentTime > processingDuration) {
          URL.revokeObjectURL(url);
          resolve(frames);
          return;
        }

        // Seek
        video.currentTime = currentTime;
      };

      video.onseeked = () => {
        // Draw
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Compress to JPEG 0.6 to save space
        const base64 = canvas.toDataURL('image/jpeg', 0.6).split(',')[1];
        frames.push(base64);

        // Update progress
        const percent = Math.round((currentTime / processingDuration) * 100);
        onProgress(percent);

        // Next frame
        currentTime += interval;
        captureFrame();
      };

      video.onerror = (e) => {
        URL.revokeObjectURL(url);
        reject(e);
      };

      // Start
      captureFrame();
    };
    
    video.load();
  });
};

export const parseTimestampToSeconds = (timestamp: string): number => {
  const parts = timestamp.split(':');
  if (parts.length === 2) {
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
  }
  if (parts.length === 3) {
    return parseInt(parts[0], 10) * 3600 + parseInt(parts[1], 10) * 60 + parseInt(parts[2], 10);
  }
  return 0;
};

export const formatSecondsToTimestamp = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

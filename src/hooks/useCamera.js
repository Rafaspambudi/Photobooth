import { useCallback, useEffect, useRef, useState } from 'react';

function errorKind(err) {
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') return 'denied';
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return 'no-camera';
  if (name === 'NotReadableError' || name === 'TrackStartError') return 'busy';
  if (name === 'OverconstrainedError') return 'constraint';
  return 'generic';
}

/**
 * WebRTC camera lifecycle: opens a stream, mirrors nothing (CSS handles
 * preview mirroring) and — critically — stops every track on unmount so
 * the camera LED turns off and no memory leak remains.
 */
export function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const genRef = useRef(0);
  const [status, setStatus] = useState('loading');
  const [errorKey, setErrorKey] = useState(null);
  const [facing, setFacing] = useState('user');

  const stop = useCallback(() => {
    genRef.current += 1;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const start = useCallback(
    async (facingMode = 'user') => {
      stop();
      const gen = genRef.current;
      setStatus('loading');
      setErrorKey(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('error');
        setErrorKey('unsupported');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
        });
        // A newer start()/stop() superseded this request — release it now.
        if (gen !== genRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          video.playsInline = true;
          await video.play().catch(() => {});
        }
        setFacing(facingMode);
        setStatus('ready');
      } catch (err) {
        if (gen !== genRef.current) return;
        setStatus('error');
        setErrorKey(errorKind(err));
      }
    },
    [stop]
  );

  const toggleFacing = useCallback(() => {
    if (status !== 'ready') return;
    start(facing === 'user' ? 'environment' : 'user');
  }, [facing, status, start]);

  const capture = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return null;
    const c = document.createElement('canvas');
    c.width = video.videoWidth;
    c.height = video.videoHeight;
    const ctx = c.getContext('2d');
    ctx.drawImage(video, 0, 0);
    return c.toDataURL('image/jpeg', 0.92);
  }, []);

  useEffect(() => stop, [stop]);

  return { videoRef, status, errorKey, facing, start, stop, toggleFacing, capture };
}

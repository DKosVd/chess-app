
export default function VideoPlayerMock({
  src,
  onError,
}: {
  src?: string;
  onError?: (error: unknown) => void;
}) {
  return (
    <div data-testid="video-player" data-src={src}>
      <button type="button" onClick={() => onError?.(new Error('mock: playback failed'))}>
        сломать плеер
      </button>
    </div>
  );
}

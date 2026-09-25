


export function videoSrcs(): (string | null)[] {
  return Array.from(document.querySelectorAll<HTMLVideoElement>('video')).map((video) =>
    video.getAttribute('src'),
  );
}

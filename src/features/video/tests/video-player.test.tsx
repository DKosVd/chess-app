import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { STR } from '@/ui/strings';
import { VideoPlayer } from '@/features/video/components/video-player';
import type { VideoSource } from '@/features/video/utils/video-source';




const hlsCalls = vi.hoisted(() => ({
  supported: true,
  instances: [] as {
    url: string;
    media: HTMLVideoElement | null;
    destroyed: boolean;
    errors: (() => void)[];
  }[],
}));

vi.mock('hls.js', () => ({
  default: class FakeHls {
    static isSupported = () => hlsCalls.supported;
    static Events = { ERROR: 'hlsError' };
    private record = {
      url: '',
      media: null as HTMLVideoElement | null,
      destroyed: false,
      errors: [] as (() => void)[],
    };
    constructor() {
      hlsCalls.instances.push(this.record);
    }
    on(event: string, handler: (event: string, data: { fatal: boolean }) => void) {
      if (event === 'hlsError') this.record.errors.push(() => handler(event, { fatal: true }));
    }
    loadSource(url: string) {
      this.record.url = url;
    }
    attachMedia(media: HTMLVideoElement) {
      this.record.media = media;
    }
    destroy() {
      this.record.destroyed = true;
    }
  },
}));

const TITLE = STR.video.titles.course;
const URL = 'https://cdn.example/line.mp4';


function fileSource(overrides: Partial<VideoSource> = {}): VideoSource {
  return {
    id: '11111111-1111-4111-8111-11111111110a',
    url: URL,
    frame: 'video',
    hls: false,
    external: null,
    expiresAtEpochSeconds: null,
    ...overrides,
  };
}


function streamSource(overrides: Partial<VideoSource> = {}): VideoSource {
  return fileSource({
    url: 'https://kinescope.io/abc123/master.m3u8',
    hls: true,
    external: 'https://kinescope.io/embed/abc123',
    ...overrides,
  });
}


function playerOf(container: HTMLElement): HTMLVideoElement {
  const video = container.querySelector('video');
  if (!video) throw new Error('Плеер не найден');
  return video;
}

describe('Видео: блок плеера', () => {
  it('без источника не рисует ничего — пустой рамки на экране нет', () => {
    
    const { container } = render(<VideoPlayer source={null} title={TITLE} />);

    
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument();
  });

  it('файл играет нативный плеер ссылкой из контракта', () => {
    
    const { container } = render(<VideoPlayer source={fileSource()} title={TITLE} />);
    const video = playerOf(container);

    
    
    expect(video).toHaveAttribute('src', URL);
    expect(video).toHaveAttribute('controls');
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveAttribute('preload', 'metadata');
    
    
    expect(screen.getByLabelText(TITLE)).toBe(video);
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument();
  });

  it('отказ проигрывания без обновления показывает текст и путь к файлу', () => {
    
    const { container } = render(<VideoPlayer source={fileSource()} title={TITLE} />);

    
    fireEvent.error(playerOf(container));

    
    expect(screen.getByRole('alert')).toHaveTextContent(STR.video.error);
    expect(container.querySelector('video')).toBeNull();
    expect(screen.getByRole('link', { name: STR.video.openExternal })).toHaveAttribute('href', URL);
  });

  it('поток хостинга играет тот же плеер, но через hls.js и без `src`', async () => {
    
    hlsCalls.instances.length = 0;
    const source = streamSource();

    
    const { container } = render(<VideoPlayer source={source} title={TITLE} />);
    const video = playerOf(container);

    
    
    expect(video).not.toHaveAttribute('src');
    expect(video).toHaveAttribute('controls');

    
    await waitFor(() => expect(hlsCalls.instances).toHaveLength(1));
    expect(hlsCalls.instances[0]).toMatchObject({
      url: source.url,
      media: video,
      destroyed: false,
    });
  });

  it('фатальный отказ потока идёт тем же путём, что отказ элемента', async () => {
    
    hlsCalls.instances.length = 0;
    const refresh = vi.fn();
    const { container } = render(
      <VideoPlayer source={streamSource()} title={TITLE} onRefresh={refresh} />,
    );
    await waitFor(() => expect(hlsCalls.instances).toHaveLength(1));

    
    hlsCalls.instances[0].errors.forEach((fire) => fire());

    
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(container.querySelector('video')).not.toBeNull();
  });

  it('фатальный отказ потока без обновления показывает текст и путь наружу', async () => {
    
    hlsCalls.instances.length = 0;
    const source = streamSource();
    render(<VideoPlayer source={source} title={TITLE} />);
    await waitFor(() => expect(hlsCalls.instances).toHaveLength(1));

    
    hlsCalls.instances[0].errors.forEach((fire) => fire());

    
    
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(STR.video.error));
    expect(screen.getByRole('link', { name: STR.video.openExternal })).toHaveAttribute(
      'href',
      source.external,
    );
  });

  it('ссылку хостинга незнакомой формы не играем — сразу ведём наружу', () => {
    
    const page = 'https://kinescope.io/';

    
    const { container } = render(
      <VideoPlayer
        source={fileSource({ frame: 'external', url: page, external: page })}
        title={TITLE}
      />,
    );

    
    expect(container.querySelector('video')).toBeNull();
    expect(screen.getByRole('alert')).toHaveTextContent(STR.video.hosted);
    expect(screen.getByRole('link', { name: STR.video.openExternal })).toHaveAttribute(
      'href',
      page,
    );
  });

  it('до готовности кадра видно ожидание: поток и файл едут не мгновенно', async () => {
    
    const { container } = render(<VideoPlayer source={fileSource()} title={TITLE} />);

    
    expect(screen.getByRole('status')).toBeInTheDocument();

    
    fireEvent.loadedMetadata(playerOf(container));

    
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
    expect(container.querySelector('video')).not.toBeNull();
  });

  it('отказ с обновлением не хоронит видео: просит свежую ссылку и ждёт ответ', () => {
    
    const refresh = vi.fn();
    const { container } = render(
      <VideoPlayer source={fileSource()} title={TITLE} onRefresh={refresh} />,
    );

    
    fireEvent.error(playerOf(container));

    
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(container.querySelector('video')).not.toBeNull();
  });

  it('ссылка протухла до показа: свежую просят сразу, старую продолжаем играть', () => {
    
    const refresh = vi.fn();
    const { container } = render(
      <VideoPlayer
        source={fileSource({ expiresAtEpochSeconds: Math.floor(Date.now() / 1000) - 10 })}
        title={TITLE}
        onRefresh={refresh}
      />,
    );

    
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(container.querySelector('video')).toHaveAttribute('src', URL);
  });
});

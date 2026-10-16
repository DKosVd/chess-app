import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { STR } from '@/ui/strings';
import { VideoPlayer } from '@/features/video/components/video-player';
import type { VideoSource } from '@/features/video/utils/video-source';



const TITLE = STR.video.titles.course;
const URL = 'https://cdn.example/line.mp4';


function fileSource(overrides: Partial<VideoSource> = {}): VideoSource {
  return {
    id: '11111111-1111-4111-8111-11111111110a',
    url: URL,
    frame: 'video',
    expiresAtEpochSeconds: null,
    ...overrides,
  };
}


function hostedSource(overrides: Partial<VideoSource> = {}): VideoSource {
  return fileSource({
    url: 'https://runtime.video.yandex.example/player/video/abc123',
    frame: 'iframe',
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

  it('хостинг играет его плеером в iframe, и имя у рамки своё', () => {
    
    const source = hostedSource();

    
    const { container } = render(<VideoPlayer source={source} title={TITLE} />);
    const frame = container.querySelector('iframe');

    
    
    expect(frame).not.toBeNull();
    expect(frame).toHaveAttribute('src', source.url);
    expect(frame).toHaveAttribute('title', TITLE);
    expect(frame).toHaveAttribute('allow', 'autoplay; fullscreen; picture-in-picture');
    expect(frame).not.toHaveAttribute('allowfullscreen');
    expect(container.querySelector('video')).toBeNull();
    
    
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('до готовности кадра видно ожидание: ни файл, ни вставка не готовы мгновенно', async () => {
    
    const { container } = render(<VideoPlayer source={fileSource()} title={TITLE} />);

    
    expect(screen.getByRole('status')).toBeInTheDocument();

    
    fireEvent.loadedMetadata(playerOf(container));

    
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
    expect(container.querySelector('video')).not.toBeNull();
  });

  it('до готовности кадра видно ожидание: файл не готов мгновенно', async () => {
    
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

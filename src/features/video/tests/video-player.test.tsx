import { fireEvent, render, screen } from '@testing-library/react';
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

  it('чужой хостинг играет его плеером в iframe, а не файлом', () => {
    
    const { container } = render(
      <VideoPlayer source={fileSource({ frame: 'iframe' })} title={TITLE} />,
    );
    const frame = container.querySelector('iframe');

    
    expect(frame).not.toBeNull();
    expect(frame).toHaveAttribute('src', URL);
    expect(frame).toHaveAttribute('title', TITLE);
    expect(container.querySelector('video')).toBeNull();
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

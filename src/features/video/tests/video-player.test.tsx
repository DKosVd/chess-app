import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { VideoPlayer } from '@/features/video/components/video-player';
import { STR } from '@/ui/strings';
import type { VideoSource } from '@/features/video/utils/video-source';



const SOURCE: VideoSource = {
  id: 'media-1',
  url: '/api/v1/media/media-1/file',
  frame: 'video',
  fallbackUrl: 'https://s3.example/clip.mp4?sig=1',
  expiresAtEpochSeconds: null,
};


function videoFrame() {
  return screen.getByLabelText('Видео разбора');
}

describe('Плеер: файл играет у нас, без ссылки наружу', () => {
  it('открывается на потоке своего origin, а при отказе берёт запасной адрес', () => {
    
    render(<VideoPlayer source={SOURCE} title="Видео разбора" />);

    
    expect(videoFrame()).toHaveAttribute('src', SOURCE.url);

    
    fireEvent.error(videoFrame());

    
    expect(videoFrame()).toHaveAttribute('src', SOURCE.fallbackUrl);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('оба адреса не сыграли — ошибка и «Повторить», внешних ссылок нет', async () => {
    
    const onRefresh = vi.fn();
    render(<VideoPlayer source={SOURCE} title="Видео разбора" onRefresh={onRefresh} />);

    
    fireEvent.error(videoFrame());
    fireEvent.error(videoFrame());
    expect(onRefresh).toHaveBeenCalledTimes(1);
    fireEvent.error(videoFrame());

    
    expect(screen.getByRole('alert')).toHaveTextContent(STR.video.error);
    expect(screen.queryAllByRole('link')).toHaveLength(0);

    
    await userEvent.setup().click(screen.getByRole('button', { name: STR.video.retry }));

    
    expect(videoFrame()).toHaveAttribute('src', SOURCE.url);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('Плеер: страница хостинга', () => {
  it('играет в рамке и не уводит наружу даже при отказе вставки', () => {
    
    const hosted: VideoSource = {
      id: 'media-2',
      url: 'https://runtime.video.cloud.yandex.net/player/video/abc',
      frame: 'iframe',
      expiresAtEpochSeconds: null,
    };

    
    render(<VideoPlayer source={hosted} title="Видео разбора" />);

    
    expect(screen.getByTitle('Видео разбора')).toHaveAttribute('src', hosted.url);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });
});

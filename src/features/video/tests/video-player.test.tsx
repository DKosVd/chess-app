import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { VideoPlayer } from '@/features/video/components/video-player';
import { STR } from '@/ui/strings';
import type { VideoSource } from '@/features/video/utils/video-source';



const SOURCE: VideoSource = {
  id: 'media-1',
  url: 'https://s3.example/clip.mp4?sig=1',
  frame: 'video',
  expiresAtEpochSeconds: null,
};


function videoFrame() {
  return screen.getByLabelText('Видео разбора');
}

describe('Плеер: файл играет в нашей рамке, без ссылок наружу', () => {
  it('играет прямую ссылку хранилища как есть', () => {
    
    render(<VideoPlayer source={SOURCE} title="Видео разбора" />);

    
    expect(videoFrame()).toHaveAttribute('src', SOURCE.url);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });

  it('отказ — просит свежую ссылку, а когда просить нечего, показывает «Повторить»', async () => {
    
    const onRefresh = vi.fn();
    render(<VideoPlayer source={SOURCE} title="Видео разбора" onRefresh={onRefresh} />);

    
    fireEvent.error(videoFrame());
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(videoFrame()).toHaveAttribute('src', SOURCE.url);

    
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

    
    const frame = screen.getByTitle('Видео разбора');
    expect(frame).toHaveAttribute('src', hosted.url);
    
    
    expect(frame).toHaveAttribute('credentialless');
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { STR } from '@/ui/strings';
import type { VideoSource } from '@/features/video/utils/video-source';
import { VideoBlock } from '@/features/video/components/video-block';


vi.mock('hls.js', () => ({
  default: class FakeHls {
    static isSupported = () => true;
    static Events = { ERROR: 'hlsError' };
    on() {}
    loadSource() {}
    attachMedia() {}
    destroy() {}
  },
}));



const TITLE = STR.video.titles.position;
const URL = 'https://cdn.example/position.mp4';


function fileSource(overrides: Partial<VideoSource> = {}): VideoSource {
  return {
    id: '11111111-1111-4111-8111-11111111110b',
    url: URL,
    frame: 'video',
    hls: false,
    external: null,
    expiresAtEpochSeconds: null,
    ...overrides,
  };
}

describe('Видео разбора: блок в колонке', () => {
  it('без источника не рисует ничего — блока на экране нет', () => {
    
    const { container } = render(<VideoBlock source={null} title={TITLE} />);

    
    expect(container).toBeEmptyDOMElement();
  });

  it('до клика стоит превью: чужой плеер не грузится за видео, которое не смотрят', () => {
    
    const { container } = render(<VideoBlock source={fileSource()} title={TITLE} />);

    
    expect(screen.getByText(TITLE)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.video.watch })).toHaveClass('aspect-video');
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('iframe')).toBeNull();
  });

  it('клик по превью включает плеер на месте — модального окна у видео нет', async () => {
    
    const user = userEvent.setup();
    const { container } = render(<VideoBlock source={fileSource()} title={TITLE} />);

    
    await user.click(screen.getByRole('button', { name: STR.video.watch }));

    
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.video.watch })).not.toBeInTheDocument();
    const video = container.querySelector('video');
    expect(video?.getAttribute('src')).toBe(URL);
    
    expect(video?.closest('div')).toHaveClass('aspect-video', 'w-full');
  });

  it('кадр тот же и у потока хостинга: чужого плеера в `iframe` у блока нет', async () => {
    
    const user = userEvent.setup();
    const { container } = render(
      <VideoBlock
        source={fileSource({ hls: true, url: 'https://kinescope.io/abc123/master.m3u8' })}
        title={TITLE}
      />,
    );

    
    await user.click(screen.getByRole('button', { name: STR.video.watch }));

    
    
    expect(container.querySelector('iframe')).toBeNull();
    expect(container.querySelector('video')).not.toBeNull();
  });

  it('блок сворачивается: подпись остаётся, содержимое прячется', async () => {
    
    const user = userEvent.setup();
    render(<VideoBlock source={fileSource()} title={TITLE} />);
    const details = screen.getByText(TITLE).closest('details');
    expect(details).not.toBeNull();

    
    await user.click(screen.getByText(TITLE));

    
    expect(details?.open).toBe(false);
    expect(screen.getByText(TITLE)).toBeInTheDocument();
  });

  it('свёрнутый на входе блок (`defaultOpen={false}`) прячет превью сразу', () => {
    
    render(<VideoBlock source={fileSource()} title={TITLE} defaultOpen={false} />);

    
    expect(screen.getByText(TITLE).closest('details')).not.toHaveAttribute('open');
  });
});

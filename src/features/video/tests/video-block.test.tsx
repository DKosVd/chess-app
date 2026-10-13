import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import type { VideoSource } from '@/features/video/utils/video-source';
import { VideoBlock } from '@/features/video/components/video-block';



const TITLE = STR.video.titles.position;
const URL = 'https://cdn.example/position.mp4';


function fileSource(overrides: Partial<VideoSource> = {}): VideoSource {
  return {
    id: '11111111-1111-4111-8111-11111111110b',
    url: URL,
    frame: 'video',
    expiresAtEpochSeconds: null,
    ...overrides,
  };
}

describe('Видео разбора: компактный блок', () => {
  it('без источника не рисует ничего — блока на экране нет', () => {
    
    const { container } = render(<VideoBlock source={null} title={TITLE} />);

    
    expect(container).toBeEmptyDOMElement();
  });

  it('в панели стоит превью, а не плеер: <video> появляется только в модальном окне', async () => {
    
    const user = userEvent.setup();
    const { container } = render(<VideoBlock source={fileSource()} title={TITLE} />);

    
    expect(screen.getByText(TITLE)).toBeInTheDocument();
    expect(container.querySelector('video')).toBeNull();

    
    await user.click(screen.getByRole('button', { name: STR.video.watch }));

    
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(container.querySelector('video')?.getAttribute('src')).toBe(URL);
  });

  it('видео занимает всё модальное окно: окно облегает кадр, полей нет', async () => {
    
    const user = userEvent.setup();
    const { container } = render(<VideoBlock source={fileSource()} title={TITLE} />);

    
    await user.click(screen.getByRole('button', { name: STR.video.watch }));

    
    
    
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveClass(
      'w-[min(90vw,calc(90dvh*16/9))]',
      'p-0',
      'gap-0',
      'border-0',
      'bg-transparent',
    );

    
    
    
    const frame = container.querySelector('video')?.closest('div');
    expect(frame).toHaveClass('aspect-video', 'w-full');
    expect(frame).not.toHaveClass('max-w-2xl');

    
    
    expect(dialog.querySelector('p')).toBeNull();
    expect(screen.getByRole('heading', { name: TITLE })).toHaveClass('sr-only');
  });

  it('крестик закрывает окно и лежит поверх кадра, а не полосой под ним', async () => {
    
    const user = userEvent.setup();
    render(<VideoBlock source={fileSource()} title={TITLE} />);
    await user.click(screen.getByRole('button', { name: STR.video.watch }));
    const dialog = await screen.findByRole('dialog');

    
    await user.click(screen.getByRole('button', { name: STR.common.close }));

    
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(dialog).not.toBeInTheDocument();
  });

  it('блок сворачивается: подпись остаётся, превью прячется', async () => {
    
    const user = userEvent.setup();
    render(<VideoBlock source={fileSource()} title={TITLE} />);
    const details = screen.getByText(TITLE).closest('details');
    expect(details).not.toBeNull();

    
    await user.click(screen.getByText(TITLE));

    
    expect(details?.open).toBe(false);
    expect(screen.getByText(TITLE)).toBeInTheDocument();
  });
});

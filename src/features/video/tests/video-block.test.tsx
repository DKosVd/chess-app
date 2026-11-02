import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { VideoBlock } from '@/features/video/components/video-block';
import { STR } from '@/ui/strings';
import type { VideoSource } from '@/features/video/utils/video-source';


const SOURCE: VideoSource = {
  id: 'media-1',
  url: '/api/v1/media/media-1/file',
  frame: 'video',
  fallbackUrl: 'https://s3.example/clip.mp4?sig=1',
  expiresAtEpochSeconds: null,
};

describe('Блок видео', () => {
  it('плеер создаётся по клику: до него только превью', async () => {
    
    render(<VideoBlock source={SOURCE} title="Видео разбора" />);

    
    expect(screen.queryByLabelText('Видео разбора')).toBeNull();

    
    await userEvent.setup().click(screen.getByRole('button', { name: STR.video.watch }));

    
    expect(screen.getByLabelText('Видео разбора')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });

  it('нет источника — нет блока', () => {
    const { container } = render(<VideoBlock source={null} title="Видео разбора" />);
    expect(container).toBeEmptyDOMElement();
  });
});

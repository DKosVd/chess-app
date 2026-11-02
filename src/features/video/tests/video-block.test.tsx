import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { VideoBlock } from '@/features/video/components/video-block';
import { STR } from '@/ui/strings';
import type { VideoSource } from '@/features/video/utils/video-source';


const SOURCE: VideoSource = {
  id: 'media-1',
  url: 'https://s3.example/clip.mp4?sig=1',
  frame: 'video',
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

  it('видео главы играет сразу: ни сворачивания, ни превью, ни карточки', () => {
    
    render(<VideoBlock source={SOURCE} title="Видео главы" alwaysPlaying />);

    
    expect(screen.getByLabelText('Видео главы')).toBeInTheDocument();
    expect(screen.queryByText(STR.video.watch)).toBeNull();
    
    expect(screen.queryByRole('group')).toBeNull();
    expect(document.querySelector('details')).toBeNull();
    
    
    expect(screen.getByRole('heading', { name: 'Видео главы', level: 2 })).toBeInTheDocument();
    
    expect(document.querySelector('.bg-surface-2')).toBeNull();
  });
});

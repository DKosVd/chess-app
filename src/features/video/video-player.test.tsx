import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { VideoPlayer } from './video-player';



const TITLE = STR.video.titles.course;
const URL = 'https://cdn.example/line.mp4';


function playerOf(container: HTMLElement): HTMLVideoElement {
  const video = container.querySelector('video');
  if (!video) throw new Error('Плеер не найден');
  return video;
}

describe('Видео: блок плеера', () => {
  it('без ссылки не рисует ничего — пустой рамки на экране нет', () => {
    
    const { container } = render(<VideoPlayer url={null} title={TITLE} />);

    
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument();
  });

  it('показывает подпись и играет ссылку из контракта нативным плеером', () => {
    
    const { container } = render(<VideoPlayer url={URL} title={TITLE} />);
    const video = playerOf(container);

    
    
    expect(screen.getByText(TITLE)).toBeInTheDocument();
    expect(video).toHaveAttribute('src', URL);
    expect(video).toHaveAttribute('controls');
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveAttribute('preload', 'metadata');
    
    expect(screen.getByLabelText(TITLE)).toBe(video);
  });

  it('отказ проигрывания показывает текст и путь к файлу, а не молчит', () => {
    
    const { container } = render(<VideoPlayer url={URL} title={TITLE} />);

    
    fireEvent.error(playerOf(container));

    
    expect(screen.getByRole('alert')).toHaveTextContent(STR.video.error);
    expect(container.querySelector('video')).toBeNull();
    expect(screen.getByRole('link', { name: STR.video.openExternal })).toHaveAttribute('href', URL);
  });
});

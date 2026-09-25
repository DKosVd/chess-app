import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { STR } from '@/ui/strings';
import { VideoPlayer } from './video-player';



vi.mock('react-player', () => import('@/test/video-player-mock'));

const TITLE = STR.video.titles.course;
const URL = 'https://cdn.example/line.mp4';

describe('Видео: блок плеера', () => {
  it('без ссылки не рисует ничего — пустой рамки на экране нет', () => {
    
    const { container } = render(<VideoPlayer url={null} title={TITLE} />);

    
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument();
  });

  it('показывает подпись и отдаёт ссылку в плеер', async () => {
    
    render(<VideoPlayer url={URL} title={TITLE} />);

    
    
    expect(screen.getByText(TITLE)).toBeInTheDocument();
    expect(await screen.findByTestId('video-player')).toHaveAttribute('data-src', URL);
  });

  it('отказ плеера показывает текст и путь к файлу, а не молчит', async () => {
    
    const user = userEvent.setup();
    render(<VideoPlayer url={URL} title={TITLE} />);
    const player = await screen.findByTestId('video-player');

    
    await user.click(within(player).getByRole('button', { name: 'сломать плеер' }));

    
    expect(screen.getByRole('alert')).toHaveTextContent(STR.video.error);
    expect(screen.queryByTestId('video-player')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.video.openExternal })).toHaveAttribute('href', URL);
  });
});

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { EDITORIAL_THEMES } from '@/mocks/state/tracked-themes';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';



const FIRST = EDITORIAL_THEMES[0];
const SECOND = EDITORIAL_THEMES[1];
if (!FIRST || !SECOND) throw new Error('В сидах меньше двух тем');


const themeSwitch = (name: string | undefined) => screen.getByRole('switch', { name: name ?? '' });

describe('Профиль: темы под контролем', () => {
  it('показывает темы профиля и сохраняет выбор на сервере', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.profile, { as: 'lite' });

    
    expect(await screen.findByText(STR.profile.themesTitle)).toBeInTheDocument();
    expect(themeSwitch(FIRST.name)).not.toBeChecked();
    expect(screen.getByText(`0 ${STR.profile.themesCount.many}`)).toBeInTheDocument();

    
    await user.click(themeSwitch(FIRST.name));

    
    expect(await screen.findByText(`1 ${STR.profile.themesCount.one}`)).toBeInTheDocument();
    expect(themeSwitch(FIRST.name)).toBeChecked();

    
    await user.click(themeSwitch(SECOND.name));
    expect(await screen.findByText(`2 ${STR.profile.themesCount.few}`)).toBeInTheDocument();
    await user.click(themeSwitch(FIRST.name));

    
    expect(await screen.findByText(`1 ${STR.profile.themesCount.one}`)).toBeInTheDocument();
    expect(themeSwitch(FIRST.name)).not.toBeChecked();
    expect(themeSwitch(SECOND.name)).toBeChecked();
  });

  it('сбой сохранения объясняется, а выбор не остаётся «сохранённым»', async () => {
    
    server.use(
      http.put('/api/v1/profile/tracked-themes', () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );
    const user = userEvent.setup();
    await renderApp(ROUTES.profile, { as: 'lite' });
    await screen.findByText(STR.profile.themesTitle);

    
    await user.click(themeSwitch(FIRST.name));

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.profile.themesError);
    expect(themeSwitch(FIRST.name)).not.toBeChecked();
    expect(screen.getByText(`0 ${STR.profile.themesCount.many}`)).toBeInTheDocument();
  });
});

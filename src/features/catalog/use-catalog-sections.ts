import { useCallback, useState } from 'react';
import type { Idea, MasterGameSummary } from '@/api/catalog';
import { useIdeaOfToday, useCatalogIdeas } from './use-catalog-ideas';
import { useMasterGame, useMasterGames } from './use-master-games';


export type CatalogTabId = 'courses' | 'ideas' | 'games';


export function useCatalogTab() {
  const [tab, setTab] = useState<CatalogTabId>('courses');
  return { tab, setTab };
}


export function useIdeasSection() {
  const today = useIdeaOfToday();
  const archive = useCatalogIdeas();
  const [selected, setSelected] = useState<Idea | null>(null);

  const open = useCallback((idea: Idea) => setSelected(idea), []);
  const close = useCallback(() => setSelected(null), []);

  return {
    ideaOfToday: today.idea,
    ideaLoading: today.isLoading,
    ideaError: today.isError,
    ideaNotFound: today.notFound,
    archive: archive.ideas,
    archiveLoading: archive.isLoading,
    archiveError: archive.isError,
    selected,
    open,
    close,
  };
}


export function useGamesSection() {
  const list = useMasterGames();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const detail = useMasterGame(selectedId);

  const open = useCallback((game: MasterGameSummary) => setSelectedId(game.id), []);
  const close = useCallback(() => setSelectedId(null), []);

  return {
    games: list.games,
    gamesLoading: list.isLoading,
    gamesError: list.isError,
    selected: detail.game ?? null,
    detailLoading: detail.isLoading,
    detailError: detail.isError,
    open,
    close,
  };
}


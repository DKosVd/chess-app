import { useCallback } from 'react';
import { useLocation, useSearch } from 'wouter';
import { studyTabFromSearch, studyTabHref, type StudyTabId } from '@/features/studies/constants';


export function useStudiesTab(): { tab: StudyTabId; setTab: (tab: StudyTabId) => void } {
  const search = useSearch();
  const [, navigate] = useLocation();
  const tab = studyTabFromSearch(search);

  const setTab = useCallback(
    (next: StudyTabId) => {
      if (next === tab) return;
      navigate(studyTabHref(next), { replace: true });
    },
    [navigate, tab],
  );

  return { tab, setTab };
}

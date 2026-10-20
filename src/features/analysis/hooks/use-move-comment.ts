import { useCallback, useMemo, useState } from 'react';
import type { MoveListCommentEditor } from '@/features/board/components/move-list';
import type { MoveTree } from '@/lib/move-tree';


export function useMoveComment({
  tree,
  onSave,
}: {
  tree: MoveTree;
  onSave: (nodeId: string, text: string) => void;
}): MoveListCommentEditor {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const onStart = useCallback(
    (nodeId: string) => {
      setEditingId(nodeId);
      setDraft(tree.nodes.get(nodeId)?.comment ?? '');
    },
    [tree],
  );

  const onCancel = useCallback(() => {
    setEditingId(null);
    setDraft('');
  }, []);

  const onSubmit = useCallback(() => {
    if (editingId !== null) onSave(editingId, draft);
    setEditingId(null);
    setDraft('');
  }, [draft, editingId, onSave]);

  return useMemo(
    () => ({ editingId, draft, onStart, onChange: setDraft, onCancel, onSubmit }),
    [draft, editingId, onStart, onCancel, onSubmit],
  );
}

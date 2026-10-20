import { useCallback, useMemo, useState } from 'react';
import type { MoveListEvaluationEditor } from '@/features/board/components/move-list';
import { formatEvaluation, MATE_SCORE_CP } from '@/lib/format-eval';
import { parsePgnEval, type PgnEvaluation } from '@/lib/pgn-eval';
import type { MoveTree, NodeEvaluationData } from '@/lib/move-tree';
import { STR } from '@/ui/strings';


export function useMoveEval({
  tree,
  onSave,
}: {
  tree: MoveTree;
  onSave: (nodeId: string, data: NodeEvaluationData) => void;
}): MoveListEvaluationEditor {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [glyph, setGlyph] = useState<PgnEvaluation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onStart = useCallback(
    (nodeId: string) => {
      const node = tree.nodes.get(nodeId);
      setEditingId(nodeId);
      
      setText(node?.evalCp === undefined ? '' : formatEvaluation(node.evalCp));
      setGlyph(node?.evaluation ?? null);
      setError(null);
    },
    [tree],
  );

  const onCancel = useCallback(() => {
    setEditingId(null);
    setText('');
    setGlyph(null);
    setError(null);
  }, []);

  const onSubmit = useCallback(() => {
    if (editingId === null) return;
    const raw = text.trim();
    const evalCp = raw ? parseScore(raw) : undefined;
    if (raw && evalCp === undefined) {
      setError(STR.gameHistory.evalInvalid);
      return;
    }
    onSave(editingId, {
      ...(glyph ? { evaluation: glyph } : {}),
      ...(evalCp !== undefined ? { evalCp } : {}),
    });
    onCancel();
  }, [editingId, glyph, onCancel, onSave, text]);

  return useMemo(
    () => ({
      editingId,
      text,
      glyph,
      error,
      onStart,
      onTextChange: setText,
      onGlyphChange: setGlyph,
      onCancel,
      onSubmit,
    }),
    [editingId, error, glyph, onCancel, onStart, onSubmit, text],
  );
}


function parseScore(raw: string): number | undefined {
  if (raw === '+#' || raw === '#') return MATE_SCORE_CP;
  if (raw === '-#') return -MATE_SCORE_CP;
  return parsePgnEval(raw);
}

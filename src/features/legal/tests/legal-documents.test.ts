import { describe, expect, it } from 'vitest';
import {
  LEGAL_DOC_DATE_KIND,
  LEGAL_DOC_IDS,
  LEGAL_DOC_PATHS,
  LEGAL_DOC_TITLES,
  LEGAL_FOOTER_DOCS,
  legalDocOf,
} from '@/features/legal/constants';
import { LEGAL } from '@/ui/legal';


describe('Правовые документы: комплект', () => {
  it('у каждого документа есть текст, название и адрес', () => {
    for (const id of LEGAL_DOC_IDS) {
      const doc = LEGAL.documents[id];
      expect(doc, id).toBeDefined();
      expect(doc.title.trim(), id).not.toBe('');
      expect(doc.subtitle.trim(), id).not.toBe('');
      expect(doc.blocks.length, id).toBeGreaterThan(3);
      expect(LEGAL_DOC_TITLES[id].trim(), id).not.toBe('');
      expect(LEGAL_DOC_PATHS[id], id).toMatch(/^\/legal\//u);
      expect(LEGAL_DOC_DATE_KIND[id], id).toBeDefined();
    }
  });

  it('дата редакции заполнена и в текстах нет заглушек и заметок для разработчика', () => {
    expect(LEGAL.revision).toMatch(/^\d{2}\.\d{2}\.\d{4}$/u);

    for (const id of LEGAL_DOC_IDS) {
      const raw = JSON.stringify(LEGAL.documents[id]);
      for (const leftover of [
        '___',
        '☐',
        'Текст чекбокса',
        'Как разместить',
        'Инструкция по размещению',
      ]) {
        expect(raw, `${id}: «${leftover}»`).not.toContain(leftover);
      }
    }
  });

  it('адреса документов уникальны и каждый открывается по пути, в том числе с query и слэшем', () => {
    const paths = LEGAL_DOC_IDS.map((id) => LEGAL_DOC_PATHS[id]);
    expect(new Set(paths).size).toBe(paths.length);

    for (const id of LEGAL_DOC_IDS) {
      expect(legalDocOf(LEGAL_DOC_PATHS[id])).toBe(id);
      expect(legalDocOf(`${LEGAL_DOC_PATHS[id]}/`)).toBe(id);
      expect(legalDocOf(`${LEGAL_DOC_PATHS[id]}?from=footer`)).toBe(id);
    }
    expect(legalDocOf('/legal/unknown')).toBeNull();
    expect(legalDocOf('/')).toBeNull();
  });

  it('в подвале — политика ПД, политика cookie и оферта', () => {
    expect(LEGAL_FOOTER_DOCS).toEqual(['privacy', 'cookies', 'offer']);
  });
});

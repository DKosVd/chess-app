import type { LegalBlock } from '@/ui/legal';


export function LegalDocumentBlocks({ blocks }: { blocks: readonly LegalBlock[] }) {
  return (
    <div className="flex flex-col gap-3">
      {blocks.map((block, index) => {
        if (block.t === 'h') {
          return (
            <h2 key={`h-${index}`} className="mt-5 text-xl font-semibold text-ink">
              {block.text}
            </h2>
          );
        }
        if (block.t === 'ul') {
          return (
            <ul key={`ul-${index}`} className="flex list-disc flex-col gap-1.5 pl-5">
              {block.items.map((item, itemIndex) => (
                <li key={`${index}-${itemIndex}`}>{item}</li>
              ))}
            </ul>
          );
        }
        return <p key={`p-${index}`}>{block.text}</p>;
      })}
    </div>
  );
}

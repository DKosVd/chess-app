import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';




export function SettingSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col">{children}</CardContent>
    </Card>
  );
}

export interface SettingRowProps {
  
  icon: ReactNode;
  
  title: string;
  
  hint: string;
  
  marker?: string;
  
  layout?: 'inline' | 'stacked';
  children: ReactNode;
}


function SettingRowText({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="min-w-0">
      <p className="text-sm font-medium text-ink">{title}</p>
      
      <p className="mt-0.5 text-xs text-ink-2">{hint}</p>
    </div>
  );
}


export function SettingRow({
  icon,
  title,
  hint,
  marker,
  layout = 'inline',
  children,
}: SettingRowProps) {
  return (
    <div
      data-setting={marker}
      
      
      
      className="flex items-start gap-3 border-b border-border py-3 first:pt-0 last:border-b-0 last:pb-0"
    >
      <span aria-hidden="true" className="mt-0.5 shrink-0 text-ink-2 [&_svg]:size-4">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        {layout === 'inline' ? (
          <div className="flex items-start justify-between gap-3">
            <SettingRowText title={title} hint={hint} />
            <div className="shrink-0">{children}</div>
          </div>
        ) : (
          <>
            <SettingRowText title={title} hint={hint} />
            <div className="mt-2">{children}</div>
          </>
        )}
      </div>
    </div>
  );
}

import { Translate } from '@/lib/language';
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import type { BookingDraft } from '@/lib/booking';

export interface StepProps {
  draft: BookingDraft;
  update: (patch: Partial<BookingDraft>) => void;
  errors: Record<string, string>;
}

export function Field({ label, error, hint, htmlFor, children }: { label: string; error?: string; hint?: string; htmlFor?: string; children: ReactNode }) {
  const messageId = htmlFor && (error || hint) ? `${htmlFor}-message` : undefined;
  const control = isValidElement(children) && ['input', 'select', 'textarea'].includes(String(children.type))
    ? cloneElement(children as ReactElement<Record<string, unknown>>, { 'aria-invalid': error ? true : undefined, 'aria-describedby': messageId })
    : children;
  return (
    <Translate>
    <div>
      <label htmlFor={htmlFor} className="field-label">{label}</label>
      {control}
      {error ? (
        <p id={messageId} role="alert" className="mt-2 text-[14px] text-danger-300">{error}</p>
      ) : hint ? (
        <p id={messageId} className="mt-2 text-[14px] text-mist/80">{hint}</p>
      ) : null}
    </div>
    </Translate>
  );
}

export function StepTitle({ title, text }: { title: string; text?: string }) {
  return (
    <Translate>
    <div className="mb-8">
      <h2 className="text-[30px] font-medium text-ivory sm:text-[34px]">{title}</h2>
      {text && <p className="mt-2 text-[16px] text-mist">{text}</p>}
    </div>
    </Translate>
  );
}

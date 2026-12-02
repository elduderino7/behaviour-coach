// Shared building blocks for the "calm notebook" look (docs/visual-design.md).
// They only render text they are given: all wording comes from content JSON (rule 4).
import type { ComponentChildren } from 'preact';
import { tailoring } from './content';
import { ChevronRight } from './icons';

/** Three short bars plus "Step 2 of 3". Only for real sequences. */
export function StepProgress({ step, total, label }: { step: number; total: number; label: string }) {
  return (
    <div class="steps">
      <span class="step-bars" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} class={i < step ? 'reached' : ''} />
        ))}
      </span>
      <span class="step-label">{label}</span>
    </div>
  );
}

export interface RadioOption {
  value: string;
  label: string;
}

/** One list of native radio rows (arrow keys and screen readers work as usual). */
export function RadioList({
  name,
  legend,
  options,
  value,
  onChange,
  children,
}: {
  name: string;
  legend: string;
  options: RadioOption[];
  value: string | null | undefined;
  onChange: (value: string) => void;
  children?: ComponentChildren;
}) {
  return (
    <fieldset class="group">
      <legend class="question">{legend}</legend>
      <div class="list">
        {options.map((o) => (
          <label key={o.value} class={`row radio${value === o.value ? ' selected' : ''}`}>
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            <span class="row-text">{o.label}</span>
          </label>
        ))}
      </div>
      {children}
    </fieldset>
  );
}

/** A list container for navigation rows. */
export function NavList({ children, label }: { children: ComponentChildren; label?: string }) {
  return (
    <div class="list" role="list" aria-label={label}>
      {children}
    </div>
  );
}

type RowProps = {
  title: string;
  description?: string;
  tag?: string;
  /** Extra content under the title, such as a margin note. */
  extra?: ComponentChildren;
  /** Literata title, for skills and options. */
  serif?: boolean;
  quiet?: boolean;
  trailing?: ComponentChildren;
} & (
  | { onClick: () => void; href?: undefined }
  | { href: string; onClick?: () => void; target?: string; rel?: string }
);

/** A row that moves on when tapped: title, optional description, chevron on the right. */
export function NavRow(props: RowProps) {
  const { title, description, tag, extra, serif, quiet, trailing } = props;
  const inner = (
    <>
      <span class="row-main">
        {tag && <span class="badge">{tag}</span>}
        <span class={serif ? 'row-title serif' : 'row-title'}>{title}</span>
        {description && <span class="row-desc">{description}</span>}
        {extra}
      </span>
      {trailing ?? <ChevronRight />}
    </>
  );
  const cls = `row nav${quiet ? ' quiet' : ''}`;
  return (
    <div role="listitem">
      {props.href !== undefined ? (
        <a class={cls} href={props.href} target={props.target} rel={props.rel} onClick={props.onClick}>
          {inner}
        </a>
      ) : (
        <button type="button" class={cls} onClick={props.onClick}>
          {inner}
        </button>
      )}
    </div>
  );
}

/** "Because you said: …" as a margin note; the opening words carry a highlighter band. */
export function BecauseNote({ answer }: { answer: string }) {
  const [before, after = ''] = tailoring.because_you_said.split('{answer}');
  return (
    <span class="because">
      <span class="band">{before.trim()}</span> {answer}
      {after}
    </span>
  );
}

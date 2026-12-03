import { experience, modules } from '../content';
import type { ScreenProps } from '../App';
import { NavList, NavRow, StepProgress } from '../components';
import { nextRoundNumber } from '../state';

export function PickStrategy({ state, update, go }: ScreenProps) {
  const c = experience.quick_start.pick_strategy;
  const options = c.options.map((id) => modules.modules.find((m) => m.id === id)!);
  // The step counter only belongs to the fast start, not to "Try a different skill" later.
  const firstRun = nextRoundNumber(state) === 1;

  const choose = (id: string) => {
    update({ moduleId: id });
    go('how');
  };

  return (
    <section>
      {firstRun && <StepProgress step={2} total={3} label={c.progress} />}
      <h1>{c.title}</h1>
      <p class="intro">{c.intro}</p>
      <NavList label={c.title}>
        {options.map((m) => (
          <NavRow
            key={m.id}
            serif
            tag={m.id === c.recommended ? c.recommended_label : undefined}
            title={m.title}
            description={m.teaser}
            extra={
              <>
                {m.fit && <span class="row-desc fit">{m.fit}</span>}
                {m.id === c.recommended && <span class="margin-note">{c.recommended_note}</span>}
              </>
            }
            onClick={() => choose(m.id)}
          />
        ))}
      </NavList>
    </section>
  );
}
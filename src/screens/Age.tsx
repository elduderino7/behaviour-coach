import { useState } from 'preact/hooks';
import { experience, intake } from '../content';
import type { ScreenProps } from '../App';
import { NavList, NavRow, StepProgress } from '../components';

const question = intake.questions.find((q) => q.id === 'age_band')!;

export function Age({ update, go }: ScreenProps) {
  const [outside, setOutside] = useState(false);
  const options = question.options ?? [];
  const bands = options.filter((o) => o.value !== 'other');
  const other = options.find((o) => o.value === 'other');

  const choose = (band: string) => {
    update({ ageBand: band as '4-9' | '10-16', ageOutsideRange: outside });
    go('pick_strategy');
  };

  return (
    <section>
      <StepProgress step={1} total={3} label={experience.quick_start.age.progress} />
      <h1>{question.text}</h1>
      {outside && <p class="margin-note">{experience.quick_start.age.other_message}</p>}
      <NavList label={question.text}>
        {bands.map((o) => (
          <NavRow key={o.value} title={o.label} onClick={() => choose(o.value)} />
        ))}
        {other && !outside && <NavRow title={other.label} quiet onClick={() => setOutside(true)} />}
      </NavList>
    </section>
  );
}
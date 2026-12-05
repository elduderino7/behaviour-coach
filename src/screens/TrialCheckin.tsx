import { useState } from 'preact/hooks';
import { experience } from '../content';
import { BecauseNote, NavList, NavRow, RadioList } from '../components';
import type { ScreenProps } from '../App';
import { isAndroid } from '../calendar';
import { currentPlan, type AppState, type RoundCheckin } from '../state';
import { daysDone, iso, makePlan, nextRoundDays, roundDays, type PracticePlan } from '../trial';
import {
  hardRoundsInARow,
  resultFromTicks,
  roundNextStep,
  type Easier,
  type NextOption,
  type Result,
} from '../rounds';

const c = experience.trial_checkin;
type Band = '4-9' | '10-16';

export function easierLabel(value: string, band: Band): string {
  const o = c.easier_options.find((x) => x.value === value);
  if (!o) return value;
  return typeof o.label === 'string' ? o.label : o.label[band];
}

export function resultLabel(value: string): string {
  return c.result_options.find((x) => x.value === value)?.label ?? value;
}

/** The round check-in: how it went, what would make the next round easier, then the next step. */
export function TrialCheckin({ state, update, go }: ScreenProps) {
  const plan = currentPlan(state);
  const band: Band = state.ageBand ?? '4-9';
  const total = plan ? roundDays(plan).length : 3;
  const done = plan ? daysDone(plan, state.ticks) : 0;
  const [result, setResult] = useState<Result>(resultFromTicks(done, total));
  // undefined = not answered yet; null = skipped.
  const [easier, setEasier] = useState<Easier | null | undefined>(undefined);
  const [offerFull, setOfferFull] = useState(false);
  if (!plan) return null;

  const round = plan.round ?? 1;
  const skill = state.moduleId ?? 'm1_special_time';
  const step =
    easier === undefined
      ? null
      : roundNextStep({
          round,
          result,
          easier: easier ?? undefined,
          skill,
          hardRoundsInARowWithSkill: hardRoundsInARow(state.roundCheckins ?? [], skill),
        });

  const record = (choice: NextOption): Partial<AppState> => {
    const entry: RoundCheckin = {
      round,
      skill,
      daysDone: done,
      result,
      easier: easier ?? undefined,
      recommended: step!.recommended,
      choice,
      date: iso(new Date()),
    };
    return {
      trial: { ...plan, checkedIn: true },
      followUp: undefined,
      roundCheckins: [...(state.roundCheckins ?? []), entry],
    };
  };

  /** Next round: 3 more days at the same time, from today if the time is still ahead. */
  const nextRound = (choice: NextOption, short: boolean) => {
    const patch = record(choice);
    // Rounds always run on the next 3 days, weekends included (Tim, 5 Dec 2026);
    // plans saved with the old school-day rule continue every day from here.
    const rule = 'any';
    const next: PracticePlan = {
      ...makePlan(nextRoundDays(new Date(), rule, plan.time), plan.time, plan.whenLabel, rule),
      round: round + 1,
    };
    if (choice === 'keep_going_shorter') next.variant = 'shorter';
    else if (plan.variant === 'shorter' && easier !== 'ready_more') next.variant = 'shorter';
    if (choice === 'keep_going' && (easier === 'pushback' || easier === 'natural')) next.focus = easier;

    const full: Partial<AppState> = { ...patch, trial: next, phase: 'trial', short };
    // Android: the Google Calendar links are optional on the next screen.
    // Elsewhere the next screen asks first ("Add reminders" or "Not now").
    update({ ...full, reminders: isAndroid() ? 'google' : 'offer' });
    go('calendar');
  };

  const choose = (choice: NextOption) => {
    switch (choice) {
      case 'keep_going': {
        const readyForMore = easier === 'ready_more' || (easier === null && result !== 'none');
        const offer =
          round === 1 && readyForMore && skill === 'm1_special_time' && band === '4-9' && state.short;
        if (offer) setOfferFull(true);
        else nextRound(choice, state.short);
        return;
      }
      case 'keep_going_shorter':
      case 'keep_as_is':
        nextRound(choice, state.short);
        return;
      case 'change_time':
      case 'change':
        update(record(choice));
        go('how');
        return;
      case 'other_skill':
        update(record(choice));
        go('pick_strategy');
        return;
      case 'pause':
        // No new plan: This week offers "Plan the next round" whenever the parent is ready.
        update(record(choice));
        go('this_week');
        return;
      case 'rhythm':
        // The weekly rhythm starts with the weekly check-in (still to build, session 5).
        update({ ...record(choice), phase: 'weekly' });
        go('checkin');
        return;
    }
  };

  if (offerFull) {
    return (
      <section>
        <h1>{c.full_version_offer}</h1>
        <NavList label={c.full_version_offer}>
          <NavRow title={c.full_version_options[0]} onClick={() => nextRound('keep_going', false)} />
          <NavRow title={c.full_version_options[1]} onClick={() => nextRound('keep_going', true)} />
        </NavList>
      </section>
    );
  }

  const becauseAnswer = step
    ? step.because.kind === 'easier'
      ? easierLabel(step.because.value, band)
      : resultLabel(step.because.value)
    : '';

  return (
    <section>
      <h1>{round === 2 ? c.round2_title : c.title}</h1>
      {round === 2 && <p>{c.round2_intro}</p>}

      <RadioList
        name="result"
        legend={c.result_question}
        options={c.result_options}
        value={result}
        onChange={(v) => setResult(v as Result)}
      />

      <RadioList
        name="easier"
        legend={c.easier_question}
        options={c.easier_options.map((o) => ({ value: o.value, label: easierLabel(o.value, band) }))}
        value={easier}
        onChange={(v) => setEasier(v as Easier)}
      >
        <p class="margin-note">{c.easier_note}</p>
        {easier === undefined && (
          <button type="button" class="secondary" onClick={() => setEasier(null)}>
            {c.easier_skip}
          </button>
        )}
      </RadioList>

      {step && (
        <div class="group" aria-live="polite">
          <h2>{c.next_title}</h2>
          <p class="margin-note">{c.messages[step.message]}</p>
          <NavList label={c.next_title}>
            {step.options.map((o) => (
              <NavRow
                key={o}
                title={c.next_options[o]}
                tag={o === step.recommended ? c.recommended_label : undefined}
                extra={o === step.recommended ? <BecauseNote answer={becauseAnswer} /> : undefined}
                onClick={() => choose(o)}
              />
            ))}
          </NavList>
        </div>
      )}    </section>
  );
}

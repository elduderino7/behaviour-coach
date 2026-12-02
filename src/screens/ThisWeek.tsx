import { useState } from 'preact/hooks';
import { experience, fill, modules, ui } from '../content';
import { BecauseNote } from '../components';
import { Check } from '../icons';
import type { ScreenProps } from '../App';
import { currentPlan } from '../state';
import { daysDone, fromIso, iso } from '../trial';
import { moduleFor, planSentence, trialContent } from '../planText';
import { easierLabel } from './TrialCheckin';

/** Home screen. "I already do this" and Share come in later sessions. */
export function ThisWeek({ state, update, go }: ScreenProps) {
  const t = experience.this_week;
  const module = moduleFor(state);
  const bandId = state.ageBand ?? '4-9';
  const band = module.bands[bandId];
  const plan = currentPlan(state);
  const [short, setShort] = useState(state.short);
  const today = iso(new Date());
  const tickedToday = state.ticks.includes(today);

  const toggleShort = () => {
    setShort(!short);
    update({ short: !short });
  };
  const toggleDay = (day: string) =>
    update({
      ticks: state.ticks.includes(day) ? state.ticks.filter((d) => d !== day) : [...state.ticks, day],
    });
  const toggleTick = () => toggleDay(today);

  const checkinDue = plan && !plan.checkedIn && today >= plan.checkinDate;
  // Between rounds: the last round is checked in and no new one is planned (for example after "Pause here").
  const between = !!plan?.checkedIn;
  // Earlier days of this round, so a forgotten tick can still be added.
  const pastDays = plan && !between ? plan.days.filter((d) => d < today) : [];
  const weekly = state.phase === 'continue' || state.phase === 'weekly';

  // Tailored for this round by the last round check-in ("Because you said …").
  const last = state.roundCheckins?.[state.roundCheckins.length - 1];
  const becauseTag = (value: string) => <BecauseNote answer={easierLabel(value, bandId)} />;
  // A finished round's focus and shorter version end with it.
  const shorterRound = !between && plan?.variant === 'shorter';
  const focus = between ? undefined : plan?.focus;

  const example = (
    <>
      <h2>{t.example_title}</h2>
      {focus === 'natural' && becauseTag('natural')}
      <p>{band.example}</p>
    </>
  );
  const notWorking = (
    <>
      <h2>{t.not_working_title}</h2>
      {focus === 'pushback' && becauseTag('pushback')}
      <ul>
        {band.when_it_doesnt_work.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </>
  );

  return (
    <section>
      {modules.status === 'draft' && <p class="draft-label">{ui.draft_label}</p>}
      {plan && !between && <p class="plan-line">{planSentence(plan)}</p>}

      {between && (
        <div class="card">
          <h2>{t.between_title}</h2>
          <p>{t.between_body}</p>
          <button type="button" class="primary" onClick={() => go('how')}>
            {t.between_button}
          </button>
        </div>
      )}

      {checkinDue && (
        <button type="button" class="primary" onClick={() => go(weekly ? 'checkin' : 'trial_checkin')}>
          {weekly ? t.weekly_checkin_button : t.checkin_button}
        </button>
      )}

      <h1>{module.title}</h1>
      <p>{module.summary}</p>

      {focus === 'pushback' && notWorking}
      {focus === 'natural' && example}

      <div class="exercise">
        <h2>
          {t.practice_title}
          <span class="badge">
            {shorterRound ? t.shorter_label : short ? t.short_label : t.full_label}
          </span>
        </h2>
        {shorterRound ? (
          <>
            {last?.easier === 'shorter' && becauseTag('shorter')}
            <p>{trialContent(state, plan).event_notes}</p>
          </>
        ) : short ? (
          <p>{band.short_exercise}</p>
        ) : (
          <ol>
            {band.exercise.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}
        {!shorterRound && (
          <button type="button" class="link-button" onClick={toggleShort}>
            {short ? t.show_full : t.show_short}
          </button>
        )}
      </div>

      <div class="tick-box">
        <button type="button" class="tick" aria-pressed={tickedToday} onClick={toggleTick}>
          <Check />
          {tickedToday ? t.tick_done : t.tick_label}
        </button>
        {pastDays.length > 0 && (
          <>
            <p class="note">{t.tick_past_label}</p>
            <div class="chips small-gap">
              {pastDays.map((d) => (
                <button
                  key={d}
                  type="button"
                  class="chip day"
                  aria-pressed={state.ticks.includes(d)}
                  onClick={() => toggleDay(d)}
                >
                  {ui.weekdays_short[fromIso(d).getDay()]}
                </button>
              ))}
            </div>
          </>
        )}
        {plan && !between && (
          <p class="note">
            {fill(t.trial_days_display, { n: daysDone(plan, state.ticks), total: plan.days.length })}
          </p>
        )}
        <p class="note small">{t.tick_note}</p>
      </div>

      {focus !== 'natural' && example}
      {focus !== 'pushback' && notWorking}

      <details class="why">
        <summary>{t.why_title}</summary>
        <p>{module.how_it_works}</p>
        <p>{band.why}</p>
      </details>

      <p class="note">{modules.footer_every_module}</p>
    </section>
  );
}

import type { ComponentType } from 'react';
import { buildIcs } from '../domain/ics';
import { APPLIANCES, type Appliance, type PlanResult } from '../domain/planner';
import { formatHour } from '../domain/time';
import type { Objective } from '../domain/types';
import { useI18n } from '../i18n/useI18n';
import { BellIcon, CarIcon, DishIcon, WashIcon } from './Icons';
import { stagger } from './stagger';
import './Planner.css';

const ICONS: Record<Appliance['id'], ComponentType> = {
  wash: WashIcon,
  dish: DishIcon,
  car: CarIcon,
};

interface Props {
  appliance: Appliance;
  onApplianceChange: (appliance: Appliance) => void;
  objective: Objective;
  onObjectiveChange: (objective: Objective) => void;
  plan: PlanResult | null;
  bestRange: string | null;
  toCt: (eurMwh: number) => number;
}

export function Planner({
  appliance,
  onApplianceChange,
  objective,
  onObjectiveChange,
  plan,
  bestRange,
  toCt,
}: Props) {
  const { t, num } = useI18n();
  const name = t.appliances[appliance.id];

  function downloadReminder() {
    if (!plan) return;
    const ics = buildIcs({
      uid: `${appliance.id}-${plan.best.start}`,
      title: t.reminderTitle(name),
      description: t.reminderBody(num(toCt(plan.best.avgPrice), 1)),
      start: plan.best.start,
      durationMinutes: appliance.hours * 60,
    });
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `stromzeit-${appliance.id}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="card" style={stagger(4)} aria-labelledby="plan-title">
      <h2 id="plan-title" className="display">
        {t.planTitle}
      </h2>
      <div className="chips">
        {APPLIANCES.map((a) => {
          const Icon = ICONS[a.id];
          return (
            <button
              key={a.id}
              type="button"
              className="chip"
              aria-pressed={a.id === appliance.id}
              onClick={() => onApplianceChange(a)}
            >
              <Icon />
              {t.appliances[a.id]}
            </button>
          );
        })}
      </div>
      <div className="plan-meta">
        <span className="label">{t.duration(appliance.hours, num(appliance.kwh, 1))}</span>
        <div className="segmented" role="group" aria-label={t.objectiveGroup}>
          {(['price', 'co2'] as const).map((o) => (
            <button
              key={o}
              type="button"
              aria-pressed={objective === o}
              onClick={() => onObjectiveChange(o)}
            >
              {t.objective[o]}
            </button>
          ))}
        </div>
      </div>

      {plan ? (
        <div className="stat-grid" aria-live="polite">
          <div className="stat">
            <div className="label">{t.bestStart}</div>
            <div
              className="stat-value plan-start"
              data-testid="best-start"
              title={bestRange ?? undefined}
            >
              {formatHour(plan.best.start)}
            </div>
          </div>
          <div className="stat">
            <div className="label">{t.saving}</div>
            <div className="stat-value" data-testid="saving">
              {num(plan.savingEur, 2)} €
            </div>
          </div>
          <div className="stat">
            <div className="label">{t.co2Less}</div>
            <div className="stat-value">
              {plan.co2Reduction === null ? '–' : `${num(plan.co2Reduction * 100)} %`}
            </div>
          </div>
        </div>
      ) : (
        <p className="label">{t.noWindow}</p>
      )}

      <button type="button" className="btn-primary" onClick={downloadReminder} disabled={!plan}>
        <BellIcon size={18} />
        {t.remind}
      </button>
    </section>
  );
}

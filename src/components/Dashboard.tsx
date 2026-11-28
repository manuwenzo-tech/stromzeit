import { useMemo, useState } from 'react';
import { APPLIANCES, planAppliance, type Appliance } from '../domain/planner';
import { classifyPrices, priceCt } from '../domain/prices';
import { berlinParts, formatHour, nextDateKey, startOfHour } from '../domain/time';
import type { GridData, Objective, PriceMode } from '../domain/types';
import { useI18n } from '../i18n/useI18n';
import { clampBand, formatRange } from './format';
import { GreenRing } from './GreenRing';
import { HeroCard } from './HeroCard';
import { InfoIcon } from './Icons';
import { Planner } from './Planner';
import { PriceChart, type Day } from './PriceChart';
import { SolarCard } from './SolarCard';

interface Props {
  data: GridData;
  now: number;
  demo: boolean;
}

export function Dashboard({ data, now, demo }: Props) {
  const { t, lang } = useI18n();
  const [appliance, setAppliance] = useState<Appliance>(APPLIANCES[0]!);
  const [objective, setObjective] = useState<Objective>('price');
  const [priceMode, setPriceMode] = useState<PriceMode>('consumer');
  // null = follow the recommended window; a click on Today/Tomorrow pins the day.
  const [day, setDay] = useState<Day | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  const nowStart = startOfHour(now);
  const todayKey = berlinParts(now).dateKey;
  const tomorrowKey = nextDateKey(todayKey);
  const toCt = (eurMwh: number) => priceCt(eurMwh, priceMode);

  const byDay = useMemo(() => {
    const today = data.slots.filter((s) => berlinParts(s.start).dateKey === todayKey);
    const tomorrow = data.slots.filter((s) => berlinParts(s.start).dateKey === tomorrowKey);
    return { today, tomorrow };
  }, [data.slots, todayKey, tomorrowKey]);

  const plan = planAppliance(data.slots, appliance, now, objective, toCt);
  const bestIsTomorrow = plan ? berlinParts(plan.best.start).dateKey === tomorrowKey : false;
  const wantedDay: Day = day ?? (bestIsTomorrow ? 'tomorrow' : 'today');
  const activeDay: Day =
    wantedDay === 'tomorrow' && byDay.tomorrow.length > 0 ? 'tomorrow' : 'today';
  const daySlots = byDay[activeDay];
  // Price levels are relative to the visible day.
  const levels = useMemo(() => classifyPrices(daySlots.map((s) => s.priceEurMwh)), [daySlots]);
  const todayLevels = useMemo(
    () => classifyPrices(byDay.today.map((s) => s.priceEurMwh)),
    [byDay.today],
  );

  const startsNow = plan?.best.start === nowStart;
  const bestRange =
    plan && !startsNow ? formatRange(lang, plan.best.start, appliance.hours, bestIsTomorrow) : null;

  const firstDayIndex = data.slots.indexOf(daySlots[0]!);
  const band =
    plan && daySlots.length > 0
      ? clampBand(plan.best.index - firstDayIndex, appliance.hours, daySlots.length)
      : null;

  const currentIndex = byDay.today.findIndex((s) => s.start === nowStart);
  const current = byDay.today[currentIndex];
  const selectedStart =
    selected ??
    (activeDay === 'today' ? current?.start : band ? daySlots[band.from]?.start : undefined) ??
    daySlots[0]?.start ??
    null;
  const selectedSlot = data.slots.find((s) => s.start === selectedStart);

  function replan(nextAppliance: Appliance, nextObjective: Objective) {
    setAppliance(nextAppliance);
    setObjective(nextObjective);
    // Let the chart follow the new recommendation again.
    setDay(null);
    setSelected(null);
  }

  return (
    <main id="main" className="dashboard">
      {data.source === 'sample' && (
        <div className="banner" role="note">
          <InfoIcon size={18} />
          {demo ? t.demoBanner : t.fallbackBanner}
        </div>
      )}
      <div className="grid-top">
        <HeroCard
          hourLabel={formatHour(nowStart)}
          priceCt={current ? toCt(current.priceEurMwh) : null}
          level={current ? (todayLevels[currentIndex] ?? null) : null}
          applianceName={t.appliances[appliance.id]}
          bestRange={bestRange}
        />
        <GreenRing
          hourLabel={selectedStart === null ? '' : formatHour(selectedStart)}
          share={selectedSlot?.renewableShare ?? null}
          co2={selectedSlot?.co2 ?? null}
        />
      </div>
      <PriceChart
        slots={daySlots}
        levels={levels}
        toCt={toCt}
        selected={selectedStart}
        onSelect={setSelected}
        nowStart={nowStart}
        band={band}
        day={activeDay}
        onDayChange={(d) => {
          setDay(d);
          setSelected(null);
        }}
        hasTomorrow={byDay.tomorrow.length > 0}
        priceMode={priceMode}
        onPriceModeChange={setPriceMode}
      />
      <div className="grid-bottom">
        <Planner
          appliance={appliance}
          onApplianceChange={(a) => replan(a, objective)}
          objective={objective}
          onObjectiveChange={(o) => replan(appliance, o)}
          plan={plan}
          bestRange={bestRange}
          toCt={toCt}
        />
        <SolarCard />
      </div>
    </main>
  );
}

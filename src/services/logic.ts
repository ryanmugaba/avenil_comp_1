import { BrandingConfig, Participant } from '../types';

type AnyShift = Record<string, any>;
type AnyStaff = Record<string, any>;
type AnyIncident = Record<string, any>;

export interface SetupChecklistStatus {
  participantProfiles: boolean;
  medicationSchedules: boolean;
  bglSlidingScale: boolean;
  mealPlans: boolean;
  careProtocols: boolean;
  hourlyActivityOptions: boolean;
  staffRoster: boolean;
}

export interface TrendPoint {
  month: string;
  score: number;
}

export interface ComplianceSnapshot {
  aggregateScore: number;
  metrics: Array<{
    id: string;
    value: string | number;
    status: 'green' | 'amber' | 'red';
    description: string;
    actionRequired?: string;
    details: { label: string; value: string | number }[];
  }>;
  trendDelta: number;
}

export interface Anomaly {
  id: string;
  severity: 'low' | 'medium' | 'high';
  title: string;
  summary: string;
  recommendation: string;
}

const MEAL_REFUSAL_KEYWORDS = ['refused', '0%', 'declined'];

export const toDate = (value: any): Date | null => {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === 'number') {
    const numeric = new Date(value);
    return Number.isNaN(numeric.getTime()) ? null : numeric;
  }
  if (typeof value === 'string') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
};

const clampPercent = (value: number) => Math.max(0, Math.min(100, value));

const toStatus = (value: number): 'green' | 'amber' | 'red' => {
  if (value >= 85) return 'green';
  if (value >= 70) return 'amber';
  return 'red';
};

export const extractBglValues = (shifts: AnyShift[]): number[] => {
  const values: number[] = [];

  shifts.forEach((shift) => {
    if (Array.isArray(shift.tasks)) {
      shift.tasks.forEach((task: any) => {
        if (typeof task.bglValue === 'number' && Number.isFinite(task.bglValue)) {
          values.push(task.bglValue);
        }
      });
    }

    if (Array.isArray(shift.bgls)) {
      shift.bgls.forEach((entry: any) => {
        if (typeof entry === 'string') {
          const match = entry.match(/(\d+(\.\d+)?)/);
          if (match) values.push(parseFloat(match[1]));
        }
      });
    }
  });

  return values.filter((value) => Number.isFinite(value));
};

export const evaluateSetupChecklist = (
  participants: Participant[],
  branding: BrandingConfig | null,
  staffCount: number,
  rosterCount: number
): SetupChecklistStatus => {
  const activityOptions = branding?.features?.activityOptions || [];

  return {
    participantProfiles:
      participants.length > 0 &&
      participants.every((p) => Boolean(p.name && p.iddsiLevel && p.dietaryRequirements)),
    medicationSchedules: participants.some((p) => p.tasks?.some((t) => t.type === 'medication')),
    bglSlidingScale: participants.some((p) => Array.isArray(p.bglScale) && p.bglScale.length > 0),
    mealPlans: participants.some((p) => p.mealPlan && Object.keys(p.mealPlan).length > 0),
    careProtocols: participants.some((p) => Array.isArray(p.protocols) && p.protocols.length > 0),
    hourlyActivityOptions: activityOptions.length > 0,
    staffRoster: staffCount > 0 && rosterCount > 0,
  };
};

const monthlyKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

const getShiftDate = (shift: AnyShift): Date | null =>
  toDate(shift.completedAt) || toDate(shift.endTime) || toDate(shift.startTime) || toDate(shift.date);

const getMedicationTotals = (shifts: AnyShift[]) => {
  let scheduled = 0;
  let completed = 0;

  shifts.forEach((shift) => {
    if (Array.isArray(shift.tasks) && shift.tasks.length > 0) {
      shift.tasks
        .filter((task: any) => task.type === 'medication')
        .forEach((task: any) => {
          scheduled += 1;
          if (task.status === 'completed') completed += 1;
        });
      return;
    }

    if (Array.isArray(shift.meds)) {
      const total = shift.meds.length;
      scheduled += total;
      completed += total;
    }
  });

  const accuracy = scheduled > 0 ? (completed / scheduled) * 100 : 100;
  return { scheduled, completed, accuracy: clampPercent(accuracy) };
};

const getIddsiTotals = (shifts: AnyShift[]) => {
  let served = 0;
  let verified = 0;

  shifts.forEach((shift) => {
    if (Array.isArray(shift.tasks) && shift.tasks.length > 0) {
      const mealTasks = shift.tasks.filter((task: any) => task.type === 'meal');
      served += mealTasks.length;
      mealTasks.forEach((task: any) => {
        if (task.mealScanPhoto || task.mealScanResult) verified += 1;
      });
      return;
    }

    const meals = shift.nutrition?.meals;
    if (Array.isArray(meals)) {
      served += meals.length;
      if (shift.iddsiVerified) verified += meals.length;
    }
  });

  const rate = served > 0 ? (verified / served) * 100 : 0;
  return { served, verified, rate: clampPercent(rate) };
};

const getNoteCompletion = (shifts: AnyShift[]) => {
  const completed = shifts.filter(
    (shift) =>
      shift.noteCompleted === true ||
      (typeof shift.generalNotes === 'string' && shift.generalNotes.trim().length >= 20)
  ).length;

  return {
    completed,
    total: shifts.length,
    rate: shifts.length > 0 ? clampPercent((completed / shifts.length) * 100) : 0,
  };
};

const getHandoverCompletion = (shifts: AnyShift[]) => {
  const completed = shifts.filter((shift) => shift.handoverCompleted !== false).length;
  return {
    completed,
    total: shifts.length,
    rate: shifts.length > 0 ? clampPercent((completed / shifts.length) * 100) : 0,
  };
};

const getIncidentResolution = (incidents: AnyIncident[]) => {
  const resolved = incidents.filter((incident) => incident.status === 'Resolved' && incident.resolvedAt);
  if (resolved.length === 0) {
    return {
      open: incidents.filter((incident) => incident.status !== 'Resolved').length,
      avgDays: 0,
      resolvedCount: 0,
    };
  }

  const totalMs = resolved.reduce((acc, incident) => {
    const reported = toDate(incident.reportedAt);
    const resolvedAt = toDate(incident.resolvedAt);
    if (!reported || !resolvedAt) return acc;
    return acc + Math.max(0, resolvedAt.getTime() - reported.getTime());
  }, 0);

  return {
    open: incidents.filter((incident) => incident.status !== 'Resolved').length,
    avgDays: totalMs / resolved.length / (1000 * 60 * 60 * 24),
    resolvedCount: resolved.length,
  };
};

export const buildSixMonthTrend = (shifts: AnyShift[]): TrendPoint[] => {
  const now = new Date();
  const months: Date[] = [];

  for (let i = 5; i >= 0; i -= 1) {
    months.push(new Date(now.getFullYear(), now.getMonth() - i, 1));
  }

  const byMonth = new Map<string, AnyShift[]>();
  shifts.forEach((shift) => {
    const d = getShiftDate(shift);
    if (!d) return;
    const key = monthlyKey(d);
    const list = byMonth.get(key) || [];
    list.push(shift);
    byMonth.set(key, list);
  });

  const fallback = 80;

  return months.map((monthStart) => {
    const key = monthlyKey(monthStart);
    const monthShifts = byMonth.get(key) || [];
    if (monthShifts.length === 0) {
      return {
        month: monthStart.toLocaleString('en-AU', { month: 'short' }),
        score: fallback,
      };
    }

    const note = getNoteCompletion(monthShifts).rate;
    const handover = getHandoverCompletion(monthShifts).rate;
    const meds = getMedicationTotals(monthShifts).accuracy;
    const iddsi = getIddsiTotals(monthShifts).rate;
    const composite = (note * 0.3) + (handover * 0.25) + (meds * 0.3) + (iddsi * 0.15);

    return {
      month: monthStart.toLocaleString('en-AU', { month: 'short' }),
      score: Math.round(clampPercent(composite) * 10) / 10,
    };
  });
};

export const detectAnomalies = (shifts: AnyShift[]): Anomaly[] => {
  if (shifts.length === 0) return [];

  const anomalies: Anomaly[] = [];
  const sorted = [...shifts].sort((a, b) => {
    const aDate = getShiftDate(a)?.getTime() || 0;
    const bDate = getShiftDate(b)?.getTime() || 0;
    return aDate - bDate;
  });

  const recent = sorted.slice(-14);
  const firstHalf = recent.slice(0, Math.floor(recent.length / 2));
  const secondHalf = recent.slice(Math.floor(recent.length / 2));

  const avgBgl = (slice: AnyShift[]) => {
    const values = extractBglValues(slice);
    if (values.length === 0) return null;
    return values.reduce((acc, value) => acc + value, 0) / values.length;
  };

  const firstBgl = avgBgl(firstHalf);
  const secondBgl = avgBgl(secondHalf);
  if (firstBgl !== null && secondBgl !== null && secondBgl - firstBgl >= 1.2) {
    anomalies.push({
      id: 'bgl-trend-up',
      severity: 'high',
      title: 'BGL trend increasing',
      summary: `Average BGL increased from ${firstBgl.toFixed(1)} to ${secondBgl.toFixed(1)} mmol/L in recent shifts.`,
      recommendation: 'Review insulin sliding scale and meal intake logs with a team leader or nurse.',
    });
  }

  const avgFluids = (slice: AnyShift[]) => {
    const fluids = slice
      .map((shift) => Number(shift?.nutrition?.fluids ?? 0))
      .filter((value) => Number.isFinite(value));
    if (fluids.length === 0) return null;
    return fluids.reduce((acc, value) => acc + value, 0) / fluids.length;
  };

  const recentFluids = avgFluids(secondHalf);
  if (recentFluids !== null && recentFluids < 1200) {
    anomalies.push({
      id: 'fluid-low',
      severity: 'medium',
      title: 'Fluid intake below target',
      summary: `Average logged fluid intake is ${Math.round(recentFluids)}mL in recent shifts.`,
      recommendation: 'Prompt additional hydration rounds and verify all fluid entries are being recorded.',
    });
  }

  const mealRefusalRate = (slice: AnyShift[]) => {
    let meals = 0;
    let refusals = 0;

    slice.forEach((shift) => {
      const mealTasks = Array.isArray(shift.tasks)
        ? shift.tasks.filter((task: any) => task.type === 'meal')
        : [];
      meals += mealTasks.length;
      mealTasks.forEach((task: any) => {
        const note = String(task.notes || '').toLowerCase();
        if (MEAL_REFUSAL_KEYWORDS.some((keyword) => note.includes(keyword))) {
          refusals += 1;
        }
      });
    });

    return meals > 0 ? refusals / meals : 0;
  };

  const refusalRate = mealRefusalRate(secondHalf);
  if (refusalRate >= 0.3) {
    anomalies.push({
      id: 'meal-refusal',
      severity: 'medium',
      title: 'Meal refusal pattern detected',
      summary: `${Math.round(refusalRate * 100)}% of recent meal tasks were logged as partial or refused.`,
      recommendation: 'Escalate to care plan review and verify meal preferences or texture adjustments.',
    });
  }

  const behaviourRate = (slice: AnyShift[]) =>
    slice.reduce((acc, shift) => acc + (Array.isArray(shift.behaviours) ? shift.behaviours.length : 0), 0);

  if (behaviourRate(secondHalf) >= behaviourRate(firstHalf) + 3) {
    anomalies.push({
      id: 'behaviour-frequency-up',
      severity: 'high',
      title: 'Behaviour frequency rising',
      summary: 'Recent shifts show a noticeable increase in behaviour incidents.',
      recommendation: 'Review BSP triggers and ensure early de-escalation actions are documented each shift.',
    });
  }

  return anomalies;
};

export const buildComplianceSnapshot = (
  shifts: AnyShift[],
  incidents: AnyIncident[],
  staff: AnyStaff[],
  participants: Participant[]
): ComplianceSnapshot => {
  const note = getNoteCompletion(shifts);
  const handover = getHandoverCompletion(shifts);
  const meds = getMedicationTotals(shifts);
  const iddsi = getIddsiTotals(shifts);
  const incidentResolution = getIncidentResolution(incidents);

  const now = Date.now();
  const inThirtyDays = now + (30 * 24 * 60 * 60 * 1000);
  const screeningTotal = staff.length;
  const screeningExpiring = staff.filter((member) => {
    const expiry = toDate(member.screeningCheckExpiry);
    return expiry && expiry.getTime() >= now && expiry.getTime() <= inThirtyDays;
  }).length;
  const screeningValid = staff.filter((member) => {
    const expiry = toDate(member.screeningCheckExpiry);
    return expiry && expiry.getTime() > now;
  }).length;
  const screeningRate = screeningTotal > 0 ? (screeningValid / screeningTotal) * 100 : 0;

  const participantsWithAgreement = participants.filter((participant) => participant.isSetupComplete).length;
  const agreementRate = participants.length > 0 ? (participantsWithAgreement / participants.length) * 100 : 0;

  const composite = clampPercent(
    (note.rate * 0.2) +
    (handover.rate * 0.2) +
    (meds.accuracy * 0.25) +
    (iddsi.rate * 0.2) +
    (agreementRate * 0.15)
  );

  const metrics: ComplianceSnapshot['metrics'] = [
    {
      id: 'worker-screening',
      value: `${Math.round(screeningRate)}%`,
      status: toStatus(screeningRate),
      description: `${screeningValid} valid, ${screeningExpiring} expiring in 30 days`,
      actionRequired:
        screeningRate < 85 ? 'Update worker screening records and remove expired workers from active shifts.' : undefined,
      details: [
        { label: 'Total Active Workers', value: screeningTotal },
        { label: 'Valid Clearances', value: screeningValid },
        { label: 'Expiring (30d)', value: screeningExpiring },
      ],
    },
    {
      id: 'progress-notes',
      value: `${Math.round(note.rate)}%`,
      status: toStatus(note.rate),
      description: 'Shifts with completed audit-ready notes',
      actionRequired: note.rate < 85 ? 'Require end-of-shift note completion before clock-out.' : undefined,
      details: [
        { label: 'Total Shifts', value: note.total },
        { label: 'Completed Notes', value: note.completed },
        { label: 'Missing/Incomplete', value: note.total - note.completed },
      ],
    },
    {
      id: 'service-agreements',
      value: `${Math.round(agreementRate)}%`,
      status: toStatus(agreementRate),
      description: `${participantsWithAgreement}/${participants.length} participants marked setup-complete`,
      actionRequired: agreementRate < 90 ? 'Complete missing participant profile and service agreement setup.' : undefined,
      details: [
        { label: 'Active Participants', value: participants.length },
        { label: 'Setup Complete', value: participantsWithAgreement },
        { label: 'Pending Setup', value: participants.length - participantsWithAgreement },
      ],
    },
    {
      id: 'incident-reports',
      value: `${incidentResolution.open} Open`,
      status: incidentResolution.open > 0 ? 'red' : 'green',
      description: `${incidents.length} total incidents tracked`,
      actionRequired: incidentResolution.open > 0 ? 'Close open incidents and complete final sign-off.' : undefined,
      details: [
        { label: 'Open Incidents', value: incidentResolution.open },
        { label: 'Resolved Incidents', value: incidentResolution.resolvedCount },
        { label: 'Average Resolution Time', value: `${incidentResolution.avgDays.toFixed(1)} days` },
      ],
    },
    {
      id: 'medication-logs',
      value: `${meds.accuracy.toFixed(1)}%`,
      status: toStatus(meds.accuracy),
      description: 'Medication administration accuracy',
      actionRequired:
        meds.accuracy < 95 ? 'Audit missed medication tasks and reinforce six-rights workflow.' : undefined,
      details: [
        { label: 'Scheduled Doses', value: meds.scheduled },
        { label: 'Administered', value: meds.completed },
        { label: 'Missed/Declined', value: meds.scheduled - meds.completed },
      ],
    },
    {
      id: 'iddsi-compliance',
      value: `${iddsi.rate.toFixed(1)}%`,
      status: toStatus(iddsi.rate),
      description: 'Meals logged with IDDSI verification evidence',
      actionRequired:
        iddsi.rate < 85 ? 'Capture meal scan evidence for each served meal requiring texture verification.' : undefined,
      details: [
        { label: 'Meals Served', value: iddsi.served },
        { label: 'Verified with Scan', value: iddsi.verified },
        { label: 'Missing Verification', value: Math.max(0, iddsi.served - iddsi.verified) },
      ],
    },
    {
      id: 'shift-handovers',
      value: `${handover.rate.toFixed(1)}%`,
      status: toStatus(handover.rate),
      description: 'Shifts with completed handover summary',
      actionRequired:
        handover.rate < 90 ? 'Require handover completion before shift finalization.' : undefined,
      details: [
        { label: 'Total Shifts', value: handover.total },
        { label: 'Digital Handovers', value: handover.completed },
        { label: 'Incomplete', value: handover.total - handover.completed },
      ],
    },
  ];

  const trend = buildSixMonthTrend(shifts);
  const trendDelta =
    trend.length >= 2 ? Math.round((trend[trend.length - 1].score - trend[trend.length - 2].score) * 10) / 10 : 0;

  return {
    aggregateScore: Math.round(composite),
    metrics,
    trendDelta,
  };
};

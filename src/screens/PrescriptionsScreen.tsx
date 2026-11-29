import React, { useMemo, useState } from 'react';
import { Check, Pill, RefreshCw } from 'lucide-react';

interface Prescription {
  id: string;
  name: string;
  dosage: string;
  schedule: string;
  prescriber: string;
  date: string;
  refillsLeft: number;
}

const PRESCRIPTIONS: Prescription[] = [
  {
    id: '1',
    name: 'Aspirin',
    dosage: '100mg',
    schedule: 'Once daily with food',
    prescriber: 'Dr. John Smith',
    date: '2024-01-12',
    refillsLeft: 2,
  },
  {
    id: '2',
    name: 'Metformin',
    dosage: '500mg',
    schedule: 'Twice daily with meals',
    prescriber: 'Dr. Sunita Rao',
    date: '2024-02-15',
    refillsLeft: 1,
  },
];

const PrescriptionsScreen: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'requested'>('all');
  const [requestedIds, setRequestedIds] = useState<Record<string, boolean>>({});

  const visibleItems = useMemo(() => {
    if (filter === 'requested') {
      return PRESCRIPTIONS.filter((p) => requestedIds[p.id]);
    }
    return PRESCRIPTIONS;
  }, [filter, requestedIds]);

  const toggleRefill = (id: string) => {
    setRequestedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Prescriptions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            <span className="font-mono tabular-nums">{PRESCRIPTIONS.length}</span> active
            medications
          </p>
        </div>

        <div className="flex items-center gap-1 self-start rounded-xl bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            All Medications
          </button>
          <button
            type="button"
            onClick={() => setFilter('requested')}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'requested' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Refill Requested
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
        {visibleItems.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No refill requests yet.</p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-2 text-xs font-semibold text-[#2260FF] hover:underline cursor-pointer"
            >
              View all medications
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80">
            {visibleItems.map((item) => {
              const requested = Boolean(requestedIds[item.id]);
              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 sm:px-6"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2260FF]">
                      <Pill className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-baseline gap-2">
                        <h3 className="font-display text-base font-semibold text-slate-900">
                          {item.name}
                        </h3>
                        <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                          {item.dosage}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {item.schedule} <span aria-hidden="true">·</span> {item.prescriber}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Prescribed <span className="font-mono tabular-nums">{item.date}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">{item.refillsLeft}</span> refills
                        remaining
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleRefill(item.id)}
                    className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      requested
                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border border-slate-200 bg-white text-slate-800 hover:border-[#2260FF] hover:text-[#2260FF]'
                    }`}
                  >
                    {requested ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Refill Requested</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Request Refill</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default PrescriptionsScreen;

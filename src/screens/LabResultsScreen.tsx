import React, { useState } from 'react';
import { Activity, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';

interface LabResult {
  id: string;
  test: string;
  result: string;
  date: string;
  clinician: string;
  reference: string;
  notes: string;
}

const LAB_RESULTS: LabResult[] = [
  {
    id: '1',
    test: 'Complete Blood Panel (CBC)',
    result: 'Normal',
    date: '2024-01-12',
    clinician: 'Dr. Sunita Rao',
    reference: 'WBC 5.8 · RBC 4.7 · Hgb 14.2 g/dL',
    notes: 'All hematology markers fall comfortably within standard reference ranges.',
  },
  {
    id: '2',
    test: 'Chest X-Ray Screening',
    result: 'No Issues',
    date: '2024-02-15',
    clinician: 'Dr. John Smith',
    reference: 'Clear lung fields · Normal silhouette',
    notes: 'No acute cardiopulmonary abnormalities identified during imaging review.',
  },
];

const LabResultsScreen: React.FC = () => {
  const [expandedId, setExpandedId] = useState<string | null>('1');

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Lab Results
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          <span className="font-mono tabular-nums">{LAB_RESULTS.length}</span> diagnostic reports
          reviewed
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white divide-y divide-slate-200/80 overflow-hidden">
        {LAB_RESULTS.map((item) => {
          const isExpanded = expandedId === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 text-left transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2260FF]">
                    <Activity className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-base font-semibold text-slate-900">
                      {item.test}
                    </h3>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {item.result}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.clinician}</span>
                    </p>
                  </div>
                </div>

                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                )}
              </button>

              {isExpanded && (
                <div className="border-t border-slate-100 bg-[#FAFBFD] px-5 py-4 sm:px-6 pl-[74px]">
                  <p className="font-mono text-xs text-slate-600 tabular-nums">{item.reference}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{item.notes}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LabResultsScreen;

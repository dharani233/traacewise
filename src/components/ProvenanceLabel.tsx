export type ProvenanceKind =
  | 'sample_demo'
  | 'user_entered'
  | 'hindsight_memory'
  | 'hindsight_reflection'
  | 'groq_prediction'
  | 'actual_result';

const LABELS: Record<ProvenanceKind, { text: string; tone: string }> = {
  sample_demo: {
    text: 'Sample Demo Data',
    tone: 'text-[#9A6B16] dark:text-[#E5B85C]',
  },
  user_entered: {
    text: 'User Input',
    tone: 'text-slate-600 dark:text-slate-400',
  },
  hindsight_memory: {
    text: 'Hindsight Recalled Memory',
    tone: 'text-[#312E81] dark:text-[#A5B4FC]',
  },
  hindsight_reflection: {
    text: 'Hindsight Reflection',
    tone: 'text-[#4338CA] dark:text-[#C4B5FD]',
  },
  groq_prediction: {
    text: 'AI Prediction (Groq)',
    tone: 'text-[#6D28D9] dark:text-[#DDD6FE]',
  },
  actual_result: {
    text: 'Actual Recorded Outcome',
    tone: 'text-emerald-700 dark:text-emerald-400',
  },
};

export function ProvenanceLabel({
  kind,
  extra,
}: {
  kind: ProvenanceKind;
  extra?: string;
}) {
  const meta = LABELS[kind];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
      <span className={meta.tone}>{meta.text}</span>
      {extra ? (
        <>
          <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
            ·
          </span>
          <span className="text-slate-500 dark:text-slate-400">{extra}</span>
        </>
      ) : null}
    </span>
  );
}

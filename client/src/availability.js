// Hero status pill options; keys must match the server's Profile.availability enum.
export const AVAILABILITY = {
  open: { label: 'Open to opportunities', text: 'Available for new opportunities', dot: 'bg-emerald-500', ping: 'bg-emerald-400', pill: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
  casual: { label: 'Casually looking', text: 'Casually looking for opportunities', dot: 'bg-sky-500', ping: 'bg-sky-400', pill: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300' },
  available: { label: 'Available, quick replies', text: "Available, I'll respond quickly", dot: 'bg-violet-500', ping: 'bg-violet-400', pill: 'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300' },
  busy: { label: 'Busy, slow replies', text: 'Busy, responses may be delayed', dot: 'bg-amber-500', pill: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300' },
  hidden: { label: 'Hidden (no badge)' },
};
const WAVE_BASE =
  "bg-[radial-gradient(145%_95%_at_6%_12%,rgba(255,255,255,0.28)_0%,transparent_52%),radial-gradient(130%_105%_at_86%_78%,rgba(255,255,255,0.22)_0%,transparent_54%),radial-gradient(150%_115%_at_48%_-8%,rgba(255,255,255,0.16)_0%,transparent_60%)]";

const DIRECTION = "bg-linear-to-br";

export const bgGradient: Record<string, string> = {
  a: `${WAVE_BASE} ${DIRECTION} from-sky-400 via-blue-500 to-violet-500 dark:from-sky-300 dark:via-blue-400 dark:to-indigo-400`,
  b: `${WAVE_BASE} ${DIRECTION} from-blue-500 via-indigo-500 to-fuchsia-500 dark:from-blue-400 dark:via-indigo-400 dark:to-violet-400`,
  c: `${WAVE_BASE} ${DIRECTION} from-cyan-400 via-teal-500 to-green-500 dark:from-cyan-300 dark:via-teal-400 dark:to-emerald-400`,
  d: `${WAVE_BASE} ${DIRECTION} from-amber-400 via-orange-500 to-fuchsia-500 dark:from-amber-300 dark:via-orange-400 dark:to-rose-400`,
  e: `${WAVE_BASE} ${DIRECTION} from-emerald-500 via-teal-500 to-sky-500 dark:from-emerald-400 dark:via-teal-400 dark:to-cyan-400`,
  f: `${WAVE_BASE} ${DIRECTION} from-indigo-500 via-blue-500 to-zinc-500 dark:from-indigo-400 dark:via-blue-400 dark:to-slate-400`,
  g: `${WAVE_BASE} ${DIRECTION} from-sky-400 via-indigo-500 to-fuchsia-500 dark:from-sky-300 dark:via-indigo-400 dark:to-violet-400`,
  h: `${WAVE_BASE} ${DIRECTION} from-zinc-400 via-slate-500 to-stone-500 dark:from-zinc-300 dark:via-slate-400 dark:to-neutral-400`,
  i: `${WAVE_BASE} ${DIRECTION} from-blue-600 via-cyan-500 to-emerald-500 dark:from-blue-400 dark:via-cyan-400 dark:to-teal-400`,
  j: `${WAVE_BASE} ${DIRECTION} from-teal-500 via-emerald-500 to-amber-500 dark:from-teal-400 dark:via-emerald-400 dark:to-lime-300`,
  k: `${WAVE_BASE} ${DIRECTION} from-emerald-600 via-cyan-500 to-indigo-600 dark:from-emerald-400 dark:via-cyan-400 dark:to-blue-400`,
  l: `${WAVE_BASE} ${DIRECTION} from-amber-400 via-orange-500 to-rose-500 dark:from-amber-300 dark:via-orange-400 dark:to-red-400`,
  m: `${WAVE_BASE} ${DIRECTION} from-indigo-600 via-violet-500 to-fuchsia-500 dark:from-indigo-400 dark:via-violet-400 dark:to-purple-400`,
  n: `${WAVE_BASE} ${DIRECTION} from-violet-600 via-fuchsia-500 to-rose-500 dark:from-violet-400 dark:via-fuchsia-400 dark:to-pink-400`,
  o: `${WAVE_BASE} ${DIRECTION} from-slate-500 via-zinc-500 to-stone-500 dark:from-slate-400 dark:via-zinc-400 dark:to-neutral-400`,
  p: `${WAVE_BASE} ${DIRECTION} from-cyan-600 via-sky-500 to-indigo-600 dark:from-cyan-400 dark:via-sky-400 dark:to-blue-400`,
  q: `${WAVE_BASE} ${DIRECTION} from-slate-500 via-blue-500 to-violet-600 dark:from-slate-400 dark:via-blue-400 dark:to-indigo-400`,
  r: `${WAVE_BASE} ${DIRECTION} from-rose-500 via-pink-500 to-violet-600 dark:from-rose-400 dark:via-pink-400 dark:to-fuchsia-400`,
  s: `${WAVE_BASE} ${DIRECTION} from-slate-700 via-blue-600 to-slate-500 dark:from-slate-500 dark:via-blue-500 dark:to-indigo-400`,
  t: `${WAVE_BASE} ${DIRECTION} from-blue-600 via-teal-500 to-lime-500 dark:from-blue-400 dark:via-teal-400 dark:to-emerald-400`,
  u: `${WAVE_BASE} ${DIRECTION} from-teal-500 via-cyan-500 to-blue-500 dark:from-teal-400 dark:via-cyan-400 dark:to-sky-400`,
  v: `${WAVE_BASE} ${DIRECTION} from-blue-500 via-indigo-500 to-purple-500 dark:from-blue-400 dark:via-indigo-400 dark:to-violet-400`,
  w: `${WAVE_BASE} ${DIRECTION} from-emerald-500 via-teal-500 to-lime-500 dark:from-emerald-400 dark:via-teal-400 dark:to-green-400`,
  x: `${WAVE_BASE} ${DIRECTION} from-slate-600 via-blue-600 to-indigo-600 dark:from-slate-500 dark:via-slate-500 dark:to-blue-400`,
  y: `${WAVE_BASE} ${DIRECTION} from-amber-600 via-yellow-500 to-red-500 dark:from-amber-400 dark:via-yellow-400 dark:to-orange-400`,
  z: `${WAVE_BASE} ${DIRECTION} from-slate-500 via-blue-600 to-violet-600 dark:from-slate-400 dark:via-blue-500 dark:to-indigo-400`,
  default: `${WAVE_BASE} ${DIRECTION} from-slate-400 via-gray-500 to-zinc-600 dark:from-slate-300 dark:via-gray-400 dark:to-zinc-400`,
};

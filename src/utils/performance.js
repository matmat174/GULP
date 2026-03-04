// centralized constants and helpers for performance thresholds
export const PERFORMANCE_THRESHOLDS = {
  Galopin: { elite: 1700, good: 2200, fair: 2800 },
  Demi: { elite: 2800, good: 3400, fair: 4100 },
  Pinte: { elite: 4500, good: 5300, fair: 6400 },
  Litre: { elite: 8000, good: 9200, fair: 11400 },
};

export function getTimerColor(ms, format) {
  const threshold = PERFORMANCE_THRESHOLDS[format];
  if (!threshold) return "text-white";
  if (ms < threshold.elite) return "text-[#CEFF00]";
  if (ms < threshold.good) return "text-green-400";
  if (ms < threshold.fair) return "text-orange-500";
  return "text-red-500";
}

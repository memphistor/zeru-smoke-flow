/**
 * System zniżek za osiągnięcia.
 * - każdy ukończony moduł kursu: +10%
 * - każdy osiągnięty kamień milowy bez dymu: +5%
 * Maksymalna łączna zniżka: 90%.
 */
export const MODULE_DISCOUNT = 10;
export const MILESTONE_DISCOUNT = 5;
export const MAX_DISCOUNT = 90;

export const STREAK_MILESTONES = [1, 3, 7, 14, 30, 60, 90, 180, 365];

export interface DiscountBreakdown {
  fromModules: number;
  fromMilestones: number;
  total: number;
  completedModules: number;
  achievedMilestones: number;
  nextStep: string | null;
}

export const calculateDiscount = (
  completedModules: number,
  totalModules: number,
  streakDays: number
): DiscountBreakdown => {
  const achievedMilestones = STREAK_MILESTONES.filter((m) => streakDays >= m).length;
  const fromModules = completedModules * MODULE_DISCOUNT;
  const fromMilestones = achievedMilestones * MILESTONE_DISCOUNT;
  const total = Math.min(MAX_DISCOUNT, fromModules + fromMilestones);

  let nextStep: string | null = null;
  if (total >= MAX_DISCOUNT) {
    nextStep = null;
  } else if (completedModules < totalModules) {
    nextStep = `Ukończ kolejny moduł, aby zdobyć +${MODULE_DISCOUNT}% zniżki`;
  } else {
    const nextMilestone = STREAK_MILESTONES.find((m) => streakDays < m);
    nextStep = nextMilestone
      ? `Wytrzymaj ${nextMilestone} dni bez dymu, aby zdobyć +${MILESTONE_DISCOUNT}% zniżki`
      : null;
  }

  return {
    fromModules,
    fromMilestones,
    total,
    completedModules,
    achievedMilestones,
    nextStep,
  };
};

/** Kod rabatowy prezentowany użytkownikowi (deterministyczny na podstawie poziomu zniżki). */
export const getDiscountCode = (total: number) => `ZERO${total}`;

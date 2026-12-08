import { formatINR, fromPaise } from '../utils/money.js';

/**
 * Deterministic, transparent rule-based Purchase Evaluation Engine.
 * Evaluates a proposed purchase strictly without mutating stored balances.
 *
 * Decision rules:
 * - NOT RECOMMENDED:
 *     1. Projected balance < 0 (exceeds available balance)
 *     2. Projected balance is insufficient to cover active recurring monthly commitments
 *     3. Category budget would be exceeded AND remaining liquidity falls below safety buffer
 *        or overspend exceeds 25% of the category budget
 * - CONSIDER:
 *     1. Category budget exists and purchase exceeds it (when overall liquidity remains safe)
 *     2. Category budget exists and post-purchase utilization reaches >= 80%
 *     3. Projected balance drops below the safety buffer (15% of monthly income or ₹2,000)
 *     4. Active savings goals have an unmet gap and purchase uses > 25% of available balance
 *     5. No category budget configured and purchase uses > 30% of available balance
 * - SAFE:
 *     Sufficient balance, commitments covered, and within budget & buffer limits.
 */
export function evaluatePurchase(profile, proposal) {
  const { name, amountPaise, category, description = '' } = proposal;
  const { summary, budgetByCategory, savingsGoals, commitments, user } = profile;

  const currentAvailableBalancePaise = summary.availableBalancePaise;
  const projectedBalancePaise = currentAvailableBalancePaise - amountPaise;

  const monthlyIncomePaise = user.monthlyIncomePaise || 0;
  // Minimum safety buffer: 15% of monthly income or ₹2,000 (200,000 paise), whichever is larger
  const lowBalanceThresholdPaise = Math.max(
    200000,
    Math.round(monthlyIncomePaise * 0.15)
  );

  const activeCommitments = (commitments || []).filter((c) => c.active);
  const totalMonthlyCommitmentsPaise = activeCommitments.reduce(
    (sum, c) => sum + c.amountPaise,
    0
  );
  const balanceAfterCommitmentsPaise =
    projectedBalancePaise - totalMonthlyCommitmentsPaise;

  const categoryBudget = budgetByCategory?.[category] || null;
  const hasCategoryBudget = Boolean(categoryBudget);
  const allocatedCategoryBudgetPaise = categoryBudget ? categoryBudget.limitPaise : 0;
  const categorySpentPaise = categoryBudget
    ? categoryBudget.spentPaise
    : profile.monthlyCategoryTotals?.[category] || 0;
  const remainingCategoryBudgetBeforePaise = categoryBudget
    ? categoryBudget.remainingPaise
    : null;
  const remainingCategoryBudgetAfterPaise = categoryBudget
    ? remainingCategoryBudgetBeforePaise - amountPaise
    : null;

  const postPurchaseUtilizationPct =
    categoryBudget && allocatedCategoryBudgetPaise > 0
      ? Number(
          (((categorySpentPaise + amountPaise) / allocatedCategoryBudgetPaise) * 100).toFixed(1)
        )
      : null;

  const totalSavingsTargetPaise = summary.totalSavingsTargetPaise || 0;
  const totalSavedPaise = summary.totalSavedPaise || 0;
  const totalSavingsGapPaise = Math.max(0, totalSavingsTargetPaise - totalSavedPaise);
  const shareOfBalancePct =
    currentAvailableBalancePaise > 0
      ? Number(((amountPaise / currentAvailableBalancePaise) * 100).toFixed(1))
      : 100;

  const findings = [];
  let hasNotRecommended = false;
  let hasConsider = false;

  // Rule 1: Available Balance & Negative Balance Check
  if (currentAvailableBalancePaise <= 0 || projectedBalancePaise < 0) {
    hasNotRecommended = true;
    findings.push({
      rule: 'Available Balance Check',
      severity: 'critical',
      detail: `Purchase (${formatINR(amountPaise)}) exceeds your current available balance (${formatINR(currentAvailableBalancePaise)}), leaving a negative projected balance of ${formatINR(projectedBalancePaise)}.`,
    });
  } else if (projectedBalancePaise < lowBalanceThresholdPaise) {
    hasConsider = true;
    findings.push({
      rule: 'Liquidity Buffer Check',
      severity: 'warning',
      detail: `After this purchase, your projected balance (${formatINR(projectedBalancePaise)}) falls below the recommended safety buffer of ${formatINR(lowBalanceThresholdPaise)}.`,
    });
  } else {
    findings.push({
      rule: 'Available Balance Check',
      severity: 'pass',
      detail: `Projected balance remains healthy at ${formatINR(projectedBalancePaise)} (above the ${formatINR(lowBalanceThresholdPaise)} safety buffer).`,
    });
  }

  // Rule 2: Recurring Commitments Coverage
  if (totalMonthlyCommitmentsPaise > 0) {
    if (balanceAfterCommitmentsPaise < 0) {
      hasNotRecommended = true;
      findings.push({
        rule: 'Recurring Commitments Protection',
        severity: 'critical',
        detail: `You have ${formatINR(totalMonthlyCommitmentsPaise)} in active monthly commitments. This purchase leaves only ${formatINR(projectedBalancePaise)}, creating a ${formatINR(Math.abs(balanceAfterCommitmentsPaise))} shortfall against commitments.`,
      });
    } else {
      findings.push({
        rule: 'Recurring Commitments Protection',
        severity: 'pass',
        detail: `Active monthly commitments (${formatINR(totalMonthlyCommitmentsPaise)}) remain fully covered with ${formatINR(balanceAfterCommitmentsPaise)} left afterward.`,
      });
    }
  } else {
    findings.push({
      rule: 'Recurring Commitments Protection',
      severity: 'info',
      detail: 'No active monthly recurring commitments configured.',
    });
  }

  // Rule 3: Category Budget Check
  if (hasCategoryBudget) {
    const overspendPaise = Math.max(0, -remainingCategoryBudgetAfterPaise);
    const severeOverspend =
      allocatedCategoryBudgetPaise === 0 ||
      overspendPaise > Math.round(allocatedCategoryBudgetPaise * 0.25);

    if (remainingCategoryBudgetAfterPaise < 0) {
      if (projectedBalancePaise < lowBalanceThresholdPaise && severeOverspend) {
        hasNotRecommended = true;
        findings.push({
          rule: `${category} Category Budget`,
          severity: 'critical',
          detail: `Exceeds your ${category} monthly budget (${formatINR(allocatedCategoryBudgetPaise)}) by ${formatINR(overspendPaise)} while also dropping funds below your safety buffer.`,
        });
      } else {
        hasConsider = true;
        findings.push({
          rule: `${category} Category Budget`,
          severity: 'warning',
          detail: `Exceeds your remaining ${category} budget (${formatINR(remainingCategoryBudgetBeforePaise)}) by ${formatINR(overspendPaise)} (${postPurchaseUtilizationPct}% total utilization).`,
        });
      }
    } else if (postPurchaseUtilizationPct >= 80) {
      hasConsider = true;
      findings.push({
        rule: `${category} Category Budget`,
        severity: 'warning',
        detail: `Approaches your ${category} budget limit: ${postPurchaseUtilizationPct}% used, leaving ${formatINR(remainingCategoryBudgetAfterPaise)} for the rest of ${profile.month}.`,
      });
    } else {
      findings.push({
        rule: `${category} Category Budget`,
        severity: 'pass',
        detail: `Fits comfortably within your ${category} budget (${postPurchaseUtilizationPct}% used, ${formatINR(remainingCategoryBudgetAfterPaise)} remaining).`,
      });
    }
  } else {
    if (shareOfBalancePct > 30 && projectedBalancePaise >= 0) {
      hasConsider = true;
      findings.push({
        rule: `${category} Category Budget`,
        severity: 'warning',
        detail: `No monthly budget is set for ${category}, and this purchase consumes ${shareOfBalancePct}% of your available balance.`,
      });
    } else {
      findings.push({
        rule: `${category} Category Budget`,
        severity: 'info',
        detail: `No monthly budget configured for ${category} (current month spend in ${category}: ${formatINR(categorySpentPaise)}).`,
      });
    }
  }

  // Rule 4: Savings Goals Impact
  if (savingsGoals.length > 0 && totalSavingsGapPaise > 0) {
    if (shareOfBalancePct > 25 && projectedBalancePaise >= 0) {
      hasConsider = true;
      findings.push({
        rule: 'Savings Goals Impact',
        severity: 'warning',
        detail: `Consumes ${shareOfBalancePct}% of your available funds while ${formatINR(totalSavingsGapPaise)} remains to reach your ${savingsGoals.length} active savings goal(s).`,
      });
    } else {
      findings.push({
        rule: 'Savings Goals Impact',
        severity: 'pass',
        detail: `Leaves adequate liquidity alongside your ${savingsGoals.length} savings goal(s) (${formatINR(totalSavingsGapPaise)} remaining to target).`,
      });
    }
  }

  let decision = 'SAFE';
  if (hasNotRecommended) {
    decision = 'NOT RECOMMENDED';
  } else if (hasConsider) {
    decision = 'CONSIDER';
  }

  const criticalReasons = findings
    .filter((f) => f.severity === 'critical')
    .map((f) => f.detail);
  const warningReasons = findings
    .filter((f) => f.severity === 'warning')
    .map((f) => f.detail);

  let explanation = '';
  if (decision === 'NOT RECOMMENDED') {
    explanation = `Not Recommended: "${name}" (${formatINR(amountPaise)}) violates critical financial limits. ${criticalReasons.join(' ')}`;
  } else if (decision === 'CONSIDER') {
    explanation = `Proceed with Caution: "${name}" (${formatINR(amountPaise)}) is affordable right now, but requires trade-offs. ${warningReasons.join(' ')}`;
  } else {
    explanation = `Safe to Purchase: "${name}" (${formatINR(amountPaise)}) fits cleanly within your available balance (${formatINR(currentAvailableBalancePaise)}), covers all recurring commitments, and respects your category budget.`;
  }

  return {
    decision,
    explanation,
    proposal: {
      name,
      category,
      description,
      amountPaise,
      amount: fromPaise(amountPaise),
    },
    metrics: {
      month: profile.month,
      currentAvailableBalancePaise,
      currentAvailableBalance: fromPaise(currentAvailableBalancePaise),
      proposedAmountPaise: amountPaise,
      proposedAmount: fromPaise(amountPaise),
      projectedBalancePaise,
      projectedBalance: fromPaise(projectedBalancePaise),
      lowBalanceThresholdPaise,
      lowBalanceThreshold: fromPaise(lowBalanceThresholdPaise),
      hasCategoryBudget,
      allocatedCategoryBudgetPaise,
      allocatedCategoryBudget: hasCategoryBudget
        ? fromPaise(allocatedCategoryBudgetPaise)
        : null,
      categorySpentBeforePaise: categorySpentPaise,
      categorySpentBefore: fromPaise(categorySpentPaise),
      remainingCategoryBudgetBeforePaise,
      remainingCategoryBudgetBefore:
        remainingCategoryBudgetBeforePaise !== null
          ? fromPaise(remainingCategoryBudgetBeforePaise)
          : null,
      remainingCategoryBudgetAfterPaise,
      remainingCategoryBudgetAfter:
        remainingCategoryBudgetAfterPaise !== null
          ? fromPaise(remainingCategoryBudgetAfterPaise)
          : null,
      postPurchaseUtilizationPct,
      totalMonthlyCommitmentsPaise,
      totalMonthlyCommitments: fromPaise(totalMonthlyCommitmentsPaise),
      balanceAfterCommitmentsPaise,
      balanceAfterCommitments: fromPaise(balanceAfterCommitmentsPaise),
      savingsGoalCount: savingsGoals.length,
      totalSavingsGapPaise,
      totalSavingsGap: fromPaise(totalSavingsGapPaise),
      shareOfBalancePct,
    },
    findings,
  };
}

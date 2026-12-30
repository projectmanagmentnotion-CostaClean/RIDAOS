const roundEur = (value) => Math.round((value + Number.EPSILON) * 100) / 100

/**
 * Arithmetic-only Club scenario model. Every commercial input is mandatory;
 * this function has no policy defaults and is not connected to the storefront.
 */
export function simulateClubScenario(input) {
  if (!input || input.revenueBasis !== 'net_of_vat_discounts_and_refunds') {
    throw new TypeError('An explicit net revenue basis is required')
  }

  const {
    eligibleNetRevenueEur,
    contributionMarginRate,
    pointsPerEligibleEuro,
    euroPerPoint,
    expectedRedemptionRate,
    operatingCostEur,
  } = input
  const requiredValues = [
    eligibleNetRevenueEur,
    contributionMarginRate,
    pointsPerEligibleEuro,
    euroPerPoint,
    expectedRedemptionRate,
    operatingCostEur,
  ]
  if (!requiredValues.every((value) => typeof value === 'number' && Number.isFinite(value))) {
    throw new TypeError('All scenario inputs must be finite numbers')
  }
  if (eligibleNetRevenueEur < 0 || operatingCostEur < 0 || pointsPerEligibleEuro < 0 || euroPerPoint < 0) {
    throw new RangeError('Revenue, cost, earn rate and point value cannot be negative')
  }
  if (contributionMarginRate < 0 || contributionMarginRate > 1 || expectedRedemptionRate < 0 || expectedRedemptionRate > 1) {
    throw new RangeError('Margin and redemption rate must be between zero and one')
  }

  const pointsIssued = eligibleNetRevenueEur * pointsPerEligibleEuro
  const expectedPointsRedeemed = pointsIssued * expectedRedemptionRate
  const expectedRewardCostEur = roundEur(expectedPointsRedeemed * euroPerPoint)
  const operatingCostRoundedEur = roundEur(operatingCostEur)
  const programCostEur = roundEur(expectedRewardCostEur + operatingCostRoundedEur)
  const contributionBeforeProgramEur = roundEur(eligibleNetRevenueEur * contributionMarginRate)
  const netContributionAfterProgramEur = roundEur(contributionBeforeProgramEur - programCostEur)

  const resultValues = [
    pointsIssued,
    expectedPointsRedeemed,
    expectedRewardCostEur,
    operatingCostRoundedEur,
    programCostEur,
    contributionBeforeProgramEur,
    netContributionAfterProgramEur,
  ]
  if (!resultValues.every(Number.isFinite)) {
    throw new RangeError('Scenario metrics exceeded the supported numeric range')
  }

  return Object.freeze({
    revenueBasis: input.revenueBasis,
    pointsIssued,
    expectedPointsRedeemed,
    expectedRewardCostEur,
    operatingCostEur: operatingCostRoundedEur,
    programCostEur,
    contributionBeforeProgramEur,
    netContributionAfterProgramEur,
    additionalContributionToBreakEvenEur: programCostEur,
  })
}


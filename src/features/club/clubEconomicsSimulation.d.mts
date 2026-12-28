export type ClubScenarioInput = {
  revenueBasis: 'net_of_vat_discounts_and_refunds'
  eligibleNetRevenueEur: number
  contributionMarginRate: number
  pointsPerEligibleEuro: number
  euroPerPoint: number
  expectedRedemptionRate: number
  operatingCostEur: number
}

export type ClubScenarioResult = Readonly<{
  revenueBasis: 'net_of_vat_discounts_and_refunds'
  pointsIssued: number
  expectedPointsRedeemed: number
  expectedRewardCostEur: number
  operatingCostEur: number
  programCostEur: number
  contributionBeforeProgramEur: number
  netContributionAfterProgramEur: number
  additionalContributionToBreakEvenEur: number
}>

export function simulateClubScenario(input: ClubScenarioInput): ClubScenarioResult

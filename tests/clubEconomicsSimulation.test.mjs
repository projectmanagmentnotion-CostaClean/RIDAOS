import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { simulateClubScenario } from '../src/features/club/clubEconomicsSimulation.mjs'

const scenario = {
  revenueBasis: 'net_of_vat_discounts_and_refunds',
  eligibleNetRevenueEur: 1000,
  contributionMarginRate: 0.35,
  pointsPerEligibleEuro: 1,
  euroPerPoint: 0.01,
  expectedRedemptionRate: 0.5,
  operatingCostEur: 20,
}

test('Club scenario model calculates only from explicit scenario inputs', () => {
  assert.deepEqual(simulateClubScenario(scenario), {
    revenueBasis: 'net_of_vat_discounts_and_refunds',
    pointsIssued: 1000,
    expectedPointsRedeemed: 500,
    expectedRewardCostEur: 5,
    operatingCostEur: 20,
    programCostEur: 25,
    contributionBeforeProgramEur: 350,
    netContributionAfterProgramEur: 325,
    additionalContributionToBreakEvenEur: 25,
  })
})

test('Club scenario model rejects omitted basis or economic inputs', () => {
  assert.throws(() => simulateClubScenario({ ...scenario, revenueBasis: undefined }), /explicit net revenue basis/)
  assert.throws(() => simulateClubScenario({ ...scenario, euroPerPoint: undefined }), /finite numbers/)
})

test('Club scenario model rejects impossible margin, redemption, and negative-cost inputs', () => {
  assert.throws(() => simulateClubScenario({ ...scenario, contributionMarginRate: 1.01 }), /between zero and one/)
  assert.throws(() => simulateClubScenario({ ...scenario, expectedRedemptionRate: -0.1 }), /between zero and one/)
  assert.throws(() => simulateClubScenario({ ...scenario, operatingCostEur: -1 }), /cannot be negative/)
})

test('zero eligible revenue yields no assumed reward cost or policy', () => {
  const result = simulateClubScenario({ ...scenario, eligibleNetRevenueEur: 0 })
  assert.equal(result.pointsIssued, 0)
  assert.equal(result.expectedRewardCostEur, 0)
  assert.equal(result.programCostEur, 20)
})

test('Club scenario model rejects finite inputs whose derived metrics overflow', () => {
  assert.throws(
    () => simulateClubScenario({ ...scenario, eligibleNetRevenueEur: Number.MAX_VALUE, pointsPerEligibleEuro: 2 }),
    /supported numeric range/,
  )
  assert.throws(
    () => simulateClubScenario({ ...scenario, eligibleNetRevenueEur: Number.MAX_VALUE, contributionMarginRate: 1 }),
    /supported numeric range/,
  )
})

test('Club scenario UI is local-only, has no commercial defaults, and uses the explicit-input model', async () => {
  const page = await readFile(new URL('../src/pages/ClubScenarioCalculator.tsx', import.meta.url), 'utf8')
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
  assert.match(page, /simulateClubScenario\(input\)/)
  assert.match(page, /eligibleNetRevenueEur: ''/)
  assert.match(page, /contributionMarginPercent: ''/)
  assert.match(page, /pointsPerEligibleEuro: ''/)
  assert.match(page, /euroPerPoint: ''/)
  assert.match(page, /expectedRedemptionPercent: ''/)
  assert.match(page, /operatingCostEur: ''/)
  assert.match(page, /no se guardan ni se transmiten/)
  assert.doesNotMatch(page, /fetch\(|localStorage|sessionStorage|createOrder|saveCustomer/i)
  assert.match(app, /import\.meta\.env\.DEV \? \{ '#\/dev\/club-simulation': 'clubSimulation'/)
  assert.match(app, /const ClubScenarioCalculator: ComponentType = import\.meta\.env\.DEV[\s\S]*?: NotFoundPage/)
})


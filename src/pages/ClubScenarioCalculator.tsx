import { useMemo, useState } from 'react'
import PageShell from '../components/PageShell'
import SectionHeader from '../components/SectionHeader'
import { simulateClubScenario, type ClubScenarioInput } from '../features/club/clubEconomicsSimulation.mjs'
import './ClubScenarioCalculator.css'

type ScenarioField = 'eligibleNetRevenueEur' | 'contributionMarginPercent' | 'pointsPerEligibleEuro' | 'euroPerPoint' | 'expectedRedemptionPercent' | 'operatingCostEur'

const fields: ReadonlyArray<{ key: ScenarioField; label: string; hint: string }> = [
  { key: 'eligibleNetRevenueEur', label: 'Ingresos netos elegibles (€)', hint: 'Después de IVA, descuentos y devoluciones.' },
  { key: 'contributionMarginPercent', label: 'Margen de contribución antes del Club (%)', hint: 'Dato que debe aportar Finanzas o Comercial.' },
  { key: 'pointsPerEligibleEuro', label: 'Puntos por euro elegible', hint: 'Valor de escenario, sin política predeterminada.' },
  { key: 'euroPerPoint', label: 'Valor de coste por punto (€)', hint: 'Coste estimado por punto canjeado.' },
  { key: 'expectedRedemptionPercent', label: 'Tasa de canje esperada (%)', hint: 'Estimación del escenario, no compromiso.' },
  { key: 'operatingCostEur', label: 'Costes operativos del escenario (€)', hint: 'Importe explícito; no se estima automáticamente.' },
]

const parseDecimal = (raw: string) => {
  const value = raw.trim()
  if (!value || (value.includes(',') && value.includes('.'))) return null
  const parsed = Number(value.replace(',', '.'))
  return Number.isFinite(parsed) ? parsed : null
}

const formatEuro = (value: number) => new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
}).format(value)

const formatNumber = (value: number) => new Intl.NumberFormat('es-ES', {
  maximumFractionDigits: 2,
}).format(value)

function ClubScenarioCalculator() {
  const [values, setValues] = useState<Record<ScenarioField, string>>({
    eligibleNetRevenueEur: '',
    contributionMarginPercent: '',
    pointsPerEligibleEuro: '',
    euroPerPoint: '',
    expectedRedemptionPercent: '',
    operatingCostEur: '',
  })

  const calculation = useMemo(() => {
    const parsed = Object.fromEntries(fields.map(({ key }) => [key, parseDecimal(values[key])])) as Record<ScenarioField, number | null>
    const hasInvalidInput = fields.some(({ key }) => values[key].trim() !== '' && parsed[key] === null)
    if (hasInvalidInput) return { result: null, error: 'Introduce un número válido. Puedes usar coma o punto decimal.' }
    if (fields.some(({ key }) => parsed[key] === null)) return { result: null, error: '' }

    const input: ClubScenarioInput = {
      revenueBasis: 'net_of_vat_discounts_and_refunds',
      eligibleNetRevenueEur: parsed.eligibleNetRevenueEur as number,
      contributionMarginRate: (parsed.contributionMarginPercent as number) / 100,
      pointsPerEligibleEuro: parsed.pointsPerEligibleEuro as number,
      euroPerPoint: parsed.euroPerPoint as number,
      expectedRedemptionRate: (parsed.expectedRedemptionPercent as number) / 100,
      operatingCostEur: parsed.operatingCostEur as number,
    }

    try {
      return { result: simulateClubScenario(input), error: '' }
    } catch (cause) {
      return {
        result: null,
        error: cause instanceof RangeError
          ? 'El margen y la tasa de canje deben estar entre 0 y 100 %. Los demás valores no pueden ser negativos.'
          : 'Revisa los valores requeridos del escenario.',
      }
    }
  }, [values])

  return (
    <PageShell className="premium-page club-scenario-page">
      <SectionHeader
        className="premium-hero"
        description="Calcula un escenario con tus propios datos. No define tasas, recompensas ni condiciones del programa."
        eyebrow="Herramientas de desarrollo"
        hero
        stickerWords={['club', 'scenario']}
        title="Simulación económica de Club"
        titleLines={['CLUB', 'SIMULACIÓN']}
      />

      <section aria-label="Simulación económica del Club" className="content-section club-scenario-layout">
        <form className="content-card club-scenario-form" onSubmit={(event) => event.preventDefault()}>
          <div>
            <p className="section-label">Entradas requeridas</p>
            <h2>Introduce los datos del escenario.</h2>
            <p>La base de ingresos es neta de IVA, descuentos y devoluciones. Ningún campo tiene un valor inicial.</p>
          </div>

          {fields.map(({ key, label, hint }) => (
            <label className="field-group" htmlFor={`club-scenario-${key}`} key={key}>
              <span className="field-label">{label}</span>
              <input
                aria-describedby={`club-scenario-hint-${key}`}
                aria-invalid={values[key].trim() !== '' && parseDecimal(values[key]) === null}
                autoComplete="off"
                id={`club-scenario-${key}`}
                inputMode="decimal"
                maxLength={20}
                onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))}
                type="text"
                value={values[key]}
              />
              <small id={`club-scenario-hint-${key}`}>{hint}</small>
            </label>
          ))}

          <p className="club-scenario-local-note" role="note">
            Cálculo local y temporal: los valores no se guardan ni se transmiten. Este panel no activa RIDAOS Club ni crea un saldo.
          </p>
        </form>

        <aside aria-label="Resultados del escenario" className="content-card club-scenario-results" aria-live="polite">
          <p className="section-label">Resultado del escenario</p>
          {calculation.error ? <p className="field-error" role="alert">{calculation.error}</p> : null}
          {!calculation.result && !calculation.error ? <div className="empty-state" role="status">
            <h2>Introduce todos los valores.</h2>
            <p>Los resultados aparecerán cuando el escenario esté completo y dentro de rango.</p>
          </div> : null}
          {calculation.result ? <>
            <dl className="club-scenario-metrics">
              <div><dt>Puntos emitidos en el escenario</dt><dd>{formatNumber(calculation.result.pointsIssued)}</dd></div>
              <div><dt>Puntos que se espera canjear</dt><dd>{formatNumber(calculation.result.expectedPointsRedeemed)}</dd></div>
              <div><dt>Coste esperado de recompensas</dt><dd>{formatEuro(calculation.result.expectedRewardCostEur)}</dd></div>
              <div><dt>Costes operativos</dt><dd>{formatEuro(calculation.result.operatingCostEur)}</dd></div>
              <div><dt>Coste total del programa</dt><dd>{formatEuro(calculation.result.programCostEur)}</dd></div>
              <div><dt>Contribución antes del programa</dt><dd>{formatEuro(calculation.result.contributionBeforeProgramEur)}</dd></div>
              <div className="club-scenario-metrics__result"><dt>Contribución neta tras coste Club</dt><dd>{formatEuro(calculation.result.netContributionAfterProgramEur)}</dd></div>
              <div><dt>Contribución adicional para equilibrio</dt><dd>{formatEuro(calculation.result.additionalContributionToBreakEvenEur)}</dd></div>
            </dl>
            <p className="club-scenario-local-note">El resultado es una simulación aritmética. No incluye retención, impuestos, fraude, caducidad ni efectos de cohortes.</p>
          </> : null}
        </aside>
      </section>
    </PageShell>
  )
}

export default ClubScenarioCalculator

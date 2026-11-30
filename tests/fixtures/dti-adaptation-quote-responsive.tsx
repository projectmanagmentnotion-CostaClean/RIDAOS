import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DtiAdaptationQuoteCard } from '../../src/features/dtf/components/DtiAdaptationQuoteCard'
import type { DtiAdaptationQuote } from '../../src/features/dtf/useDtiGuestOrder'

const params = new URLSearchParams(location.search)
const state = params.get('state') ?? 'awaiting_customer_approval'
const quote: DtiAdaptationQuote | null = state === 'pending-valuation' ? null : {
  id: 'local-synthetic-quote-fixture', quote_version: 2, hours: 2,
  hourly_rate_cents: 3500, net_cents: 7000, vat_cents: 1470,
  total_cents: 8470, status: state, created_at: '2026-11-30T12:00:00.000Z',
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <p role="note">Fixture sintética local para responsive. No representa un presupuesto, pedido ni pago.</p>
    <DtiAdaptationQuoteCard
      requested={state !== 'not-requested'}
      quote={quote}
      orderToken="local-synthetic-order-token-for-fixture"
      onRefresh={async () => undefined}
    />
  </StrictMode>,
)

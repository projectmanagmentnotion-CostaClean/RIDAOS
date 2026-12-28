import assert from 'node:assert/strict'
import test from 'node:test'
import { renderCommerceMarketingEmailDraft } from '../src/features/email-experience/marketingEmailDrafts.mjs'

const unsubscribeUrl = 'https://ridaosprint.com/marketing/baja?token=synthetic'
const allowedOrigin = 'https://ridaosprint.com'

test('marketing email drafts are labelled non-sendable and require an unsubscribe route', () => {
  const draft = renderCommerceMarketingEmailDraft({ templateKey: 'club_news', unsubscribeUrl, allowedOrigin })

  assert.equal(draft.category, 'marketing')
  assert.equal(draft.requiresConsent, true)
  assert.equal(draft.sendable, false)
  assert.equal(draft.templateKey, 'club_news')
  assert.ok(draft.text.includes(unsubscribeUrl))
  assert.ok(draft.html.includes('href="https://ridaosprint.com/marketing/baja?token=synthetic"'))

  const hashRouteDraft = renderCommerceMarketingEmailDraft({
    templateKey: 'club_news',
    unsubscribeUrl: 'https://ridaosprint.com/#/marketing/baja?token=synthetic',
    allowedOrigin,
  })
  assert.ok(hashRouteDraft.text.includes('https://ridaosprint.com/#/marketing/baja?token=synthetic'))
})

test('marketing email drafts support light, dark and narrow screen rendering', () => {
  const draft = renderCommerceMarketingEmailDraft({ templateKey: 'birthday', unsubscribeUrl, allowedOrigin })

  assert.ok(draft.html.includes('name="color-scheme" content="light dark"'))
  assert.ok(draft.html.includes('prefers-color-scheme:dark'))
  assert.ok(draft.html.includes('max-width:480px'))
})

test('marketing email draft renderer rejects non-HTTPS unsubscribe routes and unknown templates', () => {
  assert.throws(
    () => renderCommerceMarketingEmailDraft({ templateKey: 'birthday', unsubscribeUrl: 'http://ridaosprint.com/marketing/baja', allowedOrigin }),
    /HTTPS Ridaos unsubscribe URL/,
  )
  assert.throws(
    () => renderCommerceMarketingEmailDraft({ templateKey: 'birthday', unsubscribeUrl: 'https://attacker.example/marketing/baja', allowedOrigin }),
    /configured origin is required/,
  )
  assert.throws(
    () => renderCommerceMarketingEmailDraft({ templateKey: 'birthday', unsubscribeUrl: 'https://ridaosprint.com/other', allowedOrigin }),
    /configured origin is required/,
  )
  assert.throws(
    () => renderCommerceMarketingEmailDraft({ templateKey: 'unknown', unsubscribeUrl, allowedOrigin }),
    /Unsupported marketing draft/,
  )
})

test('marketing email draft rejects redirect and ambiguous unsubscribe token parameters', () => {
  for (const candidate of [
    'https://ridaosprint.com/marketing/baja?token=synthetic&redirect=https%3A%2F%2Fattacker.invalid',
    'https://ridaosprint.com/marketing/baja?token=first&token=second',
    'https://ridaosprint.com/#/marketing/baja?token=synthetic&redirect=https%3A%2F%2Fattacker.invalid',
    'https://ridaosprint.com/#/marketing/baja?token=first&token=second',
    'https://ridaosprint.com/marketing/baja?token=not%20a%20token',
    'https://ridaosprint.com/marketing/baja?token=synthetic#/other',
  ]) {
    assert.throws(
      () => renderCommerceMarketingEmailDraft({ templateKey: 'club_news', unsubscribeUrl: candidate, allowedOrigin }),
      /configured origin is required/,
      candidate,
    )
  }
})

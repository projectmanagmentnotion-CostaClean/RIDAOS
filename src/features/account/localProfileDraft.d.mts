export type LocalProfileField = 'name' | 'email' | 'phone' | 'company'
export type LocalProfileDraft = { name: string; email: string; phone: string; company: string }
export type LocalProfileDraftResult =
  | { status: 'invalid'; field: LocalProfileField }
  | { status: 'valid'; value: LocalProfileDraft }

export function normalizeLocalProfileDraft(input: unknown): LocalProfileDraftResult


import { afterEach, describe, expect, it, vi } from 'vitest'

const POLICY_ID = '7654321'

async function loadWithSwitchOff() {
  vi.resetModules()
  vi.stubEnv('PUBLIC_IUBENDA_COOKIE_POLICY_ID', POLICY_ID)
  vi.stubEnv('IUBENDA_DOCUMENTS_API', 'false')
  return (await import('@/lib/legal/documents')).getLegalDoc
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  vi.resetModules()
})

describe("getLegalDoc — l'interruttore dell'API dei documenti spento", () => {
  it("non chiama l'API anche con la policy configurata", async () => {
    const getLegalDoc = await loadWithSwitchOff()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    expect(await getLegalDoc('privacy')).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('in produzione restituisce null invece di fallire', async () => {
    vi.stubEnv('PROD', true)
    const getLegalDoc = await loadWithSwitchOff()
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 403 } as Response)

    await expect(getLegalDoc('cookie-policy')).resolves.toBeNull()
  })
})

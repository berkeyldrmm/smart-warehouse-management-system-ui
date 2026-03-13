import { type LoginPayload, type LoginResponse } from '../auth/authTypes'

const MOCK_NETWORK_DELAY_MS = 450

export const authApi = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, MOCK_NETWORK_DELAY_MS)
    })

    if (!payload.email.trim() || !payload.password.trim()) {
      throw new Error('Email ve sifre zorunludur.')
    }

    // TODO: Endpoint bilgisi geldikten sonra asagidaki mock donusu
    // fetch/axios cagrisi ile degistir.
    return {
      user: {
        id: `u-${Date.now()}`,
      },
      token: `mock-token-${Date.now()}`,
    }
  },
}

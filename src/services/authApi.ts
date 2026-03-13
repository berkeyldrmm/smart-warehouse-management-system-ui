import { type LoginPayload, type LoginResponse } from '../auth/authTypes'
import { apiClient } from './apiClient'

export const authApi = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const userNameOrEmail = payload.email.trim()
    const password = payload.password.trim()

    if (!userNameOrEmail || !password) {
      throw new Error('Kullanici adi/email ve sifre zorunludur.')
    }

    const response = await apiClient.post<{
      userId: string
      token: string
    }>(
      '/api/auth/login',
      {
        userNameOrEmail,
        password,
      },
      false,
    )

    return {
      user: {
        id: response.userId,
      },
      token: response.token,
    }
  },
}

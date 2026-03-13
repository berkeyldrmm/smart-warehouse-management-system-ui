export type LoginPayload = {
  email: string
  password: string
}

export type LoginResponse = {
  user: {
    id: string
  }
  token: string
}

export type AuthSession = {
  userId: string
  token: string
}

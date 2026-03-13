import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authApi } from '../services/authApi'
import { type AuthSession } from './authTypes'

type AuthContextValue = {
  session: AuthSession | null
  isAuthenticated: boolean
  login: (params: {
    email: string
    password: string
  }) => Promise<void>
  logout: () => void
}

const AUTH_STORAGE_KEY = 'swms.auth.session'

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const getInitialSession = (): AuthSession | null => {
  const storedSession = localStorage.getItem(AUTH_STORAGE_KEY)
  if (!storedSession) {
    return null
  }

  try {
    return JSON.parse(storedSession) as AuthSession
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    return null
  }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<AuthSession | null>(getInitialSession)

  const login: AuthContextValue['login'] = async ({ email, password }) => {
    const response = await authApi.login({ email, password })

    const nextSession: AuthSession = {
      userId: response.user.id,
      token: response.token,
    }

    setSession(nextSession)
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession))
  }

  const logout = () => {
    setSession(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }

  const contextValue = useMemo(
    () => ({
      session,
      isAuthenticated: Boolean(session?.token),
      login,
      logout,
    }),
    [session],
  )

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}

const AUTH_STORAGE_KEY = 'swms.auth.session'

type ApiErrorPayload = {
  status?: number
  error?: string
  message?: string
  errors?: string[]
}

type ApiDataResponse<T> = {
  status?: number
  error?: string
  message?: string
  data: T
}

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '')

const resolveBaseUrl = () => {
  const envBase = import.meta.env.VITE_API_BASE_URL?.trim() ?? ''
  const base = envBase || 'https://localhost:7228'
  return trimTrailingSlash(base)
}

const API_BASE_URL = resolveBaseUrl()

const buildUrl = (path: string) => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  if (!API_BASE_URL) {
    return normalizedPath
  }

  return `${API_BASE_URL}${normalizedPath}`
}

const getToken = () => {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY)
  if (!raw) {
    return ''
  }

  try {
    const parsed = JSON.parse(raw) as { token?: string }
    return parsed.token ?? ''
  } catch {
    return ''
  }
}

const toErrorMessage = (payload: unknown, fallback: string) => {
  if (!payload || typeof payload !== 'object') {
    return fallback
  }

  const apiError = payload as ApiErrorPayload
  if (Array.isArray(apiError.errors) && apiError.errors.length > 0) {
    return apiError.errors.join(' ')
  }

  if (typeof apiError.error === 'string' && apiError.error.trim()) {
    return apiError.error
  }

  if (typeof apiError.message === 'string' && apiError.message.trim()) {
    return apiError.message
  }

  return fallback
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  requiresAuth?: boolean
}

const request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (options.requiresAuth !== false) {
    const token = getToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  const response = await fetch(buildUrl(path), {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  })

  const rawText = await response.text()
  let parsed: unknown = null

  if (rawText) {
    try {
      parsed = JSON.parse(rawText) as unknown
    } catch {
      parsed = rawText
    }
  }

  if (!response.ok) {
    throw new Error(toErrorMessage(parsed, `Istek basarisiz oldu (${response.status}).`))
  }

  if (parsed && typeof parsed === 'object' && 'status' in parsed) {
    const status = (parsed as { status?: number }).status
    if (typeof status === 'number' && status >= 400) {
      throw new Error(toErrorMessage(parsed, 'Sunucu hatasi olustu.'))
    }
  }

  if (parsed && typeof parsed === 'object' && 'data' in parsed) {
    return (parsed as ApiDataResponse<T>).data
  }

  return parsed as T
}

export const apiClient = {
  get: <T>(path: string, requiresAuth = true) =>
    request<T>(path, { method: 'GET', requiresAuth }),
  post: <T>(path: string, body?: unknown, requiresAuth = true) =>
    request<T>(path, { method: 'POST', body, requiresAuth }),
}

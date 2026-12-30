import { ref } from 'vue'

interface Account {
  username: string
  password: string
}

const ACCOUNTS_KEY = 'ky-accounts-v1'
const SESSION_KEY = 'ky-session-v1'

function readAccounts(): Account[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is Account => {
      if (typeof item !== 'object' || item === null) return false
      const account = item as Record<string, unknown>
      return typeof account.username === 'string' && typeof account.password === 'string'
    })
  } catch {
    return []
  }
}

function writeAccounts(accounts: Account[]): boolean {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
    return true
  } catch {
    return false
  }
}

function readSession(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

function writeSession(username: string | null): void {
  try {
    if (username === null) window.localStorage.removeItem(SESSION_KEY)
    else window.localStorage.setItem(SESSION_KEY, username)
  } catch {
    return
  }
}

export const currentUser = ref<string | null>(readSession())

export interface AuthResult {
  ok: boolean
  message: string
}

export function registerAccount(
  username: string,
  password: string,
  confirmPassword: string,
): AuthResult {
  const name = username.trim()
  if (!name) return { ok: false, message: '请输入用户名' }
  if (name.length < 2 || name.length > 12) {
    return { ok: false, message: '用户名需要 2～12 个字符' }
  }
  if (!password) return { ok: false, message: '请输入密码' }
  if (password.length < 6) return { ok: false, message: '密码至少 6 位' }
  if (password !== confirmPassword) return { ok: false, message: '两次输入的密码不一致' }

  const accounts = readAccounts()
  if (accounts.some((account) => account.username === name)) {
    return { ok: false, message: '用户名已存在，换一个试试' }
  }

  accounts.push({ username: name, password })
  if (!writeAccounts(accounts)) {
    return { ok: false, message: '浏览器禁用了本地存储，无法保存账号' }
  }

  currentUser.value = name
  writeSession(name)
  return { ok: true, message: '注册成功' }
}

export function loginAccount(username: string, password: string): AuthResult {
  const name = username.trim()
  if (!name) return { ok: false, message: '请输入用户名' }
  if (!password) return { ok: false, message: '请输入密码' }

  const account = readAccounts().find((item) => item.username === name)
  if (!account || account.password !== password) {
    return { ok: false, message: '用户名或密码不正确' }
  }

  currentUser.value = account.username
  writeSession(account.username)
  return { ok: true, message: '登录成功' }
}

export function logoutAccount(): void {
  currentUser.value = null
  writeSession(null)
}

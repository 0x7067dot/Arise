// In development Vite proxies /api to the Express server (see vite.config.js).
// For a deployed client, set VITE_API_URL to the server's base URL.
const BASE = `${import.meta.env.VITE_API_URL ?? ''}/api`

const ADMIN_KEY_STORAGE = 'arise.adminKey'
export const adminKey = {
  get: () => sessionStorage.getItem(ADMIN_KEY_STORAGE) || '',
  set: (key) => sessionStorage.setItem(ADMIN_KEY_STORAGE, key),
  clear: () => sessionStorage.removeItem(ADMIN_KEY_STORAGE),
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

async function request(path, { method = 'GET', body, admin = false } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (admin) headers['x-admin-key'] = adminKey.get()

  let res
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: body && JSON.stringify(body) })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is it running?')
  }

  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.message || `Request failed (${res.status})`)
  return data
}

export const api = {
  getPlayer: () => request('/player'),
  renamePlayer: (name) => request('/player', { method: 'PATCH', body: { name } }),

  getTasks: () => request('/tasks'),
  createSpecialTask: (task) => request('/tasks', { method: 'POST', body: task }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  completeTask: (id) => request(`/tasks/${id}/complete`, { method: 'POST' }),

  getHistory: ({ page = 1, limit = 20, type } = {}) => {
    const q = new URLSearchParams({ page, limit, ...(type ? { type } : {}) })
    return request(`/history?${q}`)
  },
  getHistorySummary: (days = 14) => request(`/history/summary?days=${days}`),

  getRoadmap: () => request('/roadmap'),

  admin: {
    verify: () => request('/admin/verify', { admin: true }),
    listDaily: () => request('/admin/daily', { admin: true }),
    createDaily: (task) => request('/admin/daily', { method: 'POST', body: task, admin: true }),
    updateDaily: (id, updates) => request(`/admin/daily/${id}`, { method: 'PATCH', body: updates, admin: true }),
    deleteDaily: (id) => request(`/admin/daily/${id}`, { method: 'DELETE', admin: true }),
  },
}

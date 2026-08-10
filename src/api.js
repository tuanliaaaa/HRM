const TOKEN_KEY = 'hrm.token'

let token = localStorage.getItem(TOKEN_KEY) || ''

export function getToken() {
  return token
}

export function setToken(next) {
  token = next || ''
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

async function request(path, { method = 'GET', body, isForm = false, skipAuth = false } = {}) {
  const headers = {}
  if (!skipAuth && token) headers['Authorization'] = `Bearer ${token}`
  if (!isForm && body !== undefined) headers['Content-Type'] = 'application/json'

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  })

  const text = await res.text()
  const data = text ? JSON.parse(text) : null

  if (!res.ok) {
    if (res.status === 401 && !skipAuth) setToken('')
    throw new ApiError(data?.error || data?.message || `${res.status} ${res.statusText}`, res.status)
  }
  return data
}

export const api = {
  auth: {
    login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password }, skipAuth: true }),
    me: () => request('/auth/me'),
    changePassword: (data) => request('/auth/change-password', { method: 'POST', body: data }),
  },
  employees: {
    list: (includeDeleted = false) => request(`/employees${includeDeleted ? '?includeDeleted=true' : ''}`),
    get: (id) => request(`/employees/${id}`),
    ranks: () => request('/employees/ranks'),
    create: (data) => request('/employees', { method: 'POST', body: data }),
    update: (id, data) => request(`/employees/${id}`, { method: 'PATCH', body: data }),
    remove: (id) => request(`/employees/${id}`, { method: 'DELETE' }),
    restore: (id) => request(`/employees/${id}/restore`, { method: 'POST' }),
  },
  permissions: {
    catalog: () => request('/permissions'),
    forEmployee: (id) => request(`/employees/${id}/permissions`),
    setForEmployee: (id, keys) => request(`/employees/${id}/permissions`, { method: 'PUT', body: { keys } }),
  },
  attendance: {
    monthly: (month, employeeId) => request(`/attendance?month=${month}${employeeId ? `&employeeId=${employeeId}` : ''}`),
    shifts: () => request('/attendance/shifts'),
    checkIn: () => request('/attendance/check-in', { method: 'POST' }),
    checkOut: () => request('/attendance/check-out', { method: 'POST' }),
    adjust: (employeeId, date, data) => request(`/attendance/${employeeId}/${date}`, { method: 'PUT', body: data }),
  },
  formTypes: {
    list: (includeInactive = false) => request(`/form-types${includeInactive ? '?includeInactive=true' : ''}`),
    create: (data) => request('/form-types', { method: 'POST', body: data }),
    update: (id, data) => request(`/form-types/${id}`, { method: 'PATCH', body: data }),
    remove: (id) => request(`/form-types/${id}`, { method: 'DELETE' }),
  },
  workflowConfigs: {
    list: () => request('/workflow-configs'),
    create: (data) => request('/workflow-configs', { method: 'POST', body: data }),
    update: (id, data) => request(`/workflow-configs/${id}`, { method: 'PATCH', body: data }),
    remove: (id) => request(`/workflow-configs/${id}`, { method: 'DELETE' }),
  },
  formRequests: {
    list: (scope = 'mine') => request(`/form-requests?scope=${scope}`),
    create: (data) => request('/form-requests', { method: 'POST', body: data }),
    decide: (id, data) => request(`/form-requests/${id}/decision`, { method: 'POST', body: data }),
  },
  salary: {
    list: (scope = 'mine', year) => request(`/salary?scope=${scope}${year ? `&year=${year}` : ''}`),
    detail: (employeeId, month) => request(`/salary/${employeeId}/${month}`),
    importJson: (data) => request('/salary/import-json', { method: 'POST', body: data }),
    importCsv: (file, month) => {
      const form = new FormData()
      form.append('file', file)
      form.append('month', month)
      return request('/salary/import', { method: 'POST', body: form, isForm: true })
    },
  },
}

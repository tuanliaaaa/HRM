import { useCallback, useEffect, useMemo, useState } from 'react'
import { IconCheck, IconMinus, IconPlus } from '../icons.jsx'
import { api } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'

function EmployeesAdmin() {
  const [employees, setEmployees] = useState([])
  const [ranks, setRanks] = useState([])
  const [includeDeleted, setIncludeDeleted] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ code: '', name: '', email: '', password: '', title: '', department: '', rankId: '', managerId: '' })
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [emp, rk] = await Promise.all([api.employees.list(includeDeleted), api.employees.ranks()])
    setEmployees(emp)
    setRanks(rk)
  }, [includeDeleted])

  useEffect(() => { load() }, [load])

  async function createEmployee(e) {
    e.preventDefault()
    setError('')
    try {
      await api.employees.create(form)
      setForm({ code: '', name: '', email: '', password: '', title: '', department: '', rankId: '', managerId: '' })
      setShowForm(false)
      await load()
    } catch (err) { setError(err.message) }
  }

  async function toggleDelete(emp) {
    setError('')
    try {
      if (emp.deletedAt) await api.employees.restore(emp.id)
      else await api.employees.remove(emp.id)
      await load()
    } catch (err) { setError(err.message) }
  }

  return (
    <div className="panel">
      <div className="admin-toolbar">
        <h2 style={{ margin: 0, fontSize: 14.5 }}>Quản lý nhân viên</h2>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <label className="admin-checkbox">
            <input type="checkbox" checked={includeDeleted} onChange={(e) => setIncludeDeleted(e.target.checked)} style={{ width: 'auto' }} />
            Hiển thị đã xoá
          </label>
          <button className="btn-outline" type="button" onClick={() => setShowForm((v) => !v)}><IconPlus />Thêm nhân viên</button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={createEmployee} className="request-form" style={{ borderTop: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          <div className="request-field"><label className="field-label">Mã NV *</label><input required value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} /></div>
          <div className="request-field"><label className="field-label">Họ tên *</label><input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
          <div className="request-field"><label className="field-label">Email *</label><input required type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} /></div>
          <div className="request-field"><label className="field-label">Mật khẩu ban đầu *</label><input required type="text" minLength={6} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="Ít nhất 6 ký tự" /></div>
          <div className="request-field"><label className="field-label">Chức danh</label><input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} /></div>
          <div className="request-field"><label className="field-label">Phòng ban</label><input value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} /></div>
          <div className="request-field">
            <label className="field-label">Cấp bậc</label>
            <select value={form.rankId} onChange={(e) => setForm((f) => ({ ...f, rankId: e.target.value }))}>
              <option value="">—</option>
              {ranks.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div className="request-field">
            <label className="field-label">Quản lý trực tiếp</label>
            <select value={form.managerId} onChange={(e) => setForm((f) => ({ ...f, managerId: e.target.value }))}>
              <option value="">—</option>
              {employees.filter((e) => !e.deletedAt).map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          {error && <div className="badge badge-danger" style={{ gridColumn: '1 / -1' }}>{error}</div>}
          <button className="btn-outline" type="submit" style={{ justifyContent: 'center', gridColumn: '1 / -1' }}>Tạo nhân viên</button>
        </form>
      )}

      <div className="admin-content" style={{ overflowX: 'auto' }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã NV</th><th>Họ tên</th><th>Chức danh</th><th>Phòng ban</th><th>Cấp bậc</th><th>Quản lý</th><th>Trạng thái</th><th></th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id} className={e.deletedAt ? 'deleted' : ''}>
                <td>{e.code}</td>
                <td>{e.name}</td>
                <td>{e.title}</td>
                <td>{e.department}</td>
                <td>{e.rank?.name || '—'}</td>
                <td>{e.manager?.name || '—'}</td>
                <td><span className={`badge ${e.deletedAt ? 'badge-danger' : 'badge-success'}`}>{e.deletedAt ? 'Đã xoá' : 'Đang làm việc'}</span></td>
                <td><button className="btn-outline" type="button" onClick={() => toggleDelete(e)}>{e.deletedAt ? 'Khôi phục' : 'Xoá'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const FIELD_TYPES = ['text', 'number', 'date', 'select', 'textarea']

function FormTypesAdmin() {
  const [types, setTypes] = useState([])
  const [workflows, setWorkflows] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ key: '', name: '', workflowId: '', fieldsSchema: [{ key: '', label: '', type: 'text', required: false }] })
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [t, w] = await Promise.all([api.formTypes.list(true), api.workflowConfigs.list()])
    setTypes(t); setWorkflows(w)
  }, [])
  useEffect(() => { load() }, [load])

  function updateField(i, patch) {
    setForm((f) => ({ ...f, fieldsSchema: f.fieldsSchema.map((fl, idx) => (idx === i ? { ...fl, ...patch } : fl)) }))
  }
  function addField() {
    setForm((f) => ({ ...f, fieldsSchema: [...f.fieldsSchema, { key: '', label: '', type: 'text', required: false }] }))
  }
  function removeField(i) {
    setForm((f) => ({ ...f, fieldsSchema: f.fieldsSchema.filter((_, idx) => idx !== i) }))
  }

  async function create(e) {
    e.preventDefault()
    setError('')
    try {
      await api.formTypes.create({ ...form, workflowId: form.workflowId || undefined })
      setForm({ key: '', name: '', workflowId: '', fieldsSchema: [{ key: '', label: '', type: 'text', required: false }] })
      setShowForm(false)
      await load()
    } catch (err) { setError(err.message) }
  }

  async function toggleActive(t) {
    await api.formTypes.update(t.id, { active: !t.active })
    await load()
  }

  return (
    <div className="panel">
      <div className="admin-toolbar">
        <h2 style={{ margin: 0, fontSize: 14.5 }}>Loại đơn từ (cấu hình động)</h2>
        <button className="btn-outline" type="button" onClick={() => setShowForm((v) => !v)}><IconPlus />Thêm loại đơn</button>
      </div>

      {showForm && (
        <form onSubmit={create} className="request-form" style={{ borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div className="request-field"><label className="field-label">Key *</label><input required value={form.key} onChange={(e) => setForm((f) => ({ ...f, key: e.target.value }))} /></div>
            <div className="request-field"><label className="field-label">Tên hiển thị *</label><input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
            <div className="request-field">
              <label className="field-label">Quy trình duyệt</label>
              <select value={form.workflowId} onChange={(e) => setForm((f) => ({ ...f, workflowId: e.target.value }))}>
                <option value="">Không cần duyệt (tự động approved)</option>
                {workflows.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
          </div>

          <div style={{ marginTop: 10 }}>
            <label className="field-label">Các trường trong đơn (dynamic fields)</label>
            <div className="field-row" style={{ fontSize: 11.5, color: 'var(--text-faint)' }}>
              <span>Key</span><span>Label</span><span>Kiểu</span><span>Bắt buộc</span><span></span>
            </div>
            {form.fieldsSchema.map((f, i) => (
              <div className="field-row" key={i}>
                <input value={f.key} onChange={(e) => updateField(i, { key: e.target.value })} placeholder="key" />
                <input value={f.label} onChange={(e) => updateField(i, { label: e.target.value })} placeholder="Nhãn hiển thị" />
                <select value={f.type} onChange={(e) => updateField(i, { type: e.target.value })}>
                  {FIELD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <input type="checkbox" style={{ width: 'auto' }} checked={f.required} onChange={(e) => updateField(i, { required: e.target.checked })} />
                <button type="button" className="icon-btn" onClick={() => removeField(i)}><IconMinus /></button>
              </div>
            ))}
            <button type="button" className="add-row-btn" onClick={addField}>+ Thêm trường</button>
          </div>

          {error && <div className="badge badge-danger" style={{ marginTop: 10 }}>{error}</div>}
          <button className="btn-outline" type="submit" style={{ justifyContent: 'center', marginTop: 10 }}>Tạo loại đơn</button>
        </form>
      )}

      <div className="admin-content" style={{ overflowX: 'auto' }}>
        <table className="admin-table">
          <thead><tr><th>Key</th><th>Tên</th><th>Số trường</th><th>Quy trình duyệt</th><th>Trạng thái</th><th></th></tr></thead>
          <tbody>
            {types.map((t) => (
              <tr key={t.id}>
                <td>{t.key}</td>
                <td>{t.name}</td>
                <td>{t.fieldsSchema.length}</td>
                <td>{t.workflow?.name || 'Tự động duyệt'}</td>
                <td><span className={`badge ${t.active ? 'badge-success' : 'badge-danger'}`}>{t.active ? 'Đang dùng' : 'Đã ẩn'}</span></td>
                <td><button className="btn-outline" type="button" onClick={() => toggleActive(t)}>{t.active ? 'Ẩn' : 'Bật lại'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const APPROVER_TYPES = [
  { value: 'manager', label: 'Quản lý trực tiếp (theo cấp)' },
  { value: 'rank', label: 'Theo cấp bậc tối thiểu' },
  { value: 'specific', label: 'Người cụ thể' },
]

function WorkflowConfigsAdmin() {
  const [workflows, setWorkflows] = useState([])
  const [ranks, setRanks] = useState([])
  const [employees, setEmployees] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', steps: [{ approverType: 'manager', rankLevel: '', approverId: '' }] })
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [w, r, e] = await Promise.all([api.workflowConfigs.list(), api.employees.ranks(), api.employees.list()])
    setWorkflows(w); setRanks(r); setEmployees(e)
  }, [])
  useEffect(() => { load() }, [load])

  function updateStep(i, patch) {
    setForm((f) => ({ ...f, steps: f.steps.map((s, idx) => (idx === i ? { ...s, ...patch } : s)) }))
  }
  function addStep() {
    setForm((f) => ({ ...f, steps: [...f.steps, { approverType: 'manager', rankLevel: '', approverId: '' }] }))
  }
  function removeStep(i) {
    setForm((f) => ({ ...f, steps: f.steps.filter((_, idx) => idx !== i) }))
  }

  async function create(e) {
    e.preventDefault()
    setError('')
    try {
      const steps = form.steps.map((s) => ({
        approverType: s.approverType,
        rankLevel: s.approverType === 'rank' ? Number(s.rankLevel) : undefined,
        approverId: s.approverType === 'specific' ? s.approverId : undefined,
      }))
      await api.workflowConfigs.create({ name: form.name, steps })
      setForm({ name: '', steps: [{ approverType: 'manager', rankLevel: '', approverId: '' }] })
      setShowForm(false)
      await load()
    } catch (err) { setError(err.message) }
  }

  async function remove(id) {
    try { await api.workflowConfigs.remove(id); await load() } catch (err) { setError(err.message) }
  }

  return (
    <div className="panel">
      <div className="admin-toolbar">
        <h2 style={{ margin: 0, fontSize: 14.5 }}>Quy trình duyệt (cấu hình động, nhiều bước)</h2>
        <button className="btn-outline" type="button" onClick={() => setShowForm((v) => !v)}><IconPlus />Thêm quy trình</button>
      </div>

      {showForm && (
        <form onSubmit={create} className="request-form" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="request-field"><label className="field-label">Tên quy trình *</label><input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
          <div>
            <label className="field-label">Các bước duyệt (theo thứ tự)</label>
            {form.steps.map((s, i) => (
              <div className="step-row" key={i}>
                <span style={{ flex: '0 0 20px', color: 'var(--text-faint)', fontSize: 12.5 }}>#{i + 1}</span>
                <select value={s.approverType} onChange={(e) => updateStep(i, { approverType: e.target.value })}>
                  {APPROVER_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                {s.approverType === 'rank' && (
                  <select value={s.rankLevel} onChange={(e) => updateStep(i, { rankLevel: e.target.value })}>
                    <option value="">Chọn cấp bậc tối thiểu</option>
                    {ranks.map((r) => <option key={r.id} value={r.level}>{r.name}</option>)}
                  </select>
                )}
                {s.approverType === 'specific' && (
                  <select value={s.approverId} onChange={(e) => updateStep(i, { approverId: e.target.value })}>
                    <option value="">Chọn người duyệt</option>
                    {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </select>
                )}
                <button type="button" className="icon-btn" onClick={() => removeStep(i)}><IconMinus /></button>
              </div>
            ))}
            <button type="button" className="add-row-btn" onClick={addStep}>+ Thêm bước duyệt</button>
          </div>
          {error && <div className="badge badge-danger" style={{ marginTop: 10 }}>{error}</div>}
          <button className="btn-outline" type="submit" style={{ justifyContent: 'center', marginTop: 10 }}>Tạo quy trình</button>
        </form>
      )}

      <div className="admin-content">
        {workflows.map((w) => (
          <div className="checklist-item" key={w.id} style={{ justifyContent: 'space-between', marginBottom: 8 }}>
            <div>
              <b>{w.name}</b>
              <div style={{ fontSize: 12.5, color: 'var(--text-faint)', marginTop: 4 }}>
                {w.steps.map((s, i) => `${i + 1}) ${s.approverType === 'manager' ? 'Quản lý trực tiếp' : s.approverType === 'rank' ? `Cấp bậc ≥ ${ranks.find((r) => r.level === s.rankLevel)?.name || s.rankLevel}` : 'Người cụ thể'}`).join('  →  ')}
              </div>
            </div>
            <button className="btn-outline" type="button" onClick={() => remove(w.id)}>Xoá</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function PermissionsAdmin() {
  const { employee: me } = useAuth()
  const [employees, setEmployees] = useState([])
  const [catalog, setCatalog] = useState([])
  const [grants, setGrants] = useState({}) // employeeId -> Set(keys)
  const [saving, setSaving] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [emp, cat] = await Promise.all([api.employees.list(false), api.permissions.catalog()])
    setEmployees(emp)
    setCatalog(cat)
    const entries = await Promise.all(emp.map((e) => api.permissions.forEmployee(e.id).then((keys) => [e.id, new Set(keys)])))
    setGrants(Object.fromEntries(entries))
  }, [])
  useEffect(() => { load() }, [load])

  const groups = useMemo(() => {
    const byGroup = {}
    for (const p of catalog) (byGroup[p.group] ||= []).push(p)
    return byGroup
  }, [catalog])

  async function toggle(employeeId, key) {
    const current = grants[employeeId] || new Set()
    const next = new Set(current)
    next.has(key) ? next.delete(key) : next.add(key)
    setGrants((g) => ({ ...g, [employeeId]: next }))
    setSaving(employeeId)
    setError('')
    try {
      await api.permissions.setForEmployee(employeeId, [...next])
    } catch (err) {
      setError(err.message)
      await load()
    } finally {
      setSaving('')
    }
  }

  return (
    <div className="panel">
      <div className="admin-toolbar">
        <h2 style={{ margin: 0, fontSize: 14.5 }}>Phân quyền theo nhân viên</h2>
      </div>
      {error && <div className="badge badge-danger" style={{ margin: '0 18px 12px' }}>{error}</div>}
      <div className="admin-content" style={{ overflowX: 'auto' }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Nhân viên</th>
              {Object.entries(groups).map(([group, perms]) => (
                <th key={group} colSpan={perms.length} style={{ textAlign: 'center' }}>{group}</th>
              ))}
            </tr>
            <tr>
              <th></th>
              {Object.values(groups).flat().map((p) => (
                <th key={p.key} style={{ fontWeight: 500, whiteSpace: 'normal', maxWidth: 110 }}>{p.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id}>
                <td><b>{e.name}</b>{e.id === me?.id && <span style={{ color: 'var(--text-faint)' }}> (bạn)</span>}</td>
                {Object.values(groups).flat().map((p) => (
                  <td key={p.key} style={{ textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      style={{ width: 'auto' }}
                      disabled={saving === e.id}
                      checked={grants[e.id]?.has(p.key) || false}
                      onChange={() => toggle(e.id, p.key)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function AttendanceAdmin() {
  const [employees, setEmployees] = useState([])
  const [employeeId, setEmployeeId] = useState('')
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))
  const [sheet, setSheet] = useState(null)
  const [editingDate, setEditingDate] = useState('')
  const [edit, setEdit] = useState({ status: 'normal', checkIn: '', checkOut: '' })
  const [error, setError] = useState('')

  useEffect(() => { api.employees.list().then((list) => { setEmployees(list); if (!employeeId && list.length) setEmployeeId(list[0].id) }) }, [])

  const load = useCallback(async () => {
    if (!employeeId) return
    try { setSheet(await api.attendance.monthly(month, employeeId)) } catch (err) { setError(err.message) }
  }, [employeeId, month])
  useEffect(() => { load() }, [load])

  function startEdit(dateStr, record) {
    setEditingDate(dateStr)
    setEdit({
      status: record?.status || 'normal',
      checkIn: record?.checkIn ? record.checkIn.slice(11, 16) : '',
      checkOut: record?.checkOut ? record.checkOut.slice(11, 16) : '',
    })
  }

  async function saveEdit() {
    setError('')
    try {
      await api.attendance.adjust(employeeId, editingDate, {
        status: edit.status,
        checkIn: edit.checkIn ? `${editingDate}T${edit.checkIn}:00.000Z` : null,
        checkOut: edit.checkOut ? `${editingDate}T${edit.checkOut}:00.000Z` : null,
      })
      setEditingDate('')
      await load()
    } catch (err) { setError(err.message) }
  }

  return (
    <div className="panel">
      <div className="admin-toolbar">
        <h2 style={{ margin: 0, fontSize: 14.5 }}>Quản lý chấm công</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} style={{ width: 'auto' }}>
            {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} style={{ width: 'auto' }} />
        </div>
      </div>
      {error && <div className="badge badge-danger" style={{ margin: '0 18px 12px' }}>{error}</div>}
      <div className="admin-content" style={{ overflowX: 'auto' }}>
        <table className="admin-table">
          <thead><tr><th>Ngày</th><th>Trạng thái</th><th>Giờ vào</th><th>Giờ ra</th><th>Công</th><th>Giờ làm</th><th></th></tr></thead>
          <tbody>
            {(sheet?.records || []).map((r) => {
              const dateStr = r.date.slice(0, 10)
              const isEditing = editingDate === dateStr
              return (
                <tr key={r.id}>
                  <td>{dateStr}</td>
                  {isEditing ? (
                    <>
                      <td>
                        <select value={edit.status} onChange={(e) => setEdit((s) => ({ ...s, status: e.target.value }))} style={{ width: 'auto' }}>
                          {['normal', 'off', 'leave', 'holiday', 'absent'].map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td><input type="time" value={edit.checkIn} onChange={(e) => setEdit((s) => ({ ...s, checkIn: e.target.value }))} style={{ width: 'auto' }} /></td>
                      <td><input type="time" value={edit.checkOut} onChange={(e) => setEdit((s) => ({ ...s, checkOut: e.target.value }))} style={{ width: 'auto' }} /></td>
                      <td>{r.workedDays}</td>
                      <td>{r.workedHours.toFixed(1)}</td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-outline" type="button" onClick={saveEdit}>Lưu</button>
                        <button className="btn-outline" type="button" onClick={() => setEditingDate('')}>Huỷ</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{r.status}</td>
                      <td>{r.checkIn ? r.checkIn.slice(11, 16) : '—'}</td>
                      <td>{r.checkOut ? r.checkOut.slice(11, 16) : '—'}</td>
                      <td>{r.workedDays}</td>
                      <td>{r.workedHours.toFixed(1)}</td>
                      <td><button className="btn-outline" type="button" onClick={() => startEdit(dateStr, r)}>Sửa</button></td>
                    </>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SalaryAdmin() {
  const { hasPermission } = useAuth()
  const canImport = hasPermission('salary.import')
  const canViewAll = hasPermission('salary.view_all')
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [records, setRecords] = useState([])

  const loadAll = useCallback(async () => {
    if (!canViewAll) return
    setRecords(await api.salary.list('all'))
  }, [canViewAll])
  useEffect(() => { loadAll() }, [loadAll])

  async function submitImport(e) {
    e.preventDefault()
    setError(''); setResult(null)
    if (!file) { setError('Chọn file CSV trước'); return }
    try {
      const res = await api.salary.importCsv(file, month)
      setResult(res)
      await loadAll()
    } catch (err) { setError(err.message) }
  }

  return (
    <div className="col">
      {canImport && (
        <div className="panel">
          <div className="panel-head"><h2>Import bảng lương (CSV)</h2></div>
          <form onSubmit={submitImport} className="request-form">
            <div style={{ fontSize: 12.5, color: 'var(--text-faint)' }}>
              File CSV cần cột <b>employeeCode</b>, <b>baseSalary</b>; các cột khác (ví dụ "Ăn trưa", "Điện thoại") sẽ được tính là phụ cấp.
            </div>
            <div className="request-field">
              <label className="field-label">Tháng áp dụng</label>
              <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} style={{ width: 200 }} />
            </div>
            <div className="request-field">
              <label className="field-label">File CSV</label>
              <input type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </div>
            {error && <div className="badge badge-danger">{error}</div>}
            {result && (
              <div className="badge badge-success">
                Đã import {result.imported} dòng.{result.errors.length > 0 && ` ${result.errors.length} dòng lỗi.`}
              </div>
            )}
            <button className="btn-outline" type="submit" style={{ justifyContent: 'center' }}>Import</button>
          </form>
        </div>
      )}

      {canViewAll && (
        <div className="panel">
          <div className="panel-head"><h2>Lương toàn công ty</h2></div>
          <div className="admin-content" style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead><tr><th>Nhân viên</th><th>Tháng</th><th>Lương cơ bản</th><th>Tổng thực nhận</th></tr></thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td>{r.employee.name}</td>
                    <td>{r.month}</td>
                    <td>{Number(r.baseSalary).toLocaleString('vi-VN')}</td>
                    <td><b>{Number(r.totalAmount).toLocaleString('vi-VN')}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

const ALL_TABS = [
  { key: 'employees', label: 'Nhân viên', permission: 'employees.manage', Component: EmployeesAdmin },
  { key: 'permissions', label: 'Phân quyền', permission: 'permissions.manage', Component: PermissionsAdmin },
  { key: 'form-types', label: 'Loại đơn từ', permission: 'form_types.manage', Component: FormTypesAdmin },
  { key: 'workflows', label: 'Quy trình duyệt', permission: 'workflows.manage', Component: WorkflowConfigsAdmin },
  { key: 'attendance', label: 'Chấm công', permission: 'attendance.manage_all', Component: AttendanceAdmin },
  { key: 'salary', label: 'Lương', permission: ['salary.import', 'salary.view_all'], Component: SalaryAdmin },
]

export default function Admin() {
  const { hasPermission } = useAuth()
  const tabs = ALL_TABS.filter((t) => hasPermission(t.permission))
  const [tab, setTab] = useState(tabs[0]?.key)

  useEffect(() => {
    if (!tabs.find((t) => t.key === tab)) setTab(tabs[0]?.key)
  }, [tabs, tab])

  if (tabs.length === 0) {
    return (
      <div style={{ padding: 24 }}>
        <div className="empty">Bạn không có quyền truy cập khu vực quản trị.</div>
      </div>
    )
  }

  const Active = tabs.find((t) => t.key === tab)?.Component || tabs[0].Component

  return (
    <>
      <div className="admin-tabs">
        {tabs.map((t) => (
          <div key={t.key} className={`admin-tab${tab === t.key ? ' active' : ''}`} onClick={() => setTab(t.key)}>{t.label}</div>
        ))}
      </div>
      <div style={{ padding: '0 24px 24px' }}>
        <Active />
      </div>
    </>
  )
}

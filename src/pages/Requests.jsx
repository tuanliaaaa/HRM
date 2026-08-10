import { useCallback, useEffect, useState } from 'react'
import { IconCheck, IconClock, IconMinus } from '../icons.jsx'
import { api } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'

const STATUS_LABEL = { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' }
const STATUS_CLASS = { pending: 'badge-warning', approved: 'badge-success', rejected: 'badge-danger' }

function fmtTime(iso) {
  const d = new Date(iso)
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} ${String(d.getUTCDate()).padStart(2, '0')}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`
}

function FieldInput({ field, value, onChange }) {
  if (field.type === 'select') {
    return (
      <select value={value || ''} onChange={(e) => onChange(e.target.value)}>
        <option value="" disabled>Chọn...</option>
        {(field.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    )
  }
  if (field.type === 'textarea') {
    return <textarea rows={3} value={value || ''} onChange={(e) => onChange(e.target.value)} />
  }
  return <input type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'} value={value || ''} onChange={(e) => onChange(e.target.value)} />
}

export default function Requests() {
  const { employee, hasPermission } = useAuth()
  const employeeId = employee?.id
  const canViewAll = hasPermission('requests.view_all')
  const [tab, setTab] = useState('mine')
  const [formTypes, setFormTypes] = useState([])
  const [selectedType, setSelectedType] = useState('')
  const [formData, setFormData] = useState({})
  const [mine, setMine] = useState([])
  const [pending, setPending] = useState([])
  const [all, setAll] = useState([])
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    if (!employeeId) return
    const [types, mineList, pendingList, allList] = await Promise.all([
      api.formTypes.list(),
      api.formRequests.list('mine'),
      api.formRequests.list('pending-my-approval'),
      canViewAll ? api.formRequests.list('all') : Promise.resolve([]),
    ])
    setFormTypes(types)
    setMine(mineList)
    setPending(pendingList)
    setAll(allList)
    if (!selectedType && types.length) setSelectedType(types[0].id)
  }, [employeeId, selectedType, canViewAll])

  useEffect(() => { load() }, [load])

  const activeType = formTypes.find((t) => t.id === selectedType)

  async function submit(e) {
    e.preventDefault()
    setError(''); setNotice('')
    try {
      await api.formRequests.create({ formTypeId: selectedType, data: formData })
      setFormData({})
      setNotice('Đã gửi đơn thành công.')
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function decide(id, decision) {
    setBusyId(id); setError('')
    try {
      await api.formRequests.decide(id, { decision })
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const list = tab === 'mine' ? mine : tab === 'pending' ? pending : all

  return (
    <div className="layout" style={{ gridTemplateColumns: '380px minmax(0, 1fr)' }}>
      <div className="col">
        <section className="panel">
          <div className="panel-head"><h2>Tạo đơn mới</h2></div>
          <form onSubmit={submit} className="request-form">
            <label className="field-label">Loại đơn</label>
            <select value={selectedType} onChange={(e) => { setSelectedType(e.target.value); setFormData({}) }}>
              {formTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            {activeType?.fieldsSchema.map((f) => (
              <div key={f.key} className="request-field">
                <label className="field-label">{f.label}{f.required ? ' *' : ''}</label>
                <FieldInput field={f} value={formData[f.key]} onChange={(v) => setFormData((d) => ({ ...d, [f.key]: v }))} />
              </div>
            ))}
            {error && <div className="badge badge-danger">{error}</div>}
            {notice && <div className="badge badge-success">{notice}</div>}
            <button className="btn-outline" type="submit" style={{ justifyContent: 'center' }}>Gửi đơn</button>
          </form>
        </section>
      </div>

      <div className="col">
        <section className="panel">
          <div className="panel-head">
            <h2>Đơn từ</h2>
            <div className="icon-btn"><IconMinus /></div>
          </div>
          <div className="stats-tabs">
            <div className={`stats-tab${tab === 'mine' ? ' active' : ''}`} onClick={() => setTab('mine')}>Đơn của tôi ({mine.length})</div>
            <div className={`stats-tab${tab === 'pending' ? ' active' : ''}`} onClick={() => setTab('pending')}>Chờ tôi duyệt ({pending.length})</div>
            {canViewAll && (
              <div className={`stats-tab${tab === 'all' ? ' active' : ''}`} onClick={() => setTab('all')}>Tất cả đơn công ty ({all.length})</div>
            )}
          </div>
          {list.length === 0 && <div className="empty">Không có đơn nào.</div>}
          {list.map((r) => {
            const step = r.approvalSteps.find((s) => s.order === r.currentStep) || r.approvalSteps[r.approvalSteps.length - 1]
            return (
              <div className="proposal-row" style={{ gridTemplateColumns: '1fr' }} key={r.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div>
                    <div className="proposal-name">{r.formType.name} — {r.requester.name}</div>
                    <div className="proposal-time"><IconClock />{fmtTime(r.createdAt)}</div>
                    <div className="proposal-meta">
                      {Object.entries(r.data).map(([k, v]) => <div key={k}>{k}: <b>{String(v)}</b></div>)}
                    </div>
                    <div style={{ marginTop: 8, fontSize: 12.5, color: 'var(--text-faint)' }}>
                      Bước duyệt: {r.approvalSteps.map((s, i) => `${i + 1}) ${s.approver?.name || '—'} [${STATUS_LABEL[s.decision] || s.decision}]`).join('  →  ')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                    <span className={`badge ${STATUS_CLASS[r.status]}`}>{STATUS_LABEL[r.status]}</span>
                    {tab === 'pending' && step?.decision === 'pending' && (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-outline" disabled={busyId === r.id} onClick={() => decide(r.id, 'approved')} type="button"><IconCheck />Duyệt</button>
                        <button className="btn-outline" disabled={busyId === r.id} onClick={() => decide(r.id, 'rejected')} type="button">Từ chối</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </section>
      </div>
    </div>
  )
}

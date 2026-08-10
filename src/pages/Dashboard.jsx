import { useCallback, useEffect, useState } from 'react'
import { IconChevronDown, IconMinus, IconClock, IconAlert, IconChevronLeft, IconChevronRight, IconCalendar, IconDocument, IconCheck } from '../icons.jsx'
import { api } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'

const STATUS_LABEL = { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' }
const STATUS_CLASS = { pending: 'badge-warning', approved: 'badge-success', rejected: 'badge-danger' }

const EVENT_GROUPS = [
  { day: 'Hôm nay', date: 'Ngày 06/08', items: [
    { title: 'Sinh nhật Nguyễn Xuân Anh Trung', initial: 'T', color: 'var(--accent)' },
    { title: 'Sinh nhật Huỳnh Thị Thu Hà', initial: 'H', color: '#8bc34a' },
  ] },
  { day: 'Ngày mai', date: 'Ngày 07/08', items: [
    { title: 'Sinh nhật Nguyễn Thị Kiều Anh', initial: 'A', color: 'var(--success)' },
    { title: 'Sinh nhật Lê Thị Ngọc Anh', initial: 'A', color: 'var(--success)' },
  ] },
  { day: 'Chủ nhật', date: 'Ngày 09/08', items: [
    { title: 'Sinh nhật Nguyễn Đinh Đạt', initial: 'D', color: 'var(--warning)' },
  ] },
]

function PanelHead({ title }) {
  return (
    <div className="panel-head">
      <h2>{title}</h2>
      <div className="panel-head-actions">
        <div className="chip-select">Tất cả <IconChevronDown /></div>
        <div className="icon-btn"><IconMinus /></div>
      </div>
    </div>
  )
}

function fmtTime(iso) {
  const d = new Date(iso)
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} ng ${d.getUTCDate()}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`
}

function RequestMeta({ request, fieldLabels }) {
  const labels = fieldLabels[request.formType.key] || {}
  return (
    <div className="proposal-meta">
      {Object.entries(request.data).map(([key, value]) => (
        <div key={key}>{labels[key] || key}: <b>{String(value)}</b></div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { employee: currentEmployee } = useAuth()
  const employeeId = currentEmployee?.id
  const [myRequests, setMyRequests] = useState([])
  const [pendingApproval, setPendingApproval] = useState([])
  const [fieldLabels, setFieldLabels] = useState({})
  const [today, setToday] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!employeeId) return
    try {
      const [mine, pending, formTypes, sheet] = await Promise.all([
        api.formRequests.list('mine'),
        api.formRequests.list('pending-my-approval'),
        api.formTypes.list(),
        api.attendance.monthly(new Date().toISOString().slice(0, 7)),
      ])
      setMyRequests(mine)
      setPendingApproval(pending)
      const labels = {}
      for (const t of formTypes) labels[t.key] = Object.fromEntries(t.fieldsSchema.map((f) => [f.key, f.label]))
      setFieldLabels(labels)
      const todayStr = new Date().toISOString().slice(0, 10)
      setToday(sheet.records.find((r) => r.date.slice(0, 10) === todayStr) || null)
    } catch (err) {
      setError(err.message)
    }
  }, [employeeId])

  useEffect(() => { load() }, [load])

  async function decide(id, decision) {
    setBusyId(id)
    setError('')
    try {
      await api.formRequests.decide(id, { decision })
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  async function handleCheckIn() {
    setError('')
    try { await api.attendance.checkIn(); await load() } catch (err) { setError(err.message) }
  }
  async function handleCheckOut() {
    setError('')
    try { await api.attendance.checkOut(); await load() } catch (err) { setError(err.message) }
  }

  return (
    <div className="layout">
      <div className="col">
        {error && <div className="badge badge-danger" style={{ alignSelf: 'flex-start' }}>{error}</div>}

        <section className="panel">
          <PanelHead title="Việc cần thực hiện" />
          {pendingApproval.length === 0 ? (
            <div className="empty">
              <IconDocument />
              Thật tuyệt. Bạn đã xử lý hết công việc!
            </div>
          ) : (
            <div className="proposal-cols">
              <div>Nội dung công việc</div>
              <div>Đối tượng</div>
              <div>Trạng thái</div>
              <div>Hành động</div>
            </div>
          )}
          {pendingApproval.map((r) => (
            <div className="proposal-row" key={r.id}>
              <div className="proposal-who">
                <div className="avatar" style={{ background: 'var(--warning)' }}>{r.requester.name[0]}</div>
                <div>
                  <div className="proposal-name">{r.requester.name}</div>
                  <div className="proposal-time"><IconClock />{fmtTime(r.createdAt)}</div>
                  <RequestMeta request={r} fieldLabels={fieldLabels} />
                </div>
              </div>
              <div className="proposal-object">{r.formType.name}</div>
              <div className="proposal-status"><span className="badge badge-warning">Chờ bạn duyệt</span></div>
              <div className="proposal-approver" style={{ gap: 6 }}>
                <button className="btn-outline" disabled={busyId === r.id} onClick={() => decide(r.id, 'approved')} type="button">
                  <IconCheck />Duyệt
                </button>
                <button className="btn-outline" disabled={busyId === r.id} onClick={() => decide(r.id, 'rejected')} type="button">
                  Từ chối
                </button>
              </div>
            </div>
          ))}
        </section>

        <section className="panel">
          <PanelHead title="Đề xuất của bạn" />
          {myRequests.length === 0 ? (
            <div className="empty"><IconDocument />Bạn chưa gửi đơn từ nào.</div>
          ) : (
            <>
              <div className="proposal-cols">
                <div>Nội dung công việc</div>
                <div>Đối tượng</div>
                <div>Trạng thái</div>
                <div>Người duyệt</div>
              </div>
              {myRequests.map((r) => {
                const step = r.approvalSteps.find((s) => s.order === r.currentStep) || r.approvalSteps[r.approvalSteps.length - 1]
                return (
                  <div className="proposal-row" key={r.id}>
                    <div className="proposal-who">
                      <div className="avatar" style={{ background: 'var(--accent)' }}>{currentEmployee?.name?.[0]}</div>
                      <div>
                        <div className="proposal-name">{r.requester.name}</div>
                        <div className="proposal-time"><IconClock />{fmtTime(r.createdAt)}</div>
                        <RequestMeta request={r} fieldLabels={fieldLabels} />
                      </div>
                    </div>
                    <div className="proposal-object">{r.formType.name}</div>
                    <div className="proposal-status"><span className={`badge ${STATUS_CLASS[r.status]}`}>{STATUS_LABEL[r.status]}</span></div>
                    <div className="proposal-approver">
                      {step?.approver ? <div className="avatar" style={{ background: 'var(--avatar-gray)' }}>{step.approver.name[0]}</div> : '—'}
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </section>

        <section className="panel">
          <PanelHead title="Việc bạn giao, theo dõi" />
          <div className="empty">
            <IconDocument />
            Công việc bạn theo dõi đã được xử lý hết.
          </div>
        </section>
      </div>

      <div className="col">
        <section className="panel">
          <div className="today-head">
            <div className="today-head-title">Hôm nay</div>
            <div className="today-head-nav">
              <IconChevronLeft />
              <IconChevronRight />
              <div className="icon-btn"><IconCalendar /></div>
              <div className="icon-btn"><IconMinus /></div>
            </div>
          </div>
          <div className="today-stats">
            <div className={`stat-box ${today?.checkIn ? 'accent' : 'danger'}`} onClick={!today?.checkIn ? handleCheckIn : undefined} style={{ cursor: today?.checkIn ? 'default' : 'pointer' }}>
              <div className="stat-top danger-ic">Giờ vào <IconAlert /></div>
              <div className="stat-value">{today?.checkIn ? fmtTime(today.checkIn).slice(0, 5) : '--'}</div>
              <div className="stat-sub"><IconClock />{today?.checkIn ? 'Đã check in' : 'Bấm để check in'}</div>
            </div>
            <div className={`stat-box ${today?.checkOut ? 'accent' : 'warning'}`} onClick={today?.checkIn && !today?.checkOut ? handleCheckOut : undefined} style={{ cursor: today?.checkIn && !today?.checkOut ? 'pointer' : 'default' }}>
              <div className="stat-top warning-ic">Giờ ra <IconClock /></div>
              <div className="stat-value">{today?.checkOut ? fmtTime(today.checkOut).slice(0, 5) : '--'}</div>
              <div className="stat-sub"><IconClock />{today?.checkOut ? 'Đã check out' : today?.checkIn ? 'Bấm để check out' : 'Chưa đến giờ'}</div>
            </div>
            <div className="stat-box accent">
              <div className="stat-top">Công</div>
              <div className="stat-value">{today?.workedDays ?? 0}</div>
              <div className="stat-sub">{(today?.workedHours ?? 0).toFixed(2)}h</div>
            </div>
          </div>
          <div className="today-footer"><IconClock />{today ? 'Dữ liệu chấm công hôm nay' : 'Chưa có dữ liệu chấm công'}</div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Lịch và sự kiện</h2>
            <div className="icon-btn"><IconMinus /></div>
          </div>
          <div className="events-body">
            {EVENT_GROUPS.map((g) => (
              <div className="event-group" key={g.day}>
                <div className="event-day-label"><b>{g.day}</b><span>{g.date}</span></div>
                <div className="event-items">
                  {g.items.map((it) => (
                    <div className="event-item" key={it.title}>
                      <div className="event-bar"></div>
                      <div className="event-text">
                        <div className="event-title">{it.title}</div>
                        <div className="event-sub"><IconCalendar />Cả ngày</div>
                      </div>
                      <div className="event-avatar" style={{ background: it.color }}>{it.initial}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Thông báo công ty</h2></div>
          <div className="announce">
            <div className="announce-head">
              <div className="event-avatar" style={{ background: '#d6538f' }}>N</div>
              <div>
                <div className="announce-name">Phạm Thị Hồng Ngọc</div>
                <div className="announce-time"><IconClock />10:25 ng 5/8/2026</div>
              </div>
            </div>
            <div className="announce-body">
              <span className="announce-dot"></span>
              CÔNG VIỆC TRIỂN KHAI NỘI BỘ NHSV | TUẦN 31 (03/08/2026)
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

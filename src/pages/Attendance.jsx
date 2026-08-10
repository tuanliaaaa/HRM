import { useEffect, useMemo, useState } from 'react'
import { IconCalendar, IconClock, IconChevronLeft, IconChevronRight } from '../icons.jsx'
import { api } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'

const WEEKDAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật']

function shiftMonth(month, delta) {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(Date.UTC(y, m - 1 + delta, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

function buildCells(month, recordsByDate) {
  const [y, m] = month.split('-').map(Number)
  const firstWeekday = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7 // 0 = Monday
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const todayStr = new Date().toISOString().slice(0, 10)

  const cells = Array(firstWeekday).fill(null)
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const record = recordsByDate[dateStr]
    cells.push({ day: d, dateStr, record, today: dateStr === todayStr })
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

function fmtHM(iso) {
  const d = new Date(iso)
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`
}

export default function Attendance() {
  const { employee } = useAuth()
  const employeeId = employee?.id
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))
  const [sheet, setSheet] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!employeeId) return
    api.attendance.monthly(month).then(setSheet).catch((err) => setError(err.message))
  }, [month, employeeId])

  const recordsByDate = useMemo(() => {
    const map = {}
    for (const r of sheet?.records || []) map[r.date.slice(0, 10)] = r
    return map
  }, [sheet])

  const cells = useMemo(() => buildCells(month, recordsByDate), [month, recordsByDate])
  const [y, m] = month.split('-')

  return (
    <>
      <div className="subheader">
        <div className="subtabs">
          <div className="subtab active">Bảng công tháng {m}/{y}</div>
        </div>
        <div className="month-picker">
          <button className="icon-btn" type="button" onClick={() => setMonth((mo) => shiftMonth(mo, -1))}><IconChevronLeft /></button>
          <IconCalendar />
          {m}/{y}
          <button className="icon-btn" type="button" onClick={() => setMonth((mo) => shiftMonth(mo, 1))}><IconChevronRight /></button>
        </div>
      </div>

      {error && <div className="badge badge-danger" style={{ margin: '12px 24px 0' }}>{error}</div>}

      <div className="layout">
        <div className="cal-panel">
          <div className="cal-grid">
            {WEEKDAYS.map((d) => <div className="cal-headcell" key={d}>{d}</div>)}
            {cells.map((c, i) => {
              if (!c) return <div className="cal-cell empty" key={i}></div>
              const r = c.record
              let value = null
              let color = 'blue'
              if (r) {
                if (r.status === 'off' || r.status === 'holiday') { value = 'N'; color = 'green' }
                else if (r.status === 'leave') { value = 'P'; color = 'warning' }
                else { value = r.workedDays; color = r.workedDays > 0 ? 'green' : 'blue' }
              }
              return (
                <div className={`cal-cell${c.today ? ' today' : ''}`} key={i}>
                  <div className="cal-date">{String(c.day).padStart(2, '0')}</div>
                  {value !== null && <div className={`cal-value ${color}`}>{value}</div>}
                  {r?.checkIn && <div className="cal-time">{fmtHM(r.checkIn)}{r.checkOut ? ` - ${fmtHM(r.checkOut)}` : ''}</div>}
                  {r?.shift && <div className="cal-shift">{r.shift.name}</div>}
                </div>
              )
            })}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><h2>Thống kê T{m}, {y}</h2></div>
          <div className="stats-cards">
            <div className="stat-card">
              <div className="stat-card-icon green"><IconCalendar /></div>
              <div className="stat-card-label">Công thực tế</div>
              <div className="stat-card-value">{sheet?.summary.workedDays ?? '—'}<span className="over">/{sheet?.summary.standardDays ?? '—'}</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-card-icon blue"><IconClock /></div>
              <div className="stat-card-label">Giờ làm thực tế</div>
              <div className="stat-card-value">{(sheet?.summary.workedHours ?? 0).toFixed(1)}<span className="over">/{((sheet?.summary.standardDays ?? 0) * 8).toFixed(0)}</span></div>
            </div>
          </div>
          <div className="stats-tabs">
            <div className="stats-tab active">Dữ liệu phát sinh</div>
          </div>
          <div className="stats-list">
            <div className="stats-row"><span>Công làm việc</span><span>{sheet?.summary.workedDays ?? 0}</span></div>
            <div className="stats-row"><span>Giờ làm việc thực tính</span><span>{(sheet?.summary.workedHours ?? 0).toFixed(1)}</span></div>
            <div className="stats-row"><span>Số công chuẩn</span><span>{sheet?.summary.standardDays ?? 0}</span></div>
            <div className="stats-row"><span>Số công nghỉ không lý do</span><span>{sheet?.summary.noReasonAbsences ?? 0}</span></div>
            <div className="stats-row"><span>Giờ làm việc thực tính ban ngày</span><span>{(sheet?.summary.daytimeHours ?? 0).toFixed(1)}</span></div>
            <div className="stats-row"><span>Công theo ca</span><span>{sheet?.summary.shiftDays ?? 0}</span></div>
          </div>
        </div>
      </div>
    </>
  )
}

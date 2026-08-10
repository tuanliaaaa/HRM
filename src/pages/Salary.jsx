import { useEffect, useMemo, useState } from 'react'
import { IconCalendar, IconBarChart, IconMinus, IconChevronDown, IconChevronUp } from '../icons.jsx'
import { api } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'

const MONTH_LABELS = Array.from({ length: 12 }, (_, i) => `Tháng ${i + 1}`)

function fmtVnd(n) {
  return Number(n || 0).toLocaleString('vi-VN')
}

export default function Salary() {
  const { employee } = useAuth()
  const employeeId = employee?.id
  const [year, setYear] = useState(String(new Date().getFullYear()))
  const [records, setRecords] = useState([])
  const [openMonths, setOpenMonths] = useState(new Set())
  const [error, setError] = useState('')

  useEffect(() => {
    if (!employeeId) return
    api.salary.list('mine', year)
      .then((rows) => {
        setRecords(rows)
        if (rows.length) setOpenMonths(new Set([rows[rows.length - 1].month]))
      })
      .catch((err) => setError(err.message))
  }, [year, employeeId])

  const byMonth = useMemo(() => {
    const map = {}
    for (const r of records) map[r.month] = r
    return map
  }, [records])

  const history = useMemo(() => [...records].sort((a, b) => (a.month < b.month ? 1 : -1)), [records])

  function toggle(month) {
    setOpenMonths((prev) => {
      const next = new Set(prev)
      next.has(month) ? next.delete(month) : next.add(month)
      return next
    })
  }

  return (
    <>
      <div className="subheader">
        <div className="subtabs">
          <div className="subtab active">Của bạn</div>
        </div>
        <div className="month-picker" onClick={() => setYear(String(Number(year) - 1))} style={{ cursor: 'pointer' }} title="Xem năm trước">
          <IconCalendar />{year}
        </div>
      </div>

      {error && <div className="badge badge-danger" style={{ margin: '12px 24px 0' }}>{error}</div>}

      <div className="salary-layout">
        <div className="panel">
          <div className="panel-head">
            <h2>Lương thực nhận {year}</h2>
            <div className="panel-head-actions">
              <div className="icon-btn"><IconBarChart /></div>
              <div className="icon-btn"><IconMinus /></div>
            </div>
          </div>
          <div className="month-grid">
            {MONTH_LABELS.map((label, i) => {
              const monthKey = `${year}-${String(i + 1).padStart(2, '0')}`
              const record = byMonth[monthKey]
              return (
                <div className="month-cell" key={label}>
                  <div className="month-label">{label}</div>
                  {record && (
                    <span className="pay-pill">Lương thực nhận: {fmtVnd(record.totalAmount)}đ</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><h2>Lương thực nhận năm</h2></div>
          <div className="salary-history">
            {history.length === 0 && <div className="empty">Chưa có dữ liệu lương cho năm {year}.</div>}
            {history.map((r) => {
              const open = openMonths.has(r.month)
              return (
                <div className="history-entry" key={r.month}>
                  <div className="history-head" onClick={() => toggle(r.month)}>
                    <div className="history-head-left">{r.month}</div>
                    {open ? <IconChevronDown className="chev" /> : <IconChevronUp className="chev" />}
                  </div>
                  {open && (
                    <div className="history-rows">
                      <div className="history-row"><span>Lương cơ bản gross</span><span className="history-value">{fmtVnd(r.baseSalary)}</span></div>
                      {Object.entries(r.allowances).map(([label, value]) => (
                        <div className="history-row" key={label}>
                          <span>{label}</span>
                          <span className="history-value">{fmtVnd(value)}</span>
                        </div>
                      ))}
                      <div className="history-row"><span><b>Tổng thực nhận</b></span><span className="history-value">{fmtVnd(r.totalAmount)}</span></div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}

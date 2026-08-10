import { useEffect, useRef } from 'react'
import {
  IconSearch, IconGlobe, IconCheckCircle, IconFolder, IconShuffle, IconBook, IconSignature,
  IconCalendar, IconDocument, IconArchive, IconClipboard, IconUserPlus, IconUsers, IconCheck,
  IconUmbrella, IconGraduation, IconDollar, IconTarget, IconBarChart,
} from '../icons.jsx'

const WORKPLACE = [
  { label: 'Mạng nội bộ', Icon: IconGlobe, bg: '#e8f1fd', fg: '#3b7dd8' },
  { label: 'Công việc', Icon: IconCheckCircle, bg: '#e7f6ee', fg: '#22a06b' },
  { label: 'Dự án', Icon: IconFolder, bg: '#fdecdc', fg: '#e8834a' },
  { label: 'Quy trình', Icon: IconShuffle, bg: '#f1ecfd', fg: '#8b5cf6' },
  { label: 'Tài liệu', Icon: IconBook, bg: '#fdecdc', fg: '#e8834a' },
  { label: 'Ký số', Icon: IconSignature, bg: '#e8f1fd', fg: '#3b7dd8' },
  { label: 'Lịch biểu', Icon: IconCalendar, bg: '#fdeceb', fg: '#e6483c' },
  { label: 'Văn bản', Icon: IconDocument, bg: '#e7f6ee', fg: '#22a06b' },
  { label: 'Tài sản', Icon: IconArchive, bg: '#e7f6ee', fg: '#22a06b' },
]

const HRM = [
  { label: 'Đơn từ', Icon: IconClipboard, bg: '#e8f1fd', fg: '#3b7dd8' },
  { label: 'Tuyển dụng', Icon: IconUserPlus, bg: '#fdecdc', fg: '#e8834a' },
  { label: 'Nhân sự', Icon: IconUsers, bg: '#e7f6ee', fg: '#22a06b' },
  { label: 'Đánh giá', Icon: IconCheck, bg: '#fdf3d9', fg: '#d19a12' },
  { label: 'IVAN', Icon: IconUmbrella, bg: '#f1ecfd', fg: '#8b5cf6' },
  { label: 'Đào tạo', Icon: IconGraduation, bg: '#fdeceb', fg: '#e6483c' },
  { label: 'Chấm công', Icon: IconCheckCircle, bg: '#e8f1fd', fg: '#3b7dd8' },
  { label: 'Bảng lương', Icon: IconDollar, bg: '#fdeceb', fg: '#e6483c' },
  { label: 'Ứng lương', Icon: IconDollar, bg: '#e7f6ee', fg: '#22a06b' },
  { label: 'KPI', Icon: IconTarget, bg: '#e7f6ee', fg: '#22a06b' },
  { label: 'OKR', Icon: IconBarChart, bg: '#fdf3d9', fg: '#d19a12' },
]

const CRM = [
  { label: 'Khách hàng', Icon: IconUsers, bg: '#e8f1fd', fg: '#3b7dd8' },
  { label: 'Hợp đồng', Icon: IconDocument, bg: '#fdecdc', fg: '#e8834a' },
  { label: 'Bán hàng', Icon: IconBarChart, bg: '#e7f6ee', fg: '#22a06b' },
  { label: 'Marketing', Icon: IconTarget, bg: '#f1ecfd', fg: '#8b5cf6' },
]

function AppTile({ label, Icon, bg, fg }) {
  return (
    <div className="launcher-app">
      <div className="launcher-app-icon" style={{ background: bg, color: fg }}>
        <Icon />
      </div>
      <span>{label}</span>
    </div>
  )
}

export default function AppLauncher({ onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="launcher" ref={ref}>
      <div className="launcher-head">
        <div className="launcher-brand">
          <div className="launcher-brand-mark">1O</div>
          Office
        </div>
        <button className="launcher-search" type="button" aria-label="Tìm kiếm ứng dụng">
          <IconSearch />
        </button>
      </div>
      <div className="launcher-body">
        <section>
          <div className="launcher-section-title">WORKPLACE</div>
          <div className="launcher-grid">
            {WORKPLACE.map((app) => <AppTile key={app.label} {...app} />)}
          </div>
        </section>
        <section>
          <div className="launcher-section-title">HRM</div>
          <div className="launcher-grid">
            {HRM.map((app) => <AppTile key={app.label} {...app} />)}
          </div>
        </section>
        <section>
          <div className="launcher-section-title">CRM</div>
          <div className="launcher-grid">
            {CRM.map((app) => <AppTile key={app.label} {...app} />)}
          </div>
        </section>
      </div>
    </div>
  )
}

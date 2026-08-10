import { NavLink } from 'react-router-dom'
import {
  IconGrid, IconHome, IconBriefcase, IconDollar, IconWallet, IconIdCard, IconClipboard, IconSparkle, IconAtom,
} from '../icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const NAV = [
  { to: '/', label: 'Trang chủ', Icon: IconHome },
  { to: '/attendance', label: 'Công', Icon: IconBriefcase },
  { to: '/salary', label: 'Lương', Icon: IconDollar },
  { to: '/loan', label: 'Vay', Icon: IconWallet },
  { to: '/requests', label: 'Đơn từ', Icon: IconClipboard },
  { to: '/profile', label: 'Hồ sơ', Icon: IconIdCard },
]

const ADMIN_PERMISSIONS = [
  'employees.manage', 'permissions.manage', 'form_types.manage', 'workflows.manage',
  'requests.view_all', 'salary.import', 'salary.view_all', 'attendance.manage_all',
]

export default function Sidebar({ launcherOpen, onToggleLauncher }) {
  const { hasPermission } = useAuth()

  return (
    <nav className="rail">
      <button
        className={`rail-launcher${launcherOpen ? ' open' : ''}`}
        onClick={onToggleLauncher}
        aria-label="Mở danh sách ứng dụng"
        aria-expanded={launcherOpen}
      >
        <IconGrid />
      </button>
      <div className="rail-nav">
        {NAV.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `rail-item${isActive ? ' active' : ''}`}
          >
            <Icon />
            <span>{label}</span>
          </NavLink>
        ))}
        {hasPermission(ADMIN_PERMISSIONS) && (
          <NavLink to="/admin" className={({ isActive }) => `rail-item${isActive ? ' active' : ''}`}>
            <IconSparkle />
            <span>Quản trị</span>
          </NavLink>
        )}
      </div>
      <div className="rail-bottom">
        <button className="rail-ai" type="button">
          <IconAtom />
          <span>AI Support</span>
        </button>
      </div>
    </nav>
  )
}

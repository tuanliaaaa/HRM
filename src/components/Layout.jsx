import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'
import AppLauncher from './AppLauncher.jsx'

export default function Layout() {
  const [launcherOpen, setLauncherOpen] = useState(false)

  return (
    <div className="app">
      <Sidebar launcherOpen={launcherOpen} onToggleLauncher={() => setLauncherOpen((v) => !v)} />
      {launcherOpen && <AppLauncher onClose={() => setLauncherOpen(false)} />}
      <div className={`main${launcherOpen ? ' dimmed' : ''}`} onClick={launcherOpen ? () => setLauncherOpen(false) : undefined}>
        <Topbar />
        <Outlet />
      </div>
    </div>
  )
}

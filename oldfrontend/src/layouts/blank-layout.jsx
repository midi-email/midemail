import { Outlet } from 'react-router-dom'

export default function BlankLayout() {
  return (
    <div className="min-h-screen bg-slate-950 font-sans text-white antialiased">
      <Outlet />
    </div>
  )
}

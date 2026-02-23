import React from 'react'

const Background = () => {
  const dots = React.useMemo(
    () =>
      Array.from({ length: 35 }).map((_, i) => ({
        id: i,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        duration: `${6 + Math.random() * 10}s`,
        delay: `${Math.random() * 8}s`,
        ty: `${12 + Math.random() * 28}px`,
      })),
    []
  )

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-slate-950" aria-hidden="true">
      {/* Subtle grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right,rgba(255,255,255,0.03) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,0.03) 1px,transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Gradient blobs — blue only */}
      <div className="absolute -top-48 -left-48 h-[560px] w-[560px] rounded-full bg-blue-700/15 blur-3xl" />
      <div className="absolute top-1/3 -right-48 h-[500px] w-[500px] rounded-full bg-indigo-600/12 blur-3xl" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[400px] w-[700px] rounded-full bg-blue-800/10 blur-3xl" />

      {/* Radial spotlight at top */}
      <div
        className="absolute inset-x-0 top-0 h-[600px]"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% 0%,rgba(59,130,246,0.08) 0%,transparent 70%)',
        }}
      />

      {/* Floating dots */}
      <div className="absolute inset-0 pointer-events-none">
        {dots.map((d) => (
          <span
            key={d.id}
            className="absolute block h-px w-px rounded-full bg-blue-300/25"
            style={{
              top: d.top,
              left: d.left,
              animation: `fdot ${d.duration} ease-in-out infinite`,
              animationDelay: d.delay,
              '--ty': d.ty,
            }}
          />
        ))}
      </div>

      <style>{`
        @keyframes fdot {
          0%,100%{transform:translateY(0);opacity:.15}
          50%{transform:translateY(var(--ty,20px));opacity:.55}
        }
      `}</style>
    </div>
  )
}

export default Background

import { createContext, useContext, useState, useRef, useCallback } from 'react'

const LayoutContext = createContext(null)

export function useLayout() {
  const ctx = useContext(LayoutContext)
  if (!ctx) throw new Error('useLayout must be used within MainLayout')
  return ctx
}

export function LayoutProvider({ children }) {
  const [chatOpen, setChatOpen] = useState(false)
  const [chatSiteId, setChatSiteId] = useState(null)
  const [chatSite, setChatSite] = useState(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [hideChat, setHideChat] = useState(false)
  const [toolbarNode, setToolbarNode] = useState(null)
  const [chatInitialMessage, setChatInitialMessage] = useState(null)

  const codeUpdateRef = useRef(null)

  const toolbarRefCallback = useCallback((el) => {
    if (el) setToolbarNode(el)
  }, [])

  const registerCodeUpdate = useCallback((fn) => {
    codeUpdateRef.current = fn
    return () => { codeUpdateRef.current = null }
  }, [])

  const handleCodeUpdate = useCallback((code) => {
    codeUpdateRef.current?.(code)
  }, [])

  return (
    <LayoutContext.Provider
      value={{
        chatOpen, setChatOpen,
        chatSiteId, setChatSiteId,
        chatSite, setChatSite,
        fullscreen, setFullscreen,
        hideChat, setHideChat,
        toolbarNode, toolbarRefCallback,
        registerCodeUpdate, handleCodeUpdate,
        chatInitialMessage, setChatInitialMessage,
      }}
    >
      {children}
    </LayoutContext.Provider>
  )
}

export default LayoutContext

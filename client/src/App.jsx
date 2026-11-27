import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { PlayerProvider } from '@/context/PlayerContext'
import { Layout } from '@/components/Layout'
import { Toaster } from '@/components/ui/sonner'
import Home from '@/pages/Home'
import Quests from '@/pages/Quests'
import History from '@/pages/History'
import Roadmap from '@/pages/Roadmap'
import Admin from '@/pages/Admin'
import NotFound from '@/pages/NotFound'

export default function App() {
  return (
    <BrowserRouter>
      <PlayerProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="quests" element={<Quests />} />
            <Route path="history" element={<History />} />
            <Route path="roadmap" element={<Roadmap />} />
            <Route path="admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        <Toaster theme="dark" position="bottom-center" richColors={false} />
      </PlayerProvider>
    </BrowserRouter>
  )
}

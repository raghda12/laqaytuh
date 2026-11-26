import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Browse from './pages/Browse.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import ReportDetails from './pages/ReportDetails.jsx'
import { EditReport, NewReport } from './pages/ReportForm.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="browse" element={<Browse />} />
          <Route path="new" element={<NewReport />} />
          <Route path="report/:id" element={<ReportDetails />} />
          <Route path="report/:id/edit" element={<EditReport />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

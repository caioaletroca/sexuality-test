import { Routes, Route } from 'react-router-dom'
import Home from '@/components/Home'
import Test from '@/components/Test'
import Results from '@/components/Results'
import './App.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/test" element={<Test />} />
      <Route path="/results" element={<Results />} />
    </Routes>
  )
}

export default App

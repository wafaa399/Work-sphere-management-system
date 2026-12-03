import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Profile from './pages/Profile.jsx'
import { getUser } from './utils/auth'

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={getUser() ? '/profile' : '/login'}
            replace
          />
        }
      />

      <Route path="/login" element={<Login />} />

      <Route path="/profile" element={<Profile />} />
    </Routes>
  )
}

export default App
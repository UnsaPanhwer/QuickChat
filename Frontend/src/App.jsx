import React, { useContext } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ProfilePage from './pages/ProfilePage'
import Login from './pages/Login'
import {Toaster} from "react-hot-toast";
import { AuthContext } from '../context/AuthContext'

const App = () => {
  const {authUsers} = useContext(AuthContext)
  return (
    <div className="bg-[url('./src/assets/bgImage.svg')]
     bg-contain">
      <Toaster/>
      <Routes>
        <Route path='/' element={authUsers ? <HomePage/> : <Navigate to="/login"/>}/>
         <Route path='/login' element={!authUsers ? <Login/> : <Navigate to="/"/>}/>
          <Route path='/profile' element={authUsers ? <ProfilePage/> : <Navigate to="/login"/>}/>
      </Routes>
    </div>
  )
}

export default App
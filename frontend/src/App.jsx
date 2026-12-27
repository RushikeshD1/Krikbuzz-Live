import React from 'react';
import { BrowserRouter, Routes, Route} from "react-router-dom";
import HomePage from './pages/HomePage';
import Navbar from './components/NavBar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import Matches from './pages/Matches';
import MatchStatus from './components/MatchStatus';

const App = () => {
  return (
    <BrowserRouter>
    <div className='w-full md:px-28 md:py-2 px-0 py-0'>
      <Navbar/>
      <Routes>
        <Route path={"/"} element={<HomePage />}/>
        <Route path={"/login"} element={<Login />}/>
        <Route path={"/signup"} element={<Signup />}/>
        <Route path={"/profile"} element={<Profile />}/>
        <Route path={"/matches"} element={<Matches />}/>
        <Route path={"/matches/:id"} element={<MatchStatus />}/>
      </Routes>
    </div>
    </BrowserRouter>
  )
}

export default App
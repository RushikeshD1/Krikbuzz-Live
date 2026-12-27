import React from 'react';
import { BrowserRouter, Routes, Route} from "react-router-dom";
import HomePage from './pages/HomePage';
import Navbar from './components/NavBar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import Matches from './pages/Matches';
import MatchStatus from './components/MatchStatus';
import LeaderBoard from './pages/LeaderBoard';
import { Toaster } from "react-hot-toast";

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
        <Route path={"/leaderboard"} element={<LeaderBoard />}/>
      </Routes>
    </div>
     <Toaster position="top-right" reverseOrder={false} />
    </BrowserRouter>
  )
}

export default App
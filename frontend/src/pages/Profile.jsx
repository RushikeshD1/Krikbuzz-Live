import React, { useContext, useState } from 'react'
import { LogOut } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Profile = () => {
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const navigate = useNavigate();
    const {logout} = useContext(AuthContext);

    const handleLogout = async () => {
    try {
        setIsLoggingOut(true);

        await logout();

        navigate("/login");

    } catch (error) {
        console.error(error.message || "Logout failed");
    } finally {
        setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen p-6">
      <h1 className="text-2xl font-bold mb-5">My Profile</h1>

      <button
        onClick={handleLogout}
        disabled={isLoggingOut}
        className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-red-600 hover:bg-red-700 text-white font-medium disabled:opacity-50"
      >
        <LogOut size={18} />
        {isLoggingOut ? "Logging out..." : "Logout"}
      </button>
    </div>
  )
}

export default Profile
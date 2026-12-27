import React, { useContext, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Mail, LockKeyhole, UserRound } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import toast from "react-hot-toast";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  
    const { isAuthenticated, loading, signup } = useContext(AuthContext);
  
      if (loading) return <div>Loading...</div>;
  
      if (isAuthenticated) {
          return <Navigate to="/" replace />;
      }

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const isFormValid =
    name.trim() !== "" &&
    isValidEmail &&
    password.length >= 8 &&
    agreed;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid || isSubmitting) return;

    // Signup API will be connected here

    try{
      setIsSubmitting(true);
      await signup(name, email, password);
      toast.success("Account created successfully!");

      setEmail("");
      setPassword("");
      setName("");

      navigate("/");
    }catch(err){
      console.error(error.message || "signup failed");
      toast.error(err.response?.data?.message || "Signup failed. Please try again.");
    }finally{
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex justify-center px-5">
      <div className="w-full max-w-sm pt-6">

        <h1 className="text-2xl font-bold text-center text-black mb-10">
          Sign Up
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          
          {/* Terms */}
          <label className="flex items-center gap-2 text-xs text-gray-500">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="w-4 h-4 accent-[#088f69]"
            />
            <span>
              I agree to the{" "}
              <a href="/privacy" className="text-blue-500 underline">
                Privacy Notice
              </a>{" "}
              and{" "}
              <a href="/terms" className="text-blue-500 underline">
                Terms of Service
              </a>
            </span>
          </label>

          {/* Name */}
          <div className="relative">
            <UserRound
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-14 pl-12 pr-4 border border-gray-300 rounded-md text-sm outline-none focus:border-[#088f69]"
            />
          </div>

          {/* Email */}
          <div className="relative">
            <Mail
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value.toLowerCase())}
              className="w-full h-14 pl-12 pr-4 border border-gray-300 rounded-md text-sm outline-none focus:border-[#088f69]"
            />
          </div>

          {/* Password */}
          <div className="relative">
            <LockKeyhole
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-14 pl-12 pr-4 border border-gray-300 rounded-md text-sm outline-none focus:border-[#088f69]"
            />
          </div>

          

          {/* Continue */}
          <button
            type="submit"
            disabled={!isFormValid}
            className={`w-full h-10 mt-4 text-white text-sm rounded-sm transition ${
              isFormValid
                ? "bg-[#088f69] hover:bg-[#067a5a] cursor-pointer"
                : "bg-[#A6CFC3] cursor-not-allowed"
            }`}
          >
            {isSubmitting ? "Creating account..." : "Continue"}
          </button>

        </form>

        <p className="text-center text-sm text-gray-700 mt-5">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-500 underline">
            Log In
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Signup;
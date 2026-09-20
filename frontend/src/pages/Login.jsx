import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import logo from '../assets/kedalla-logo.svg'

function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [selectedRole, setSelectedRole] = useState('Owner')

  const handleLogin = (e) => {
    e.preventDefault()
    console.log('Username:', username)
    console.log('Password:', password)
    console.log('Remember Me:', rememberMe)
    navigate('/dashboard')
  }

  const selectRole = (role, defaultUsername) => {
    setSelectedRole(role)
    setUsername(defaultUsername)
    if (!password) {
      setPassword('123456')
    }
  }

  return (
    <div
  className="min-h-screen relative bg-cover bg-center bg-no-repeat flex items-center justify-center px-4 py-8"
  style={{
    backgroundImage: "url('/guest-house-bg.png')",
  }}
>
    

      {/* Background Overlay */}
      <div className="absolute inset-0 bg-black/35"></div>


      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md">

        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl p-8 sm:p-10">

          {/* Logo */}
          <div className="flex justify-center mb-3">

           <img
         src={logo}
         alt="Kedalla Family Resort"
         className="w-52 mx-auto h-auto object-contain"
        />
          </div>


          {/* Subtitle */}
          <div className="text-center mb-8">

           <p className="text-gray-500 text-sm mt-1">
                Management & Reservation System
            </p>

            <div className="flex items-center justify-center gap-3 mt-3">

              <div className="h-px bg-gray-200 w-12"></div>

              <span className="text-xs tracking-widest text-gray-400 uppercase">
                Welcome
              </span>

              <div className="h-px bg-gray-200 w-12"></div>

            </div>

          </div>


          {/* Login Form */}
          <form onSubmit={handleLogin}>

            {/* Username */}
            <div className="mb-3">

              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Username
              </label>

              <div className="relative">

                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  👤
                </span>

                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full pl-10 pr-4 py-3.5 border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  required
                />

              </div>

            </div>


            {/* Password */}
            <div className="mb-3">

              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">

                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  🔒
                </span>

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-12 py-3.5 border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>

              </div>

            </div>


            {/* Remember + Forgot */}
            <div className="flex items-center justify-between mb-6">

              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">

                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-blue-600"
                />

                Remember me

              </label>

              <button
                type="button"
                className="text-sm text-blue-600 font-medium hover:text-blue-800"
              >
                Forgot password?
              </button>

            </div>


            {/* Login Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl transition duration-200 shadow-lg shadow-blue-600/20"
            >

              <span className="flex items-center justify-center gap-3">
                Login
                <span className="text-xl">→</span>
              </span>

            </button>

          </form>


          {/* Divider */}
          <div className="flex items-center gap-4 my-7">

            <div className="h-px bg-gray-200 flex-1"></div>

            <span className="text-xs text-gray-400 uppercase tracking-widest">
              System Access
            </span>

            <div className="h-px bg-gray-200 flex-1"></div>

          </div>


          {/* Roles */}
          <div className="grid grid-cols-2 gap-2">

            {/* Owner */}
            <div 
              onClick={() => selectRole('Owner', 'owner')}
              className={`border rounded-xl p-4 text-center transition cursor-pointer ${
                selectedRole === 'Owner'
                  ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/20'
                  : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50/50'
              }`}
            >

              <div className="text-2xl mb-2">
                👤
              </div>

              <h3 className="font-semibold text-gray-800 text-sm">
                Owner
              </h3>

              <p className="text-xs text-gray-400 mt-1">
                Full Access
              </p>

            </div>


            {/* Data Entry */}
            <div 
              onClick={() => selectRole('Data Entry', 'staff')}
              className={`border rounded-xl p-4 text-center transition cursor-pointer ${
                selectedRole === 'Data Entry'
                  ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/20'
                  : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50/50'
              }`}
            >

              <div className="text-2xl mb-2">
                👥
              </div>

              <h3 className="font-semibold text-gray-800 text-sm">
                Data Entry
              </h3>

              <p className="text-xs text-gray-400 mt-1">
                Limited Access
              </p>

            </div>

          </div>


          {/* Footer */}
          <p className="text-center text-xs text-gray-400 mt-4">
                © 2026 Kedalla Family Resort. All rights reserved.
            </p>

        </div>

      </div>


      {/* Left Side Quote - Desktop */}
      <div className="hidden lg:block absolute left-10 bottom-12 z-10 text-white max-w-sm">

        <p className="text-3xl font-serif italic leading-relaxed drop-shadow-lg">
          More than a stay,
          <br />
          a place to belong.
        </p>

        <div className="w-12 h-0.5 bg-white mt-5"></div>

        <p className="text-xs tracking-[0.3em] uppercase mt-4 opacity-90">
          Comfort • Nature • Hospitality
        </p>

      </div>


      {/* Right Side Quote - Desktop */}
      <div className="hidden xl:block absolute right-10 bottom-12 z-10 text-white text-right">

        <p className="text-xl font-serif italic drop-shadow-lg">
          Your home away from home
        </p>

      </div>

    </div>
  )
}

export default Login
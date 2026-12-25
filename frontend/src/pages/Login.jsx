import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Users,
  BedDouble,
  Leaf,
  HeartHandshake,
  Menu,
  X,
  AlertCircle,
  Loader2,
} from 'lucide-react'

import logo from '../assets/kedalla-logo.svg'

function Login() {
  const navigate = useNavigate()
  const { login, logout } = useAuth()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [selectedRole, setSelectedRole] = useState('OWNER')

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()

    setError('')

    if (!username.trim()) {
      setError('Please enter your username.')
      return
    }

    if (!password) {
      setError('Please enter your password.')
      return
    }

    try {
      setLoading(true)

      const result = await login(username.trim(), password)

      if (!result.success) {
        setError(result.message)
        return
      }

      if (result.role?.toUpperCase() !== selectedRole.toUpperCase()) {
        logout()
        setError(
          `This account is registered as ${result.role}, not ${selectedRole}.`
        )
        return
      }

      navigate('/dashboard')

    } catch (err) {
      console.error('Login error:', err)
      setError('Something went wrong. Please try again.')

    } finally {
      setLoading(false)
    }
  }

  return (
   <div
  className="
    min-h-screen
    lg:h-screen
    lg:overflow-hidden
  "
>
  {/* =========================================================
          MOBILE HEADER
      ========================================================= */}

      <header
        className="
          lg:hidden
          fixed top-0 left-0 right-0
          z-50
          h-14
          bg-white
          border-b border-gray-200
          flex items-center justify-between
          px-4
        "
      >

        {/* Mobile menu button */}

        <button
          type="button"
          onClick={() =>
            setMobileMenuOpen(!mobileMenuOpen)
          }
          className="
            w-9 h-9
            flex items-center justify-center
            rounded-lg
            text-gray-700
            hover:bg-gray-100
            transition
          "
        >
          {mobileMenuOpen ? (
            <X size={21} />
          ) : (
            <Menu size={21} />
          )}
        </button>

      </header>


      {/* =========================================================
          MOBILE MENU
      ========================================================= */}

      {mobileMenuOpen && (
        <div
          className="
            lg:hidden
            fixed
            top-14
            left-0
            right-0
            z-40
            bg-white
            border-b border-gray-200
            shadow-lg
            p-3
          "
        >

          <button
            type="button"
            className="
              block
              w-full
              text-left
              px-4
              py-2.5
              rounded-lg
              text-sm
              text-gray-700
              hover:bg-gray-50
            "
          >
            About Kedalla
          </button>

          <button
            type="button"
            className="
              block
              w-full
              text-left
              px-4
              py-2.5
              rounded-lg
              text-sm
              text-gray-700
              hover:bg-gray-50
            "
          >
            Contact Admin
          </button>

        </div>
      )}


      {/* =========================================================
          MAIN LAYOUT
      ========================================================= */}

    <div
  className="
    min-h-screen
    lg:h-screen
    lg:w-full
    lg:overflow-hidden
    lg:grid
    lg:grid-cols-[1.22fr_1fr]
  "
>


        {/* =======================================================
            LEFT / IMAGE SECTION
        ======================================================= */}

       <section
  className="
    hidden
    lg:flex
    relative
    h-screen
    overflow-hidden
  "
>

          <div
            className="
              absolute
              inset-0
              bg-cover
              bg-center
            "
            style={{
              backgroundImage:
                "url('/guest-house-bg.png')",
            }}
          />

          <div className="absolute inset-0 bg-black/30" />

          <div
            className="
              absolute
              inset-x-0
              bottom-0
              h-2/3
              bg-gradient-to-t
              from-black/70
              via-black/20
              to-transparent
            "
          />


      <div
  className="
    relative
    z-10
    w-full
    h-full
    flex
    flex-col
    justify-between
    p-8
    xl:p-12
    2xl:p-14
  "
>

            {/* Top */}

            <div>

              <p
                className="
                  text-white
                  text-xs
                  tracking-[0.35em]
                  font-medium
                "
              >
                KEDALLA FAMILY RESORT
              </p>

              <p
                className="
                  text-white/75
                  text-xs
                  tracking-[0.25em]
                  mt-2
                "
              >
                A HOME AWAY FROM HOME
              </p>

            </div>


            {/* Main message */}

            <div
              className="
                max-w-xl
                text-white
                pb-4
              "
            >

              <div
                className="
                  w-12
                  h-px
                  bg-white/70
                  mb-5
                "
              />

              <h1
                className="
                  font-serif
                  text-4xl
                  xl:text-5xl
                  2xl:text-6xl
                  leading-[1.05]
                  font-medium
                "
              >
                A Peaceful Stay
                <br />
                Awaits You
              </h1>

              <p
                className="
                  mt-5
                  max-w-lg
                  text-white/90
                  text-base
                  xl:text-lg
                  leading-relaxed
                "
              >
                Comfortable rooms, thoughtful service
                and unforgettable moments in a peaceful
                natural environment.
              </p>


              {/* Features */}

              <div
                className="
                  mt-7
                  flex
                  flex-wrap
                  gap-5
                  xl:gap-7
                "
              >

                {/* Comfortable */}

                <div className="flex items-center gap-2.5">

                  <div
                    className="
                      w-9 h-9
                      rounded-full
                      border border-white/40
                      bg-white/10
                      backdrop-blur-sm
                      flex items-center justify-center
                    "
                  >
                    <BedDouble size={17} />
                  </div>

                  <div>

                    <p className="text-xs xl:text-sm font-medium">
                      Comfortable
                    </p>

                    <p className="text-[11px] xl:text-xs text-white/70">
                      Rooms
                    </p>

                  </div>

                </div>


                {/* Natural */}

                <div className="flex items-center gap-2.5">

                  <div
                    className="
                      w-9 h-9
                      rounded-full
                      border border-white/40
                      bg-white/10
                      backdrop-blur-sm
                      flex items-center justify-center
                    "
                  >
                    <Leaf size={17} />
                  </div>

                  <div>

                    <p className="text-xs xl:text-sm font-medium">
                      Natural
                    </p>

                    <p className="text-[11px] xl:text-xs text-white/70">
                      Environment
                    </p>

                  </div>

                </div>


                {/* Friendly */}

                <div className="flex items-center gap-2.5">

                  <div
                    className="
                      w-9 h-9
                      rounded-full
                      border border-white/40
                      bg-white/10
                      backdrop-blur-sm
                      flex items-center justify-center
                    "
                  >
                    <HeartHandshake size={17} />
                  </div>

                  <div>

                    <p className="text-xs xl:text-sm font-medium">
                      Friendly
                    </p>

                    <p className="text-[11px] xl:text-xs text-white/70">
                      Service
                    </p>

                  </div>

                </div>

              </div>


              {/* Quote */}

              <div
                className="
                  mt-7
                  flex
                  items-center
                  gap-3
                "
              >

                <div
                  className="
                    w-8
                    h-px
                    bg-white/60
                  "
                />

                <div>

                  <p
                    className="
                      font-serif
                      italic
                      text-base
                      xl:text-lg
                    "
                  >
                    More than a stay
                  </p>

                  <p
                    className="
                      font-serif
                      italic
                      text-base
                      xl:text-lg
                      text-white/80
                    "
                  >
                    It's a feeling.
                  </p>

                </div>

              </div>

            </div>


            {/* Desktop footer */}

            <div
              className="
                flex
                items-center
                justify-between
                text-[10px]
                xl:text-xs
                text-white/65
              "
            >

              <span>
                © 2026 Kedalla Family Resort
              </span>

              <span>
                Management & Reservation System
              </span>

            </div>

          </div>

        </section>


        {/* =======================================================
            LOGIN SECTION
        ======================================================= */}

       <section
  className="
    min-w-0
    min-h-screen
    flex
    items-center
    justify-center
    px-4
    sm:px-6
    lg:px-10
    xl:px-12
    py-6
    bg-[#f8f7f3]
    relative
    overflow-hidden
    lg:h-screen
  "
>

          {/* Decorative circles */}

          <div
            className="
              absolute
              -right-24
              -bottom-24
              w-72
              h-72
              rounded-full
              border
              border-[#dce2d8]
            "
          />

          <div
            className="
              absolute
              -right-10
              -bottom-10
              w-48
              h-48
              rounded-full
              border
              border-[#dce2d8]
            "
          />


          {/* Login content */}

       <div
  className="
    relative
    z-10
    w-full
    max-w-[390px]
  "
>

            {/* =================================================
                DESKTOP LOGO ONLY
            ================================================= */}

            <div
              className="
                hidden
                lg:block
                text-center
                mb-5
              "
            >

              <img
  src={logo}
  alt="Kedalla Family Resort"
  className="
    w-24
    xl:w-28
    h-auto
    mx-auto
  "
/>

            </div>


            {/* =================================================
                LOGIN CARD
            ================================================= */}

           <div
  className="
    bg-white
    rounded-2xl
    border border-gray-200
    shadow-[0_15px_45px_rgba(35,50,40,0.08)]
    p-5
    sm:p-6
  "
>

              {/* Heading */}

              <div className="mb-4 sm:mb-5">

                <h2
                  className="
                    font-serif
                    text-[29px]
                    sm:text-3xl
                    text-gray-900
                  "
                >
                  Welcome Back
                </h2>

                <p
                  className="
                    text-gray-500
                    text-xs
                    sm:text-sm
                    mt-1
                  "
                >
                  Sign in to continue to Kedalla Family Resort
                </p>

              </div>


              {/* =================================================
                  ROLE SELECTION
              ================================================= */}

              <div className="mb-4 sm:mb-5">

                <p
                  className="
                    text-[11px]
                    sm:text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-gray-500
                    mb-2
                  "
                >
                  Select your role
                </p>


                <div
                  className="
                    grid
                    grid-cols-2
                    gap-2.5
                  "
                >


                  {/* OWNER */}

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedRole('OWNER')
                    }
                    disabled={loading}
                    className={`
                      h-[60px]
                      text-left
                      rounded-xl
                      border
                      px-2.5
                      sm:px-3
                      transition-all
                      duration-200
                      ${
                        selectedRole === 'OWNER'
                          ? 'border-[#315a3d] bg-[#315a3d] text-white shadow-md'
                          : 'border-gray-200 bg-white text-gray-800 hover:border-[#9aaf9f] hover:bg-[#f7faf7]'
                      }
                    `}
                  >

                    <div className="flex items-center gap-2.5">

                      <div
                        className={`
                          w-8
                          h-8
                          shrink-0
                          rounded-lg
                          flex
                          items-center
                          justify-center
                          ${
                            selectedRole === 'OWNER'
                              ? 'bg-white/15'
                              : 'bg-[#eef3ee] text-[#315a3d]'
                          }
                        `}
                      >
                        <ShieldCheck size={17} />
                      </div>

                      <div className="min-w-0">

                        <p className="font-semibold text-sm">
                          Owner
                        </p>

                        <p
                          className={`
                            text-[10px]
                            sm:text-[11px]
                            mt-0.5
                            ${
                              selectedRole === 'OWNER'
                                ? 'text-white/70'
                                : 'text-gray-400'
                            }
                          `}
                        >
                          Full access
                        </p>

                      </div>

                    </div>

                  </button>


                  {/* STAFF */}

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedRole('STAFF')
                    }
                    disabled={loading}
                    className={`
                      h-[60px]
                      text-left
                      rounded-xl
                      border
                      px-2.5
                      sm:px-3
                      transition-all
                      duration-200
                      ${
                        selectedRole === 'STAFF'
                          ? 'border-[#315a3d] bg-[#315a3d] text-white shadow-md'
                          : 'border-gray-200 bg-white text-gray-800 hover:border-[#9aaf9f] hover:bg-[#f7faf7]'
                      }
                    `}
                  >

                    <div className="flex items-center gap-2.5">

                      <div
                        className={`
                          w-8
                          h-8
                          shrink-0
                          rounded-lg
                          flex
                          items-center
                          justify-center
                          ${
                            selectedRole === 'STAFF'
                              ? 'bg-white/15'
                              : 'bg-[#eef3ee] text-[#315a3d]'
                          }
                        `}
                      >
                        <Users size={17} />
                      </div>

                      <div className="min-w-0">

                        <p className="font-semibold text-sm">
                          Staff
                        </p>

                        <p
                          className={`
                            text-[10px]
                            sm:text-[11px]
                            mt-0.5
                            ${
                              selectedRole === 'STAFF'
                                ? 'text-white/70'
                                : 'text-gray-400'
                            }
                          `}
                        >
                          Daily operations
                        </p>

                      </div>

                    </div>

                  </button>

                </div>

              </div>


              {/* =================================================
                  DIVIDER
              ================================================= */}

              <div
                className="
                  flex
                  items-center
                  gap-2.5
                  mb-4
                "
              >

                <div className="h-px bg-gray-200 flex-1" />

                <span
                  className="
                    text-[10px]
                    sm:text-[11px]
                    text-gray-400
                    whitespace-nowrap
                  "
                >
                  Sign in to your account
                </span>

                <div className="h-px bg-gray-200 flex-1" />

              </div>


              {/* =================================================
                  ERROR
              ================================================= */}

              {error && (
                <div
                  className="
                    mb-4
                    flex
                    items-start
                    gap-2
                    rounded-lg
                    border
                    border-red-200
                    bg-red-50
                    px-3
                    py-2.5
                  "
                >

                  <AlertCircle
                    size={16}
                    className="
                      text-red-500
                      mt-0.5
                      shrink-0
                    "
                  />

                  <p
                    className="
                      text-xs
                      text-red-700
                    "
                  >
                    {error}
                  </p>

                </div>
              )}


              {/* =================================================
                  FORM
              ================================================= */}

              <form onSubmit={handleLogin}>


                {/* USERNAME */}

                <div className="mb-3.5">

                  <label
                    className="
                      block
                      text-xs
                      sm:text-sm
                      font-semibold
                      text-gray-700
                      mb-1.5
                    "
                  >
                    Username
                  </label>

                  <div className="relative">

                    <User
                      size={16}
                      className="
                        absolute
                        left-3.5
                        top-1/2
                        -translate-y-1/2
                        text-gray-400
                      "
                    />

                    <input
                      type="text"
                      value={username}
                      onChange={(e) =>
                        setUsername(e.target.value)
                      }
                      placeholder="Enter your username"
                      autoComplete="username"
                      disabled={loading}
                      required
                      className="
                        w-full
                        h-11
                        pl-10
                        pr-4
                        rounded-lg
                        border border-gray-200
                        bg-white
                        text-gray-800
                        text-sm
                        placeholder-gray-400
                        outline-none
                        transition
                        focus:border-[#315a3d]
                        focus:ring-4
                        focus:ring-[#315a3d]/10
                        disabled:bg-gray-50
                      "
                    />

                  </div>

                </div>


                {/* PASSWORD */}

                <div className="mb-3">

                  <label
                    className="
                      block
                      text-xs
                      sm:text-sm
                      font-semibold
                      text-gray-700
                      mb-1.5
                    "
                  >
                    Password
                  </label>

                  <div className="relative">

                    <Lock
                      size={16}
                      className="
                        absolute
                        left-3.5
                        top-1/2
                        -translate-y-1/2
                        text-gray-400
                      "
                    />

                    <input
                      type={
                        showPassword
                          ? 'text'
                          : 'password'
                      }
                      value={password}
                      onChange={(e) =>
                        setPassword(e.target.value)
                      }
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      disabled={loading}
                      required
                      className="
                        w-full
                        h-11
                        pl-10
                        pr-11
                        rounded-lg
                        border border-gray-200
                        bg-white
                        text-gray-800
                        text-sm
                        placeholder-gray-400
                        outline-none
                        transition
                        focus:border-[#315a3d]
                        focus:ring-4
                        focus:ring-[#315a3d]/10
                        disabled:bg-gray-50
                      "
                    />

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      className="
                        absolute
                        right-3.5
                        top-1/2
                        -translate-y-1/2
                        text-gray-400
                        hover:text-gray-700
                        transition
                      "
                    >
                      {showPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>

                  </div>

                </div>


                {/* REMEMBER / FORGOT */}

                <div
                  className="
                    flex
                    items-center
                    justify-between
                    mb-4
                  "
                >

                  <label
                    className="
                      flex
                      items-center
                      gap-2
                      cursor-pointer
                    "
                  >

                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) =>
                        setRememberMe(e.target.checked)
                      }
                      disabled={loading}
                      className="
                        w-4
                        h-4
                        accent-[#315a3d]
                      "
                    />

                    <span
                      className="
                        text-[11px]
                        sm:text-xs
                        text-gray-600
                      "
                    >
                      Remember me
                    </span>

                  </label>


                  <button
                    type="button"
                    disabled={loading}
                    className="
                      text-[11px]
                      sm:text-xs
                      font-medium
                      text-[#315a3d]
                      hover:text-[#23452d]
                    "
                  >
                    Forgot Password?
                  </button>

                </div>


                {/* SIGN IN */}

                <button
                  type="submit"
                  disabled={loading}
                  className="
                    w-full
                    h-11
                    rounded-lg
                    bg-[#315a3d]
                    hover:bg-[#274b32]
                    disabled:bg-[#7c9582]
                    text-white
                    text-sm
                    font-semibold
                    flex
                    items-center
                    justify-center
                    gap-2
                    transition
                    shadow-sm
                  "
                >

                  {loading ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />

                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In

                      <ArrowRight size={17} />
                    </>
                  )}

                </button>

              </form>


              {/* =================================================
                  CONTACT ADMIN
              ================================================= */}

              <div className="mt-4 text-center">

                <p
                  className="
                    text-[11px]
                    sm:text-xs
                    text-gray-500
                  "
                >
                  Need access to the system?

                  <button
                    type="button"
                    className="
                      ml-1
                      font-semibold
                      text-[#315a3d]
                      hover:underline
                    "
                  >
                    Contact Admin
                  </button>
                </p>

              </div>

            </div>


            {/* =================================================
                MOBILE FOOTER
            ================================================= */}

            <div
              className="
                text-center
                mt-3
                pb-1
                lg:hidden
              "
            >

              <p className="text-[10px] text-gray-400">
                © 2026 Kedalla Family Resort
              </p>

              <p className="text-[10px] text-gray-400 mt-0.5">
                Management & Reservation System
              </p>

            </div>


            {/* =================================================
                DESKTOP FOOTER
            ================================================= */}

            <div
              className="
                hidden
                lg:block
                text-center
                mt-3
              "
            >

              <p className="text-[10px] xl:text-xs text-gray-400">
                © 2026 Kedalla Family Resort
              </p>

              <p className="text-[10px] xl:text-xs text-gray-400 mt-0.5">
                Management & Reservation System
              </p>

            </div>

          </div>

        </section>

      </div>

    </div>
  )
}

export default Login

function Dashboard() {
  return (
    <div>

      {/* Header */}
      <div className="mb-6">

        <h1 className="text-2xl font-bold text-gray-800">
          Dashboard
        </h1>

        <p className="text-gray-500 mt-1">
          Welcome back. Here's what's happening today.
        </p>

      </div>


      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Available Rooms */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">

          <p className="text-sm text-gray-500">
            Available Rooms
          </p>

          <h2 className="text-3xl font-bold text-green-600 mt-2">
            8
          </h2>

        </div>


        {/* Occupied */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">

          <p className="text-sm text-gray-500">
            Occupied Rooms
          </p>

          <h2 className="text-3xl font-bold text-blue-600 mt-2">
            12
          </h2>

        </div>


        {/* Check-ins */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">

          <p className="text-sm text-gray-500">
            Today's Check-ins
          </p>

          <h2 className="text-3xl font-bold text-orange-500 mt-2">
            5
          </h2>

        </div>


        {/* Check-outs */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">

          <p className="text-sm text-gray-500">
            Today's Check-outs
          </p>

          <h2 className="text-3xl font-bold text-red-500 mt-2">
            3
          </h2>

        </div>

      </div>


      {/* Room Status */}
      <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

        <h2 className="text-lg font-semibold text-gray-800 mb-5">
          Room Status
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">

          <div className="p-4 rounded-xl bg-green-50">
            <p className="text-sm text-green-700">
              Available
            </p>

            <p className="text-2xl font-bold text-green-700 mt-1">
              8
            </p>
          </div>


          <div className="p-4 rounded-xl bg-blue-50">
            <p className="text-sm text-blue-700">
              Occupied
            </p>

            <p className="text-2xl font-bold text-blue-700 mt-1">
              12
            </p>
          </div>


          <div className="p-4 rounded-xl bg-yellow-50">
            <p className="text-sm text-yellow-700">
              Cleaning
            </p>

            <p className="text-2xl font-bold text-yellow-700 mt-1">
              2
            </p>
          </div>


          <div className="p-4 rounded-xl bg-red-50">
            <p className="text-sm text-red-700">
              Maintenance
            </p>

            <p className="text-2xl font-bold text-red-700 mt-1">
              1
            </p>
          </div>

        </div>

      </div>

    </div>
  )
}

export default Dashboard
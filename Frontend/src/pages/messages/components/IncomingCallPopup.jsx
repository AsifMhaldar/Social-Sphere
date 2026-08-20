import Avatar from "./Avatar";

export default function IncomingCallPopup({
  callTypeIncoming,
  caller,
  acceptCall,
  rejectCall,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 opacity-5" />

        <div className="relative p-8 text-center">
          <Avatar
            user={caller}
            size="w-20 h-20 mx-auto mb-4"
            textClass="text-3xl"
            showStatus
            online
          />
          <h2 className="text-xl font-bold text-gray-800 mb-1">
            {caller?.firstName || "Someone"} {caller?.lastName || ""}
          </h2>
          <p className="text-sm text-gray-500 mb-6 flex items-center justify-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" />
            </span>
            Incoming {callTypeIncoming} Call
          </p>

          <div className="flex justify-center gap-8">
            <button
              onClick={rejectCall}
              className="flex flex-col items-center gap-2 group"
            >
              <span className="w-14 h-14 bg-gradient-to-br from-red-500 to-rose-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-red-500/30 group-hover:scale-110 active:scale-95 transition-all">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </span>
              <span className="text-xs font-medium text-gray-500">
                Decline
              </span>
            </button>

            <button
              onClick={acceptCall}
              className="flex flex-col items-center gap-2 group"
            >
              <span className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-green-500/30 group-hover:scale-110 active:scale-95 transition-all">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
              </span>
              <span className="text-xs font-medium text-gray-500">Accept</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

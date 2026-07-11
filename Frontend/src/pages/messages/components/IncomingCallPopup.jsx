export default function IncomingCallPopup({
  callTypeIncoming,
  acceptCall,
  rejectCall,
}) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl text-center w-80">
        <h2 className="text-lg font-semibold mb-4">
          Incoming {callTypeIncoming} Call
        </h2>
        <div className="flex justify-center gap-6">
          <button
            onClick={acceptCall}
            className="bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700 transition-colors"
          >
            Accept
          </button>
          <button
            onClick={rejectCall}
            className="bg-red-600 text-white px-6 py-2 rounded-full hover:bg-red-700 transition-colors"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}

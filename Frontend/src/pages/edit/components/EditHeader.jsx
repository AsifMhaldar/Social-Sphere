export default function EditHeader({ goToProfile, refreshData }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Edit Profile &amp; Posts
        </h1>
        <p className="text-gray-600">Manage your profile and posts</p>
      </div>

      <div className="flex gap-3 mt-4 md:mt-0">
        <button
          onClick={goToProfile}
          className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white"
        >
          View Profile
        </button>
        <button
          onClick={refreshData}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
        >
          Refresh
        </button>
      </div>
    </div>
  );
}

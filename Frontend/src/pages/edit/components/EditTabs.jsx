export default function EditTabs({ activeTab, setActiveTab, postsCount }) {
  const tab = (key, label) => (
    <button
      onClick={() => setActiveTab(key)}
      className={`px-4 py-3 font-medium ${
        activeTab === key
          ? "text-blue-600 border-b-2 border-blue-600"
          : "text-gray-500 hover:text-gray-700"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex border-b border-gray-200 mb-6">
      {tab("profile", "Profile Settings")}
      {tab("posts", `Manage Posts (${postsCount})`)}
    </div>
  );
}

export default function ProfileForm({
  editForm,
  previewUrl,
  selectedFile,
  uploading,
  editLoading,
  fileInputRef,
  handleProfilePicClick,
  handleFileSelect,
  handleEditChange,
  handleUpdateProfile,
  goToProfile,
}) {
  return (
    <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-200 shadow-sm">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Profile</h2>

      <form onSubmit={handleUpdateProfile}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

          {/* ── Profile Picture ── */}
          <div className="md:col-span-2">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Profile Picture
            </label>

            <div className="flex flex-col md:flex-row items-start md:items-center gap-6 mb-4">
              {/* Clickable avatar */}
              <div
                className="relative group cursor-pointer"
                onClick={handleProfilePicClick}
              >
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-gray-200 group-hover:border-blue-500 transition-all">
                  <img
                    src={previewUrl || editForm.profilePic || "https://via.placeholder.com/150"}
                    alt="Profile preview"
                    className="w-full h-full object-cover group-hover:opacity-80 transition-opacity"
                  />
                </div>
                {/* Camera overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
              </div>

              <div className="flex-1 space-y-3">
                <div>
                  <p className="text-sm text-gray-600 mb-2">
                    Click on the profile picture to upload a new one
                  </p>
                  <button
                    type="button"
                    onClick={handleProfilePicClick}
                    className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-sm font-medium transition-colors"
                  >
                    {selectedFile ? "Change Image" : "Upload Image"}
                  </button>
                </div>

                {selectedFile && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-sm text-green-700 font-medium">
                      ✓ New image selected: {selectedFile.name}
                    </p>
                    <p className="text-xs text-green-600 mt-1">
                      Click "Save Changes" to upload and update your profile
                    </p>
                  </div>
                )}

                {uploading && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-sm text-blue-700">Uploading image...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Hidden file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/*"
              className="hidden"
            />

            {/* URL fallback */}
            <div className="mt-3">
              <p className="text-sm text-gray-600 mb-2">Or enter a URL:</p>
              <input
                type="text"
                name="profilePic"
                value={editForm.profilePic}
                onChange={handleEditChange}
                className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://example.com/your-image.jpg"
              />
              <p className="text-gray-500 text-xs mt-1">
                Supported formats: JPEG, PNG, GIF, WebP | Max size: 5MB
              </p>
            </div>
          </div>

          {/* ── First Name ── */}
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">
              First Name *
            </label>
            <input
              type="text"
              name="firstName"
              value={editForm.firstName}
              onChange={handleEditChange}
              className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* ── Last Name ── */}
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Last Name *
            </label>
            <input
              type="text"
              name="lastName"
              value={editForm.lastName}
              onChange={handleEditChange}
              className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* ── Bio ── */}
          <div className="md:col-span-2">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Bio
            </label>
            <textarea
              name="bio"
              value={editForm.bio}
              onChange={handleEditChange}
              rows="4"
              className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Tell us about yourself..."
            />
            <p className="text-gray-500 text-xs mt-1">
              Share something about yourself (max 500 characters)
            </p>
          </div>
        </div>

        {/* ── Actions ── */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={goToProfile}
            className="px-6 py-3 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={goToProfile}
            disabled={editLoading || uploading}
            className="px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {editLoading ? (
              <span className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Saving...
              </span>
            ) : uploading ? (
              <span className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Uploading...
              </span>
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

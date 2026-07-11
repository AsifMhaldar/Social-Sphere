import { NavLink } from "react-router-dom";
import PostItem from "../../../Components/Post/PostItem";
import PostUpload from "../../../Components/Post/PostUpload";

export default function FeedSection({
  isAuthenticated,
  posts,
  setPosts,
  loading,
  fetchError,
  handleLike,
}) {
  return (
    <div className="flex-1 lg:ml-72 pt-16 lg:pt-6">
      <main className="max-w-2xl xl:max-w-4xl mx-auto px-4 py-4">
        {/* Post Upload Section */}
        <div className="mb-6">
          {isAuthenticated ? (
            <PostUpload onUpload={(p) => setPosts((prev) => [p, ...prev])} />
          ) : (
            <div className="bg-white rounded-xl p-6 text-center shadow-sm">
              <p className="text-gray-600 mb-3">Login to share your thoughts</p>
              <NavLink
                to="/login"
                className="inline-block px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-shadow"
              >
                Login
              </NavLink>
            </div>
          )}
        </div>

        {/* Error Message */}
        {fetchError && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6">
            {fetchError}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600" />
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">📷</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No Posts Yet
            </h3>
            <p className="text-gray-500">Be the first to share something!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostItem
                key={post._id}
                post={post}
                onLike={() => handleLike(post._id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

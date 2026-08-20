import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Bookmark, Trash2 } from "lucide-react";

import API from "../utils/axiosClient";
import PostItem from "../Components/Post/PostItem";
import Sidebar from "./home/components/Sidebar";
import BottomNav from "./home/components/BottomNav";
import { buildNavItems, buildBottomNavItems } from "./home/navItems";

export default function Saved() {
  const user = useSelector((s) => s.auth.user);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSaved = async () => {
    setError(null);
    try {
      const res = await API.get("/posts/saved");
      setPosts(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to load saved posts"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const handleUnsave = async (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
    try {
      await API.put(`/posts/${postId}/save`);
    } catch {
      fetchSaved();
    }
  };

  const handleLike = async (postId) => {
    try {
      const res = await API.put(`/posts/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, likesCount: res.data.likesCount, isLiked: res.data.liked }
            : p
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const navItems = buildNavItems(user?._id);
  const bottomNavItems = buildBottomNavItems(user?._id);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      <Sidebar user={user} navItems={navItems} />

      <main className="flex-1 lg:ml-72">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-2 mb-6">
            <Bookmark className="w-6 h-6 text-yellow-500 fill-yellow-500" />
            <h1 className="text-2xl font-bold">Saved Posts</h1>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
              {error}
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center shadow-sm">
              <Bookmark className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No saved posts yet
              </h3>
              <p className="text-gray-500">
                Tap the bookmark on any post or reel to save it here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {posts.map((post) => (
                <div key={post._id} className="relative">
                  <PostItem post={post} onLike={() => handleLike(post._id)} />
                  <button
                    onClick={() => handleUnsave(post._id)}
                    className="absolute top-3 right-3 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 cursor-pointer"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <BottomNav bottomNavItems={bottomNavItems} />
    </div>
  );
}

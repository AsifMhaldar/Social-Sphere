import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Home as HomeIcon,
  Search as SearchIcon,
  Compass,
  Bell,
  Mail,
  Bookmark,
  Grid3X3,
  Users,
  User,
} from "lucide-react";

import API from "../../utils/axiosClient";
import MobileHeader from "./components/MobileHeader";
import MobileMenu from "./components/MobileMenu";
import Sidebar from "./components/Sidebar";
import FeedSection from "./components/FeedSection";
import BottomNav from "./components/BottomNav";

export default function Home() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const { user, isAuthenticated } = useSelector((s) => s.auth);

  // ── Fetch Feed ──────────────────────────────────────────────
  const fetchFeed = async () => {
    setFetchError(null);
    try {
      const res = await API.get("/posts/feed");
      if (!Array.isArray(res.data)) {
        setPosts([]);
        return;
      }
      setPosts(res.data);
    } catch (err) {
      setFetchError(
        err.response?.data?.message || err.message || "Failed to load feed"
      );
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ── Post Actions ─────────────────────────────────────────────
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

  // ── Navigation ───────────────────────────────────────────────
  const goToMessages = () => navigate("/messages");

  const navItems = [
    { icon: HomeIcon,   label: "Home",          to: "/home" },
    { icon: SearchIcon, label: "Search",        to: "/search" },
    { icon: Compass,    label: "Explore",       to: "/explore" },
    { icon: Bell,       label: "Notifications", to: "/notifications" },
    { icon: Mail,       label: "Messages",      to: "/messages" },
    { icon: Bookmark,   label: "Saved",         to: "/saved" },
    { icon: Grid3X3,    label: "Posts",         to: "/posts" },
    { icon: Users,      label: "Friends",       to: "/friends" },
    { icon: User,       label: "Profile",       to: `/profile/${user?._id}` },
  ];

  const bottomNavItems = [
    { icon: HomeIcon,   label: "Home",          to: "/home" },
    { icon: SearchIcon, label: "Search",        to: "/search" },
    { icon: Compass,    label: "Explore",       to: "/explore" },
    { icon: Bell,       label: "Notifications", to: "/notifications" },
    { icon: User,       label: "Profile",       to: `/profile/${user?._id}` },
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Mobile Header */}
      <MobileHeader
        isScrolled={isScrolled}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        goToMessages={goToMessages}
      />

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <MobileMenu
          user={user}
          navItems={navItems}
          setMobileMenuOpen={setMobileMenuOpen}
        />
      )}

      {/* Desktop Layout */}
      <div className="flex">
        {/* Desktop Sidebar */}
        <Sidebar user={user} navItems={navItems} />

        {/* Main Feed */}
        <FeedSection
          isAuthenticated={isAuthenticated}
          posts={posts}
          setPosts={setPosts}
          loading={loading}
          fetchError={fetchError}
          handleLike={handleLike}
        />
      </div>

      {/* Bottom Navigation for Mobile */}
      <BottomNav bottomNavItems={bottomNavItems} />
    </div>
  );
}

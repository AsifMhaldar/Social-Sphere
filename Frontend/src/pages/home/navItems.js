import {
  Home as HomeIcon,
  Search as SearchIcon,
  Compass,
  Bell,
  Mail,
  Bookmark,
  Users,
  User,
  Clapperboard,
} from "lucide-react";

export const buildNavItems = (userId) => [
  { icon: HomeIcon, label: "Home", to: "/home" },
  { icon: SearchIcon, label: "Search", to: "/search" },
  { icon: Compass, label: "Explore", to: "/explore" },
  { icon: Clapperboard, label: "Reels", to: "/reels" },
  { icon: Bell, label: "Notifications", to: "/notifications" },
  { icon: Mail, label: "Messages", to: "/messages" },
  { icon: Bookmark, label: "Saved", to: "/saved" },
  { icon: Users, label: "Friends", to: "/friends" },
  { icon: User, label: "Profile", to: `/profile/${userId}` },
];

export const buildBottomNavItems = (userId) => [
  { icon: HomeIcon, label: "Home", to: "/home" },
  { icon: SearchIcon, label: "Search", to: "/search" },
  { icon: Clapperboard, label: "Reels", to: "/reels" },
  { icon: Compass, label: "Explore", to: "/explore" },
  { icon: Bell, label: "Notifications", to: "/notifications" },
  { icon: User, label: "Profile", to: `/profile/${userId}` },
];

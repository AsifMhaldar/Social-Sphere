import { Menu, X, Sparkles, Send } from "lucide-react";
import SocialSphere from "../../../assets/socialsphere.png";

export default function MobileHeader({
  isScrolled,
  mobileMenuOpen,
  setMobileMenuOpen,
  goToMessages,
  goToFriends,
}) {
  return (
    <header
      className={`lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b transition-shadow ${
        isScrolled ? "shadow-md" : ""
      }`}
    >
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <img
            src={SocialSphere}
            className="w-8 h-8 rounded-lg"
            alt="SocialSphere logo"
          />
          <span className="font-bold text-lg">SocialSphere</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={goToFriends}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Friends"
          >
            <Sparkles size={22} />
          </button>
          <button
            onClick={goToMessages}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative"
            title="Messages"
          >
            <Send size={22} />
          </button>
        </div>
      </div>
    </header>
  );
}

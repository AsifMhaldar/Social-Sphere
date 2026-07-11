import { useState, useEffect } from "react";

/**
 * Tracks whether the viewport is mobile-sized and
 * controls sidebar visibility on resize.
 */
export function useResponsive() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(true);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return { isMobile, sidebarOpen, setSidebarOpen };
}

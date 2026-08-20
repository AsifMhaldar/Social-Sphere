/**
 * Renders a user's avatar (image if present, otherwise an initial),
 * with an optional online status dot.
 */
export default function Avatar({
  user,
  size = "w-12 h-12",
  online = false,
  showStatus = false,
  textClass = "text-lg",
}) {
  const initials = (user?.firstName || "?").charAt(0).toUpperCase();
  const imgSrc = user?.profilePic;

  return (
    <div className="relative shrink-0">
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={user?.firstName}
          className={`${size} rounded-full object-cover ring-2 ring-white shadow-md`}
        />
      ) : (
        <div
          className={`${size} rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-fuchsia-500 text-white flex items-center justify-center font-bold ${textClass} shadow-md ring-2 ring-white`}
        >
          {initials}
        </div>
      )}
      {showStatus && (
        <span
          className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${
            online ? "bg-green-500" : "bg-gray-300"
          }`}
        />
      )}
    </div>
  );
}

export default function FollowButton({ user, busy, onClick }) {
  if (user.isCurrentUser) return null;

  const isFollowing = Boolean(user.isFollowing);
  const isPending = Boolean(user.followRequestPending);

  let label = "Follow";
  let cls = "bg-blue-600 hover:bg-blue-700 text-white";
  if (isFollowing) {
    label = "Following";
    cls =
      "bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300";
  } else if (isPending) {
    label = "Requested";
    cls =
      "bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-700 border border-gray-300";
  }

  return (
    <button
      onClick={onClick}
      disabled={busy}
      className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 ${cls}`}
    >
      {label}
    </button>
  );
}

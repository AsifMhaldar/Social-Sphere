import { useRef } from "react";

export default function MessageInput({ handleSend, handleTyping }) {
  const inputRef = useRef(null);

  const submit = () => {
    const val = inputRef.current?.value?.trim();
    if (val) {
      handleSend(val);
      inputRef.current.value = "";
    }
  };

  return (
    <div className="bg-white border-t border-gray-200 px-6 py-4">
      <div className="flex gap-3">
        <input
          ref={inputRef}
          type="text"
          placeholder="Type a message..."
          className="flex-1 px-4 py-3 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          onKeyPress={(e) => {
            if (e.key === "Enter") submit();
          }}
          onInput={handleTyping}
        />
        <button
          onClick={submit}
          className="px-6 py-3 bg-indigo-600 text-white rounded-full font-semibold hover:bg-indigo-700 transition-colors shadow-md hover:shadow-lg"
        >
          Send
        </button>
      </div>
    </div>
  );
}

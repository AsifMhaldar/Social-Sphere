import { useEffect, useRef, useState } from "react";

const EMOJIS = [
  "😀","😁","😂","🤣","😊","😍","🥰","😘","😎","🤩",
  "🥳","😢","😭","😡","🤯","😴","👍","👎","👏","🙏",
  "🤝","💪","✌️","🤞","❤️","🧡","💛","💚","💙","💜",
  "🖤","💯","🔥","✨","🎉","🎂","🎁","⚽","🏀","☕",
  "🍕","🍔","🌮","🚀","🐶","🐱","🌸","🌈",
];

const formatRecTime = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function MessageInput({
  handleSend,
  handleTyping,
  handleSendImage,
  handleSendVoice,
}) {
  const inputRef = useRef(null);
  const fileRef = useRef(null);

  const [showEmoji, setShowEmoji] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const recSecondsRef = useRef(0);
  const recTimerRef = useRef(null);

  const submit = () => {
    const val = inputRef.current?.value?.trim();
    if (val) {
      handleSend(val);
      inputRef.current.value = "";
      inputRef.current.focus();
    }
  };

  const insertEmoji = (emoji) => {
    const el = inputRef.current;
    if (!el) return;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    el.value = el.value.slice(0, start) + emoji + el.value.slice(end);
    el.focus();
    el.setSelectionRange(start + emoji.length, start + emoji.length);
  };

  const onPickImage = (e) => {
    const file = e.target.files?.[0];
    if (file) handleSendImage(file);
    e.target.value = "";
  };

  // ── Voice recording ───────────────────────────────────────
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recSecondsRef.current = 0;
      setRecSeconds(0);

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        stream.getTracks().forEach((t) => t.stop());
        const duration = recSecondsRef.current;
        handleSendVoice(blob, duration);
        setIsRecording(false);
        setRecSeconds(0);
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);

      recTimerRef.current = setInterval(() => {
        recSecondsRef.current += 1;
        setRecSeconds(recSecondsRef.current);
      }, 1000);
    } catch (err) {
      console.error("Mic error:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state !== "inactive") {
      mediaRecorderRef.current?.stop();
    }
    clearInterval(recTimerRef.current);
  };

  const cancelRecording = () => {
    mediaRecorderRef.current?.stream?.getTracks().forEach((t) => t.stop());
    mediaRecorderRef.current = null;
    clearInterval(recTimerRef.current);
    setIsRecording(false);
    setRecSeconds(0);
  };

  useEffect(() => {
    return () => {
      clearInterval(recTimerRef.current);
      mediaRecorderRef.current?.stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="bg-white border-t border-gray-200 px-4 sm:px-6 py-3">
      <div className="max-w-3xl mx-auto relative">
        {/* Emoji panel */}
        {showEmoji && !isRecording && (
          <div className="absolute bottom-full mb-2 left-0 z-20 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 p-3 grid grid-cols-8 gap-1">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => insertEmoji(emoji)}
                className="text-xl hover:bg-indigo-50 rounded-lg p-1 transition-colors"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {isRecording ? (
          /* Recording UI */
          <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-full pl-4 pr-1.5 py-1.5 shadow-sm">
            <span className="flex items-center gap-2 text-red-600 font-medium text-sm">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
              </span>
              {formatRecTime(recSeconds)}
            </span>
            <span className="flex-1 text-xs text-red-400 truncate">
              Recording voice message...
            </span>
            <button
              onClick={cancelRecording}
              className="w-10 h-10 flex items-center justify-center text-gray-500 hover:bg-red-100 rounded-full transition-colors"
              title="Cancel"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <button
              onClick={stopRecording}
              className="w-10 h-10 bg-red-600 text-white rounded-full flex items-center justify-center shadow-md shadow-red-500/30 hover:bg-red-700 transition-colors"
              title="Send"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        ) : (
          /* Normal input UI */
          <div className="flex items-center gap-2 bg-gray-100 rounded-full pl-4 pr-1.5 py-1.5 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white transition-all shadow-sm">
            {/* Emoji button */}
            <button
              onClick={() => setShowEmoji((v) => !v)}
              className={`w-8 h-8 shrink-0 flex items-center justify-center rounded-full transition-colors ${showEmoji ? "text-indigo-600 bg-indigo-50" : "text-gray-400 hover:text-indigo-600"}`}
              title="Emoji"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>

            {/* Image attach */}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickImage} />
            <button
              onClick={() => fileRef.current?.click()}
              className="w-8 h-8 shrink-0 flex items-center justify-center text-gray-400 hover:text-indigo-600 rounded-full transition-colors"
              title="Send photo"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>

            <input
              ref={inputRef}
              type="text"
              placeholder="Type a message..."
              className="flex-1 py-2 bg-transparent text-sm focus:outline-none"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  submit();
                }
              }}
              onInput={handleTyping}
            />

            {/* Voice button */}
            <button
              onClick={startRecording}
              className="w-8 h-8 shrink-0 flex items-center justify-center text-gray-400 hover:text-indigo-600 rounded-full transition-colors"
              title="Voice message"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-14 0m7 7v3m-4 0h8M12 12a3 3 0 01-3-3V6a3 3 0 116 0v3a3 3 0 01-3 3z" />
              </svg>
            </button>

            <button
              onClick={submit}
              className="w-10 h-10 shrink-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full flex items-center justify-center hover:from-indigo-700 hover:to-purple-700 active:scale-95 transition-all shadow-md shadow-indigo-500/30"
              title="Send"
            >
              <svg className="w-5 h-5 -ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

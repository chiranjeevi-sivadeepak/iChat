import React, { useState, useEffect, useRef } from "react";
import Header from "./Header";
import EmojiPicker from "emoji-picker-react";
import ClientOverview from "./ClientOverview";
import ChatHistory from "./ChatHistory";
import { v4 as uuid } from "uuid";

function MainContent({ activeTab, user, socket, setIsSidebarOpen }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [connectedUsers, setConnectedUsers] = useState([]);
  const [sessionId] = useState(uuid());

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!socket || !user) return;
    const onMessage = (msg) => {
      setMessages((prev) => [...prev, { ...msg, isMe: msg.from === user.username }]);
    };
    socket.on("message", onMessage);
    socket.on("typing", (d) => d.username !== user.username && setTypingUser(d.username));
    socket.on("stop-typing", () => setTypingUser(null));
    socket.on("connected-users", (users) => {
      console.log("📊 Connected users updated:", users);
      setConnectedUsers(users);
    });
    
    // Register user and request connected users list
    socket.emit("register-user", { username: user.username });
    
    return () => {
      socket.off("message", onMessage);
      socket.off("typing");
      socket.off("stop-typing");
      socket.off("connected-users");
    };
  }, [socket, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUser]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    socket.emit("message", { from: user.username, text: inputText, sessionId });
    socket.emit("stop-typing");
    setInputText("");
    setShowEmoji(false);
  };

  const handleTyping = (e) => {
    setInputText(e.target.value);
    socket.emit("typing", { username: user.username });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => socket.emit("stop-typing"), 1000);
  };

  const onEmojiClick = (emojiData) => {
    setInputText((prev) => prev + emojiData.emoji);
  };

  return (
    <div className="flex flex-col h-full bg-[#0B1120] bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-900/10 via-slate-950 to-slate-950 text-slate-200 overflow-hidden">
      {/* HEADER */}
      <div className="z-30">
        <Header
          title={
            activeTab === "group" ? "Live Group Chat" : 
            activeTab === "clients" ? "Active Network" : "Archived Sessions"
          }
          user={user}
          socket={socket}
          setIsSidebarOpen={setIsSidebarOpen}
        />
      </div>

      {/* CHAT CONTENT */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 md:px-8 py-4 space-y-4 custom-scrollbar">
        {activeTab === "group" && (
          <div className="flex flex-col gap-4">
            {messages.map((msg, i) => (
              <div key={msg._id || i} className={`flex ${msg.isMe ? "justify-end" : "justify-start"}`}>
                <div className={`flex flex-col max-w-[80%] md:max-w-[60%] ${msg.isMe ? "items-end" : "items-start"}`}>
                  {!msg.isMe && (
                    <span className="text-[10px] font-bold text-blue-400 ml-2 mb-1 uppercase tracking-wider">
                      {msg.from}
                    </span>
                  )}
                  <div
                    className={`px-4 py-3 shadow-lg ${
                      msg.isMe
                        ? "bg-blue-600 text-white rounded-2xl rounded-tr-none"
                        : "bg-slate-800/80 backdrop-blur-sm text-slate-100 rounded-2xl rounded-tl-none border border-slate-700/50"
                    }`}
                  >
                    <p className="text-sm md:text-base leading-relaxed">{msg.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {typingUser && (
          <div className="flex items-center gap-2 text-slate-500 animate-pulse ml-2">
            <div className="flex gap-1">
              <span className="w-1 h-1 bg-slate-500 rounded-full animate-bounce"></span>
              <span className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
            <span className="text-xs font-medium">{typingUser} is typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />

        {activeTab === "clients" && <ClientOverview clients={connectedUsers} />}
        {activeTab === "history" && <ChatHistory />}
      </div>

      {/* INPUT AREA */}
      {activeTab === "group" && (
        <div className="p-4 md:p-6 bg-gradient-to-t from-slate-950 to-transparent">
          <div className="max-w-4xl mx-auto relative">
            {/* EMOJI PICKER OVERLAY */}
            {showEmoji && (
              <div className="absolute bottom-20 left-0 z-50 shadow-2xl border border-slate-700 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                <EmojiPicker 
                  theme="dark" 
                  onEmojiClick={onEmojiClick}
                  width={300}
                  height={400}
                />
              </div>
            )}

            <form 
              onSubmit={handleSend} 
              className="bg-slate-900/90 backdrop-blur-md border border-slate-700/50 rounded-2xl p-2 flex items-center gap-2 shadow-2xl focus-within:border-blue-500/50 transition-all"
            >
              <button 
                type="button" 
                onClick={() => setShowEmoji(!showEmoji)}
                className={`p-2.5 rounded-xl transition-colors ${showEmoji ? "bg-blue-600/20 text-blue-400" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>
              </button>
              
              <input
                value={inputText}
                onChange={handleTyping}
                placeholder="Message group..."
                className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 px-2 py-2 focus:outline-none text-sm md:text-base"
              />
              
              <button 
                disabled={!inputText.trim()}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 text-white p-2.5 rounded-xl transition-all shadow-[0_0_15px_rgba(37,99,235,0.4)] active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rotate-45 -translate-y-0.5"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MainContent;
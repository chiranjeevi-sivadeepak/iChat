import React, { useState, useEffect } from "react";

const ChatHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionMessages, setSessionMessages] = useState([]);
  // NEW: State to track if we are looking at the list or messages on mobile
  const [showMobileList, setShowMobileList] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/chat/history");
        const data = await res.json();
        setHistory(data);
        setLoading(false);
      } catch (err) {
        console.error("Error:", err);
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const handleViewSession = async (sessionId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/chat/messages/${sessionId}`);
      const data = await res.json();
      setSessionMessages(data);
      setSelectedSession(sessionId);
      // On mobile, hide the list and show the chat after selection
      setShowMobileList(false);
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm("Delete this conversation?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/chat/history/${sessionId}`, { method: "DELETE" });
      if (res.ok) {
        setHistory(history.filter((h) => h._id !== sessionId));
        if (selectedSession === sessionId) {
          setSelectedSession(null);
          setSessionMessages([]);
          setShowMobileList(true);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-950 text-slate-400">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-blue-500/20 rounded-full mb-4"></div>
          <p className="text-sm tracking-wide">Restoring conversations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-[#0B1120] text-slate-200 overflow-hidden border border-slate-800 md:rounded-xl shadow-2xl relative">
      
      {/* SIDEBAR: Session List */}
      <div className={`
        ${showMobileList ? "flex" : "hidden"} 
        md:flex w-full md:w-80 border-r border-slate-800 flex-col bg-[#0F172A] z-20
      `}>
        <div className="p-4 md:p-5 border-b border-slate-800 flex justify-between items-center bg-[#0F172A]/80 backdrop-blur-md sticky top-0">
          <h2 className="font-bold text-lg text-white">History</h2>
          <span className="text-xs bg-slate-800 px-2 py-1 rounded-md text-slate-400 font-mono">
            {history.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 opacity-40">
              <p className="text-sm">No sessions yet</p>
            </div>
          ) : (
            history
              .filter((s) => s._id)
              .map((session) => (
                <div
                  key={session._id}
                  onClick={() => handleViewSession(session._id)}
                  className={`group relative p-4 rounded-xl cursor-pointer transition-all duration-200 border ${
                    selectedSession === session._id
                      ? "bg-blue-600/10 border-blue-500/40"
                      : "bg-slate-900/40 border-transparent hover:border-slate-700 hover:bg-slate-800/50"
                  }`}
                >
                  <div className="pr-10">
                    <p className={`text-sm truncate font-medium ${selectedSession === session._id ? "text-blue-400" : "text-slate-300"}`}>
                      {session.lastMessage || "Empty Conversation"}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1.5 uppercase tracking-wider font-semibold">
                      {session.lastTime ? new Date(session.lastTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : "N/A"}
                    </p>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSession(session._id);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 opacity-100 md:opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all bg-slate-800/50 md:bg-transparent rounded-lg"
                    title="Delete Session"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
              ))
          )}
        </div>
      </div>

      {/* MAIN CONTENT: Messages */}
      <div className={`
        ${!showMobileList ? "flex" : "hidden"} 
        md:flex flex-1 flex-col bg-slate-950/50 relative
      `}>
        {!selectedSession ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-6 text-center">
            <div className="p-4 bg-slate-900/50 rounded-full mb-4 border border-slate-800">
               <svg className="opacity-20" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </div>
            <p className="text-sm">Select a conversation from history to view messages</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <header className="h-16 border-b border-slate-800 flex items-center justify-between px-4 md:px-6 bg-[#0B1120]/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-3">
                {/* BACK BUTTON: Only visible on mobile */}
                <button 
                  onClick={() => setShowMobileList(true)}
                  className="md:hidden p-2 -ml-2 text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                </button>
                <div>
                  <h3 className="text-xs md:text-sm font-semibold text-white">
                    Session <span className="text-blue-400">#{String(selectedSession).slice(-6)}</span>
                  </h3>
                  <p className="text-[9px] md:text-[10px] text-slate-500 uppercase tracking-widest">
                    {sessionMessages.length} total messages
                  </p>
                </div>
              </div>
            </header>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 custom-scrollbar">
              {sessionMessages.map((msg, i) => {
                const isBot = msg.from?.toLowerCase().includes("bot") || msg.from?.toLowerCase().includes("ai");
                return (
                  <div key={msg._id || i} className={`flex flex-col ${isBot ? "items-start" : "items-end"} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                    <div className="flex items-center gap-2 mb-1 px-1">
                       <span className={`text-[10px] font-bold uppercase tracking-tighter ${isBot ? "text-purple-400" : "text-blue-400"}`}>
                        {isBot ? "✨ AI Assistant" : "You"}
                      </span>
                      <span className="text-[10px] text-slate-600">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    
                    <div className={`max-w-[90%] md:max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                      isBot 
                      ? "bg-slate-800/80 text-slate-100 rounded-tl-none border border-slate-700/50" 
                      : "bg-blue-600 text-white rounded-tr-none shadow-blue-900/20 shadow-lg"
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatHistory;
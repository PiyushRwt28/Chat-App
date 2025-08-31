import React, { useState, useRef, useEffect } from "react";
import "./MessageArea.css";

export default function MessageArea({
  selectedContact,
  messages,
  sendMessage,
  userId,
  setMessages,
}) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  // --- Send message ---
  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input);
    setInput("");
  };

  // --- Auto-scroll to bottom when messages change ---
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // --- Delete all messages for current contact ---
  const deleteAll = async () => {
    if (!selectedContact) return;
    if (!window.confirm("Are you sure you want to delete this chat?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:5000/api/chat/delete/${selectedContact._id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();

      if (data.message === "deleted") {
        alert("Chat deleted successfully");
        setMessages([]); // immediately clear messages
      } else {
        alert("Failed to delete chat");
      }
    } catch (e) {
      console.error("Error deleting chat:", e);
    }
  };

  // --- Empty state when no contact is selected ---




  return (
    <div className="message-area">
      {/* Header */}
      <div className="chat-header">
        <span className="chat-title">
          Chat with <b>{selectedContact.name}</b>
        </span>
        <button className="delete-btn" onClick={deleteAll}>
          Delete Chat
        </button>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="no-messages">No messages yet</div>
        ) : (
          messages.map((msg, idx) => {
            const senderId = msg.sender?._id || msg.sender?.id || msg.sender;
            const isMe = String(senderId) === String(userId);

            return (
              <div
                key={msg._id || msg.createdAt || idx}
                className={`chat-bubble ${isMe ? "me" : "them"}`}
              >
                <div className="message-text">{msg.text}</div>
                <div className="message-time">
                  {new Date(msg.createdAt || Date.now()).toLocaleTimeString(
                    [],
                    {
                      hour: "2-digit",
                      minute: "2-digit",
                    }
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="chat-input">
        <input
          type="text"
          value={input}
          placeholder="Type a message..."
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
}

import React, { useState } from "react";
import "./MessageArea.css";

export default function MessageArea({ selectedContact, messages, sendMessage, userId, setMessages }) {
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input);
    setInput("");
  };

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
        setMessages([]); // clear messages
      } else {
        alert("Failed to delete chat");
      }
    } catch {
      alert("Error deleting chat");
    }
  };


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
            const isMe = msg.sender === userId;
            return (
              <div
                key={msg._id || idx}
                className={`chat-bubble ${isMe ? "me" : "them"}`}
              >
                <div className="message-text">{msg.text}</div>
                <div className="message-time">
                  {new Date(msg.createdAt || Date.now()).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            );
          })
        )}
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

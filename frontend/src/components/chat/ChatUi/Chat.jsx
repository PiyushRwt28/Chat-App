import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "../SideBar/SideBar.jsx";
import MessageArea from "../MessageArea/MessageArea.jsx";
import { io } from "socket.io-client";

// Initialize socket outside component
const socket = io("http://localhost:5000");

export default function Chat() {
  const [user] = useState(JSON.parse(localStorage.getItem("user")));
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);

  const token = localStorage.getItem("token");
  const userId = user?._id || user?.id;

  // Load messages for selected contact
  const loadMessages = useCallback(
    async (contact) => {
      if (!contact || !token) return;

      setSelectedContact(contact);
      localStorage.setItem("lastContact", JSON.stringify(contact));

      try {
        const res = await fetch(
          `http://localhost:5000/api/chat/messages/${contact._id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (!res.ok) throw new Error("Failed to fetch messages");

        const data = await res.json();

        // Normalize messages
        const formatted = data.map((msg) => ({
          ...msg,
          sender: msg.sender?._id ? msg.sender : { _id: msg.sender },
          receiver: msg.receiver?._id ? msg.receiver : { _id: msg.receiver },
        }));

        setMessages(formatted);
      } catch (err) {
        console.error("Error loading messages:", err);
        setMessages([]); // Ensure UI shows empty instead of stale messages
      }
    },
    [token]
  );


  // Join socket room
  useEffect(() => {
    if (userId) socket.emit("join", userId);
  }, [userId]);

  // Listen for incoming messages
  useEffect(() => {
    const handleNewMessage = (msg) => {
      const senderId = msg.sender?._id || msg.sender?.id || msg.sender;
      if (String(senderId) === String(userId)) return; // Ignore own messages

      if (
        selectedContact &&
        (String(senderId) === String(selectedContact._id || selectedContact.id) ||
          String(msg.receiver?._id || msg.receiver?.id || msg.receiver) ===
          String(selectedContact._id || selectedContact.id))
      ) {
        const formatted = {
          ...msg,
          sender: msg.sender?._id
            ? msg.sender
            : { _id: senderId },
        };
        setMessages((prev) => [...prev, formatted]);
      }
    };

    socket.on("newMessage", handleNewMessage);
    return () => socket.off("newMessage", handleNewMessage);
  }, [selectedContact, userId]);


  // Load contacts and last selected contact
  // Load contacts
  useEffect(() => {
    if (!token) return;

    const fetchContacts = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        // Filter out self
        const filteredContacts = data.filter(c => c._id !== userId);
        setContacts(filteredContacts);

        // Load last selected contact after contacts are set
        const lastContact = JSON.parse(localStorage.getItem("lastContact"));
        if (lastContact) {
          const found = filteredContacts.find(c => c._id === lastContact._id);
          if (found) loadMessages(found);
        }
      } catch (err) {
        console.error("Error loading contacts:", err);
      }
    };

    fetchContacts();
  }, [userId, token, loadMessages]);


  // Send message to backend
  const sendMessage = (text) => {
    if (!text.trim() || !selectedContact || !userId) return;

    const msg = {
      sender: userId,
      receiver: selectedContact._id || selectedContact.id,
      text,
    };

    // Emit via socket
    socket.emit("sendMessage", msg);

    // Optimistically update UI
    setMessages((prev) => [
      ...prev,
      { ...msg, sender: { _id: userId }, createdAt: new Date() },
    ]);
  };

  return (
    <div className="chat-container" style={{ display: "flex", height: "100vh" }}>
      <Sidebar
        contacts={contacts}
        setSelectedContact={loadMessages}
        socket={socket}
      />
      {selectedContact ? (
        <MessageArea
          selectedContact={selectedContact}
          messages={messages}
          sendMessage={sendMessage}
          userId={userId}
          setMessages={setMessages}
        />
      ) : (
        <div
          style={{
            flexGrow: 1,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            backgroundColor:"pink"
          }}
        >
          <h2>Select a contact to start chatting</h2>
        </div>
      )}
    </div>
  );
}

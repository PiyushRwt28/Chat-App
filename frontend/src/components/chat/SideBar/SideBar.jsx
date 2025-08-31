import React, { useState } from "react";
import { MoreVertical, Circle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Sidebar.css";

export default function Sidebar({ contacts = [], setSelectedContact }) {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // Filter contacts by search input
  const filteredContacts = contacts.filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="sidebar">
      {/* Top Bar: Search + Menu */}
      <div className="sidebar-top">
        <input
          type="text"
          placeholder="Search contacts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <div className="menu-wrapper">
          <MoreVertical
            size={22}
            className="menu-icon"
            onClick={() => setMenuOpen(!menuOpen)}
          />
          {menuOpen && (
            <div className="dropdown-menu">
              <button onClick={handleLogout}>Logout</button>
            </div>
          )}
        </div>
      </div>

      {/* Contact List */}
      <ul className="contact-list">
        {filteredContacts.length === 0 ? (
          <li className="no-contacts">No contacts found</li>
        ) : (
          filteredContacts.map((c) => (
            <li
              key={c._id}
              className="contact-item"
              onClick={() => setSelectedContact(c)}
            >
              <div className="contact-info">
                <span className="contact-name">{c.name}</span>
                <span className="contact-email">{c.email}</span>
              </div>
              <Circle
                size={12}
                color={c.isOnline ? "green" : "gray"}
                fill={c.isOnline ? "green" : "none"}
              />
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

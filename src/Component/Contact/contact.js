import React, { useState, useEffect } from "react";
import "./contact.css";
import ChatWindow from "../ChatWindow/chatWindow";

function Contact() {
  const [contact, setContact] = useState([]);
  const [selectedContact, setSelectedContact] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    fetch("http://localhost:5000/api/contacts/contacts", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      },
    })
      .then((response) => response.json())
      .then((data) => setContact(data))
      .catch((error) => console.error("Error fetching contacts:", error));
  }, []);

  function handleClick(c) {
    setSelectedContact(c);
  }

  const copyContact = [...contact];
  const sortedArray = copyContact
    .sort((a, b) => (a.Name || "").localeCompare(b.Name || ""))
    .filter((c) => (c.Name || "").toLowerCase().includes(search.toLowerCase()));

  /* avatar color from name */
  const avatarColor = (name = "") => {
    const palette = ["#f0a500","#4f7ef8","#9b59f5","#3ecf8e","#e05252","#e8873a","#38bdf8"];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return palette[Math.abs(hash) % palette.length];
  };
  const initials = (name = "") =>
    name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "?";

  return (
    <div className="shell">
      {/* ── SIDEBAR ── */}
      <aside className="sidebar">
        {/* Header */}
        <div className="sb-header">
          <div className="sb-brand">
            <div className="sb-icon">
              <svg width="17" height="17" viewBox="0 0 28 28" fill="none">
                <path d="M8 11h12M8 15h8M8 19h10" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="sb-brand-name">Verba</span>
          </div>
          <button
            className="icon-btn"
            title="Logout"
            onClick={() => { localStorage.removeItem("authToken"); window.location.href = "/login"; }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        {/* Search */}
        <div className="sb-search">
          <svg className="sb-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/>
            <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <input
            className="sb-search-input"
            type="text"
            placeholder="Search contacts…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <p className="sb-section-label">Contacts · {sortedArray.length}</p>

        {/* Contact list */}
        <ul className="sb-list">
          {sortedArray.length === 0 && (
            <li className="sb-empty">No contacts found</li>
          )}
          {sortedArray.map((c, index) => {
            const active = selectedContact && selectedContact._id === c._id;
            return (
              <li
                key={index}
                className={`sb-item ${active ? "active" : ""}`}
                onClick={() => handleClick(c)}
              >
                <div
                  className="sb-avatar"
                  style={{ background: avatarColor(c.Name) }}
                >
                  {initials(c.Name)}
                </div>
                <div className="sb-item-info">
                  <span className="sb-item-name">{c.Name}</span>
                  {c.lastMessage && (
                    <span className="sb-item-preview">{c.lastMessage}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* ── CHAT AREA ── */}
      <main className="chat-area">
        {selectedContact ? (
          <ChatWindow
            selectedContact={selectedContact}
            setSelectedContact={setSelectedContact}
          />
        ) : (
          <div className="no-chat">
            <div className="no-chat-icon">
              <svg width="44" height="44" viewBox="0 0 56 56" fill="none">
                <path d="M28 6C15.85 6 6 15.85 6 28c0 3.9 1.01 7.57 2.79 10.73L6 50l11.54-2.72A21.87 21.87 0 0028 50c12.15 0 22-9.85 22-22S40.15 6 28 6z"
                  stroke="var(--accent)" strokeWidth="2" fill="var(--accent-dim)"/>
                <path d="M20 26h16M20 32h10" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h2 className="no-chat-title">Pick a conversation</h2>
            <p className="no-chat-sub">Select a contact from the sidebar to start chatting</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Contact;

import React, { useEffect, useRef, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
import "./chatWindow.css";

function ChatWindow({ selectedContact, setSelectedContact }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  const navigate = useNavigate();
  const authToken = localStorage.getItem("authToken");
  const currentUserIdRef = useRef(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const textareaRef = useRef(null);

  /* ── exact logic from original ── */
  const handleGoBack = () => {
    setSelectedContact(null);
  };

  useEffect(() => {
    if (authToken) {
      try {
        const decoded = jwtDecode(authToken);
        currentUserIdRef.current = decoded._id;
      } catch (err) {
        console.error("Failed to decode token:", err);
      }
    }
    if (!authToken) {
      navigate("/login");
      return;
    }

    const ws = new WebSocket("ws://localhost:5000");

    ws.onopen = () => {
      console.log("connection established");
      console.log("Sending token to server:", authToken);
      ws.send(JSON.stringify({ type: "auth", token: authToken }));
      setConnected(true);
    };

    ws.onclose = () => setConnected(false);

    ws.onmessage = (event) => {
      if (!event.data) return;
      let receivedMessage;
      try {
        receivedMessage = JSON.parse(event.data);
      } catch (err) {
        console.warn("Invalid JSON received:", event.data);
        return;
      }
      if (!receivedMessage) return;
      console.log("message from the server", receivedMessage);

      if (
        receivedMessage.type === "ack" &&
        receivedMessage.originalMessage?.type === "auth"
      ) {
        if (selectedContact) {
          const newMessage = {
            type: "message",
            senderId: currentUserIdRef.current,
            receiverId: selectedContact._id,
            text: "Hello!",
            timeStamp: new Date().toISOString(),
          };
          ws.send(JSON.stringify(newMessage));
        }
        return;
      }

      if (receivedMessage.type === "message") {
        setMessages((prev) => [
          ...prev,
          { sender: receivedMessage.senderId, text: receivedMessage.text, time: receivedMessage.timeStamp },
        ]);
      }
      if (receivedMessage.type === "broadcast") {
        setMessages((prev) => [
          ...prev,
          { sender: receivedMessage.senderId, text: receivedMessage.text, time: receivedMessage.timeStamp },
        ]);
      }
    };

    setSocket(ws);
    return () => { ws.close(); };
  }, []);

  /* auto-scroll */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* focus input when contact changes */
  useEffect(() => {
    textareaRef.current?.focus();
  }, [selectedContact]);

  const handleSend = () => {
    if (!input.trim() || !socket) return;

    const myId = currentUserIdRef.current;

    if (!selectedContact) {
      socket.send(
        JSON.stringify({
          type: "broadcast",
          text: input,
          senderId: myId,
          timeStamp: new Date().toISOString(),
        })
      );
    } else {
      socket.send(
        JSON.stringify({
          type: "message",
          senderId: myId,
          receiverId: selectedContact._id,
          text: input,
          timeStamp: new Date().toISOString(),
        })
      );
    }

    /* optimistic local echo */
    setMessages((prev) => [
      ...prev,
      { sender: myId, text: input, time: new Date().toISOString(), isOwn: true },
    ]);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (iso) => {
    if (!iso) return "";
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const isOwn = (msg) =>
    msg.isOwn || msg.sender === currentUserIdRef.current;

  /* avatar helpers */
  const avatarColor = (name = "") => {
    const p = ["#f0a500","#4f7ef8","#9b59f5","#3ecf8e","#e05252","#e8873a","#38bdf8"];
    let h = 0;
    for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
    return p[Math.abs(h) % p.length];
  };
  const initials = (name = "") =>
    name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "?";

  return (
    <div className="cw-root">
      {/* ── HEADER ── */}
      <div className="cw-header">
        <div className="cw-header-left">
          {selectedContact && (
            <button className="cw-back icon-btn" onClick={handleGoBack} title="Back">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M19 12H5M12 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          )}
          {selectedContact ? (
            <>
              <div
                className="cw-avatar"
                style={{ background: avatarColor(selectedContact.Name) }}
              >
                {initials(selectedContact.Name)}
              </div>
              <div className="cw-contact-meta">
                <span className="cw-contact-name">{selectedContact.Name}</span>
                <span className={`cw-status ${connected ? "online" : "offline"}`}>
                  {connected ? "Connected" : "Connecting…"}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="cw-avatar broadcast-av">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="cw-contact-meta">
                <span className="cw-contact-name">Broadcast</span>
                <span className={`cw-status ${connected ? "online" : "offline"}`}>
                  {connected ? "Connected" : "Connecting…"}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="cw-header-actions">
          <button className="icon-btn" title="More">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="5" r="1.5" fill="currentColor"/>
              <circle cx="12" cy="12" r="1.5" fill="currentColor"/>
              <circle cx="12" cy="19" r="1.5" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </div>

      {/* ── MESSAGES ── */}
      <div className="cw-messages">
        {messages.length === 0 && (
          <div className="cw-empty">
            <div className="cw-empty-icon">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z"
                  stroke="var(--accent)" strokeWidth="1.5" fill="var(--accent-dim)"/>
              </svg>
            </div>
            <p>No messages yet. Say hello 👋</p>
          </div>
        )}

        {messages.map((msg, index) => {
          const mine = isOwn(msg);
          return (
            <div key={index} className={`cw-row ${mine ? "mine" : "theirs"}`}>
              {!mine && (
                <div
                  className="cw-msg-avatar"
                  style={{ background: avatarColor(selectedContact?.Name || "") }}
                >
                  {initials(selectedContact?.Name || "")}
                </div>
              )}
              <div className={`cw-bubble ${mine ? "mine" : "theirs"}`}>
                <span className="cw-text">{msg.text}</span>
                {msg.time && (
                  <span className="cw-time">{formatTime(msg.time)}</span>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* ── INPUT ── */}
      <div className="cw-input-bar">
        <div className="cw-input-wrap">
          <textarea
            ref={textareaRef}
            className="cw-textarea"
            rows={1}
            placeholder={
              selectedContact
                ? `Message ${selectedContact.Name}…`
                : "Broadcast to everyone…"
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <button
          className={`cw-send ${input.trim() ? "active" : ""}`}
          onClick={handleSend}
          disabled={!input.trim()}
          title="Send"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
            <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2z"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

export default ChatWindow;

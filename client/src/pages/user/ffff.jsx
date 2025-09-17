function TradeChat({ tradeId, currentUserId }) {
  const [messages, setMessages] = React.useState([]);
  const [newMsg, setNewMsg] = React.useState("");

  React.useEffect(() => {
    // fetch messages from API filtered by tradeId
    fetch(`/api/trades/${tradeId}/messages`)
      .then(res => res.json())
      .then(data => setMessages(data));
  }, [tradeId]);

  function sendMessage() {
    if (!newMsg.trim()) return;
    // call API to send message
    fetch(`/api/trades/${tradeId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content: newMsg, senderId: currentUserId }),
      headers: { 'Content-Type': 'application/json' }
    }).then(() => {
      setMessages(prev => [...prev, { content: newMsg, senderId: currentUserId, createdAt: new Date() }]);
      setNewMsg("");
    });
  }

  return (
    <div className="chat-window">
      <div className="header">Trade Chat #{tradeId}</div>
      <div className="messages">
        {messages.map(msg => (
          <div key={msg.id} className={msg.senderId === currentUserId ? "message sent" : "message received"}>
            <span>{msg.content}</span>
            <small>{new Date(msg.createdAt).toLocaleTimeString()}</small>
          </div>
        ))}
      </div>
      <div className="input-area">
        <input value={newMsg} onChange={e => setNewMsg(e.target.value)} placeholder="พิมพ์ข้อความ..." />
        <button onClick={sendMessage}>ส่ง</button>
      </div>
    </div>
  );
}

async function testChat() {
  try {
    // 0. Register
    await fetch("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test", email: "test@example.com", password: "password123" })
    });

    // 1. Login
    const loginRes = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com", password: "password123" })
    });
    const loginData = await loginRes.json();
    const token = loginData.token;
    console.log("Token:", token ? "Got token" : "No token");

    // 2. Create Chat
    const createRes = await fetch("http://localhost:3000/api/chats", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    });
    const chatData = await createRes.json();
    const chatId = chatData._id;
    console.log("Chat ID:", chatId);

    // 3. Send Message
    const formData = new FormData();
    formData.append("content", "Hello, how are you?");

    const msgRes = await fetch(`http://localhost:3000/api/chats/${chatId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData
    });
    console.log("Message status:", msgRes.status);
    console.log("Message body:", await msgRes.text());
  } catch (err) {
    console.error("Error:", err);
  }
}

testChat();

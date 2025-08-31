const http = require("http");
const { Server } = require("socket.io");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Message = require("./models/Messages");

const app = express();
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/users", require("./routes/userRoutes"));

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:3000", methods: ["GET", "POST"] },
});

// Keep track of online users
const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("⚡ New client connected:", socket.id);

  socket.on("join", (userId) => {
    if (!userId) return;
    onlineUsers.set(userId, socket.id);
    socket.join(userId);
    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
  });

  // ✅ FIXED: only broadcast, no DB save
  socket.on("sendMessage", async ({ sender, receiver, text }) => {
    try {
      if (!sender || !receiver || !text) return;

      // Save message to MongoDB
      const newMessage = await Message.create({ sender, receiver, text });
      await newMessage.populate("sender", "name email");
      await newMessage.populate("receiver", "name email");

      // ✅ Emit to both sender & receiver rooms (works across multiple tabs too)
      io.to(sender).to(receiver).emit("newMessage", newMessage);

    } catch (err) {
      console.error("Error saving message:", err);
    }
  });


  socket.on("disconnect", () => {
    for (const [userId, sId] of onlineUsers.entries()) {
      if (sId === socket.id) onlineUsers.delete(userId);
    }
    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    console.log("❌ Client disconnected:", socket.id);
  });
});


const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Message = require("../models/Messages.js");

// GET messages between logged-in user and selected user
router.get("/messages/:receiverId", auth, async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId } = req.params;

    const messages = await Message.find({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId },
      ],
    })
      .sort({ createdAt: 1 })
      .populate("sender", "name email")    // populate sender info
      .populate("receiver", "name email"); // populate receiver info

    res.json(messages);
  } catch (err) {
    console.error("Get messages error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST a new message
router.post("/send", auth, async (req, res) => {
  try {
    const sender = req.user.id;
    const { receiver, text } = req.body;

    if (!receiver || !text) {
      return res.status(400).json({ message: "Receiver and text are required" });
    }

    // Ensure receiver is string (ObjectId)
    const newMessage = await Message.create({
      sender,
      receiver: typeof receiver === "string" ? receiver : receiver._id,
      text,
    });

    // Populate sender and receiver for frontend
    await newMessage.populate("sender", "name email");
    await newMessage.populate("receiver", "name email");

    res.status(201).json(newMessage);
  } catch (err) {
    console.error("Send message error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

//Delete all the messages;

// Delete all messages between logged-in user and selected contact
router.delete("/delete/:receiverId", auth, async (req, res) => {
  try {
    const senderId = req.user.id; // logged-in user
    const { receiverId } = req.params;

    await Message.deleteMany({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId }
      ],
    });

    res.status(200).json({ message: "deleted" });
  } catch (err) {
    console.error("Error deleting messages:", err);
    res.status(500).json({ message: "Server error" });
  }
});



module.exports = router;

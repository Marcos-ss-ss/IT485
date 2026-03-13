const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const mysql = require("mysql2");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Serve static files
app.use(express.static(__dirname));


// ✅ CONNECT TO MYSQL FIRST
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Marcosmaia2004!",
    database: "umb_exchange"
});

db.connect(err => {
    if (err) {
        console.error("Database connection failed:", err);
    } else {
        console.log("Connected to MySQL");
    }
});


// ✅ THEN define routes that use db
app.get("/getMessages", (req, res) => {
    const { sender_id, receiver_id } = req.query;

    db.query(
        `SELECT * FROM messages 
         WHERE (sender_id = ? AND receiver_id = ?)
         OR (sender_id = ? AND receiver_id = ?)
         ORDER BY timestamp ASC`,
        [sender_id, receiver_id, receiver_id, sender_id],
        (err, results) => {
            if (err) {
                console.error(err);
                res.status(500).send("Database error");
            } else {
                res.json(results);
            }
        }
    );
});


// ✅ SOCKET SECTION
io.on("connection", (socket) => {

    socket.on("joinRoom", (room) => {
        socket.join(room);
    });

    socket.on("sendMessage", (data) => {

        const room = data.room;

        db.query(
            "INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)",
            [data.sender_id, data.receiver_id, data.message]
        );

        io.to(room).emit("receiveMessage", data);
    });

});

// Start server
server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
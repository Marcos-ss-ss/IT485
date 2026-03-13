const socket = io();

const sender_id = 1;  // student1
const receiver_id = 2;  // student2

const room = sender_id < receiver_id
    ? `room_${sender_id}_${receiver_id}`
    : `room_${receiver_id}_${sender_id}`;

socket.emit("joinRoom", room);

// Load previous messages
fetch(`/getMessages?sender_id=${sender_id}&receiver_id=${receiver_id}`)
    .then(res => res.json())
    .then(messages => {
        const box = document.getElementById("messages-box");

        messages.forEach(msg => {
            const p = document.createElement("p");
            const senderName = msg.username || (msg.sender_id == sender_id ? "You" : "Other");
            const isMe = msg.sender_id == sender_id;

            // Add class for bubble styling
            p.classList.add(isMe ? "me" : "other");

            // Include sender name
            p.innerHTML = `<strong>${senderName}:</strong> ${msg.message}`;
            box.appendChild(p);
        });

        // Scroll to the latest message
        box.scrollTop = box.scrollHeight;
    });

// Send message
function sendMessage() {
    const input = document.getElementById("message-input");
    const message = input.value.trim();
    if (!message) return;

    socket.emit("sendMessage", {
        sender_id: sender_id,
        sender_name: "You", // optional for display on sender side
        receiver_id: receiver_id,
        message: message,
        room: room
    });

    input.value = "";
}

// Receive new message
socket.on("receiveMessage", (data) => {
    const box = document.getElementById("messages-box");
    const p = document.createElement("p");
    const senderName = data.sender_name || (data.sender_id == sender_id ? "You" : "Other");
    const isMe = data.sender_id == sender_id;
    p.classList.add(isMe ? "me" : "other");

    p.innerHTML = `<strong>${senderName}:</strong> ${data.message}`;
    box.appendChild(p);

    // Auto-scroll
    box.scrollTop = box.scrollHeight;
});
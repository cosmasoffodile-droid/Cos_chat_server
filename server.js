 const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const app = express();
app.use(cors());
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
app.get('/', (req, res) => res.send('COS CHAT Server is Running!'));
let onlineUsers = {};
io.on('connection', (socket) => {
  socket.on('join', ({ username, room }) => {
    socket.join(room || 'general');
    onlineUsers[socket.id] = username;
    io.to(room || 'general').emit('user-joined', username);
    io.emit('online-count', Object.keys(onlineUsers).length);
  });
  socket.on('send-message', (data) => {
    io.to(data.room || 'general').emit('receive-message', { sender: data.sender, text: data.text, time: new Date().toLocaleTimeString(), room: data.room || 'general' });
  });
  socket.on('typing', (data) => {
    socket.to(data.room || 'general').emit('typing', data.username);
  });
  socket.on('send-notification', (data) => {
    io.emit('new-notification', data);
  });
  socket.on('disconnect', () => {
    delete onlineUsers[socket.id];
    io.emit('online-count', Object.keys(onlineUsers).length);
  });
});
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log('Server running on ' + PORT));

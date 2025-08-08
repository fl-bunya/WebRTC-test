import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';

const app = express();
const server = createServer(app);
const io = new Server(server);

// 静的ファイルの提供
app.use(express.static(path.join(__dirname, '../public')));

// 接続されたクライアントを管理
const connectedClients = new Map<string, string>();

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // 新しいユーザーが参加
  socket.on('join', (roomId: string) => {
    socket.join(roomId);
    connectedClients.set(socket.id, roomId);
    console.log(`User ${socket.id} joined room: ${roomId}`);
    
    // 同じルームの他のユーザーに通知
    socket.to(roomId).emit('user-joined', socket.id);
  });

  // WebRTC offer
  socket.on('offer', (data: { target: string; offer: RTCSessionDescriptionInit }) => {
    socket.to(data.target).emit('offer', {
      offer: data.offer,
      from: socket.id
    });
  });

  // WebRTC answer
  socket.on('answer', (data: { target: string; answer: RTCSessionDescriptionInit }) => {
    socket.to(data.target).emit('answer', {
      answer: data.answer,
      from: socket.id
    });
  });

  // ICE candidate
  socket.on('ice-candidate', (data: { target: string; candidate: RTCIceCandidateInit }) => {
    socket.to(data.target).emit('ice-candidate', {
      candidate: data.candidate,
      from: socket.id
    });
  });

  // 切断処理
  socket.on('disconnect', () => {
    const roomId = connectedClients.get(socket.id);
    if (roomId) {
      socket.to(roomId).emit('user-left', socket.id);
      connectedClients.delete(socket.id);
    }
    console.log(`Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});

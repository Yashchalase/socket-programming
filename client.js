const net = require('net');
const { encrypt, decrypt } = require('./crypto');

const HOST   = process.env.HOST   || '127.0.0.1';
const PORT   = Number(process.env.PORT || 5000);
const SECRET = process.env.SECRET || 'changeme123';

//  default "SetA-Two"
const query = (process.argv[2] || 'SetA-Two').trim();

const socket = net.createConnection({ host: HOST, port: PORT }, () => {
  console.log(`Connected to ${HOST}:${PORT}`);
  socket.write(encrypt(query, SECRET));
});

socket.on('data', chunk => {
  try {
    const msg = decrypt(chunk.toString(), SECRET);
    console.log('Server:', msg);
  } catch (e) {
    console.error('Failed to decrypt message:', e.message);
  }
});

socket.on('end', () => console.log('Connection closed by server'));
socket.on('error', err => console.error('Client error:', err.message));

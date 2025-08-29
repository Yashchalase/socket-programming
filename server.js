const net = require('net');
const { encrypt, decrypt } = require('./crypto');

const HOST   = process.env.HOST   || '127.0.0.1';
const PORT   = Number(process.env.PORT || 5000);
const SECRET = process.env.SECRET || 'changeme123'; // set same on client

// Server data as per assignment
const SETS = {
  SetA: { One: 1, Two: 2 },
  SetB: { Three: 3, Four: 4 },
  SetC: { Five: 5, Six: 6 },
  SetD: { Seven: 7, Eight: 8 },
  SetE: { Nine: 9, Ten: 10 },
};

function nowStamp() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ` +
         `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const server = net.createServer(socket => {
  console.log('Client connected:', socket.remoteAddress);

  socket.on('data', data => {
    try {
      const query = decrypt(data.toString(), SECRET).trim(); 
      console.log('Received (decrypted):', query);

      const [setKey, subKey] = query.split(/[-:\s]+/); // accept "SetA-Two" or "SetA Two"
      const subset = SETS[setKey];

      if (!subset || !(subKey in subset)) {
        socket.write(encrypt('EMPTY', SECRET));
        // Optionally close after sending EMPTY
        setTimeout(() => socket.end(), 10);
        return;
      }

      const n = subset[subKey];
      let sent = 0;
      const timer = setInterval(() => {
        sent++;
        socket.write(encrypt(nowStamp(), SECRET));
        if (sent >= n) {
          clearInterval(timer);
          // close connection after last message
          setTimeout(() => socket.end(), 20);
        }
      }, 1000);
    } catch (e) {
      console.error('Server decrypt/logic error:', e.message);
      socket.write(encrypt('ERROR', SECRET));
      setTimeout(() => socket.end(), 10);
    }
  });

  socket.on('error', err => console.error('Socket error:', err.message));
  socket.on('close', () => console.log('Client disconnected'));
});

server.listen(PORT, HOST, () => {
  console.log(`Server listening on ${HOST}:${PORT}`);
});

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');
const pino = require('pino');
const path = require('path');

const AUTH_FOLDER = path.join(__dirname, '..', 'auth_info');
const logger = pino({ level: process.env.LOG_LEVEL || 'silent' });

async function startConnector() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_FOLDER);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger,
    printQRInTerminal: false,
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log('\nEscaneá este código QR con WhatsApp (Dispositivos vinculados):\n');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
      console.log('Conexión cerrada.', statusCode, 'Reconectando:', shouldReconnect);
      if (shouldReconnect) {
        startConnector();
      } else {
        console.log('Sesión cerrada. Borrá la carpeta auth_info y volvé a escanear el QR.');
      }
    } else if (connection === 'open') {
      console.log('Conectado a WhatsApp correctamente.');
    }
  });

  sock.ev.on('messages.upsert', ({ messages, type }) => {
    if (type !== 'notify') return;

    for (const msg of messages) {
      if (msg.key.fromMe) continue;

      const from = msg.key.remoteJid;
      const text =
        msg.message?.conversation ||
        msg.message?.extendedTextMessage?.text ||
        '';

      console.log(`Mensaje recibido de ${from}: ${text}`);
    }
  });

  return sock;
}

async function sendMessage(sock, jid, text) {
  await sock.sendMessage(jid, { text });
}

if (require.main === module) {
  startConnector().catch((err) => {
    console.error('Error iniciando el conector:', err);
    process.exit(1);
  });
}

module.exports = { startConnector, sendMessage };

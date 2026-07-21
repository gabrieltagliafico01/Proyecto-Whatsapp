const {
  default: makeWASocket,
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
} = require('@whiskeysockets/baileys')
const { Boom } = require('@hapi/boom')
const pino = require('pino')
const qrcode = require('qrcode-terminal')
const path = require('path')

const AUTH_DIR = path.join(__dirname, '..', 'auth_info')
const logger = pino({ level: process.env.LOG_LEVEL || 'silent' })

async function startConnector({ onMessage } = {}) {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR)
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: state,
    logger,
    printQRInTerminal: false,
  })

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update

    if (qr) {
      console.log('\nEscaneá este código QR con WhatsApp (Dispositivos vinculados):\n')
      qrcode.generate(qr, { small: true })
    }

    if (connection === 'close') {
      const statusCode = new Boom(lastDisconnect?.error)?.output?.statusCode
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut
      console.log('Conexión cerrada.', shouldReconnect ? 'Reconectando...' : 'Sesión cerrada, borrá auth_info/ y volvé a escanear el QR.')
      if (shouldReconnect) startConnector({ onMessage })
    } else if (connection === 'open') {
      console.log('Conectado a WhatsApp correctamente.')
    }
  })

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return
    for (const msg of messages) {
      if (msg.key.fromMe) continue
      const from = msg.key.remoteJid
      const text =
        msg.message?.conversation ||
        msg.message?.extendedTextMessage?.text ||
        msg.message?.imageMessage?.caption ||
        ''
      console.log(`Mensaje de ${from}: ${text}`)
      if (onMessage) await onMessage(sock, msg, { from, text })
    }
  })

  return sock
}

async function sendMessage(sock, jid, text) {
  return sock.sendMessage(jid, { text })
}

module.exports = { startConnector, sendMessage }

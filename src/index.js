require('dotenv').config({ quiet: true })
const { startConnector, sendMessage } = require('./connector')

async function main() {
  await startConnector({
    onMessage: async (sock, msg, { from, text }) => {
      // Ejemplo: eco simple. Reemplazá esta lógica por la tuya.
      if (text?.trim().toLowerCase() === 'ping') {
        await sendMessage(sock, from, 'pong')
      }
    },
  })
}

main().catch((err) => {
  console.error('Error iniciando el conector:', err)
  process.exit(1)
})

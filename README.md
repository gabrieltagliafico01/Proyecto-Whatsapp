# Proyecto WhatsApp

Conector de WhatsApp basado en [Baileys](https://github.com/WhiskeySockets/Baileys), la librería de código abierto más confiable y activamente mantenida para hablar con el protocolo de WhatsApp Web (no requiere Chromium/Puppeteer, a diferencia de whatsapp-web.js).

## Por qué Baileys

- Habla directamente el protocolo WebSocket de WhatsApp Web (sin navegador embebido).
- Mucho más liviano en memoria y arranque que las alternativas basadas en Puppeteer.
- Es la implementación con mantenimiento más constante frente a los cambios de protocolo de WhatsApp.

## Instalación

```bash
npm install
```

## Vincular tu cuenta de WhatsApp

```bash
npm start
```

Al iniciar se va a imprimir un código QR en la terminal. Abrí WhatsApp en tu teléfono → **Dispositivos vinculados** → **Vincular un dispositivo** → escaneá el QR.

Una vez vinculado, la sesión se guarda en la carpeta `auth_info/` (no se sube al repositorio, contiene credenciales sensibles) y no vas a necesitar volver a escanear el QR salvo que cierres sesión o borres esa carpeta.

## Uso

`src/index.js` expone:

- `startConnector()`: inicia la conexión y deja loggeados los mensajes entrantes por consola.
- `sendMessage(sock, jid, texto)`: envía un mensaje de texto. El `jid` tiene el formato `"5491122334455@s.whatsapp.net"` para contactos o `"...@g.us"` para grupos.

Ejemplo:

```js
const { startConnector, sendMessage } = require('./src/index');

startConnector().then((sock) => {
  sock.ev.on('connection.update', async ({ connection }) => {
    if (connection === 'open') {
      await sendMessage(sock, '5491122334455@s.whatsapp.net', 'Hola desde el conector!');
    }
  });
});
```

## ⚠️ Importante

Baileys automatiza tu sesión de WhatsApp Web, algo que **no es un método oficial** soportado por Meta/WhatsApp. Es ampliamente usado para bots y automatizaciones, pero:

- Usalo con un número que no te importe que quede eventualmente restringido si WhatsApp detecta actividad automatizada.
- No hagas envíos masivos ni de spam: es la forma más común de que un número termine bloqueado.
- Si necesitás una solución 100% oficial y soportada por Meta (con SLA, sin riesgo de ban), la alternativa es la [WhatsApp Business Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api), que requiere una cuenta de WhatsApp Business verificada.

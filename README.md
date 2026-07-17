# Proyecto WhatsApp

Conector de WhatsApp basado en [Baileys](https://github.com/WhiskeySockets/Baileys) (`@whiskeysockets/baileys`), la librería no oficial más confiable y activamente mantenida para WhatsApp Web en Node.js. Se conecta directo al protocolo de WhatsApp Web por WebSocket, sin necesitar un navegador (Chromium/Puppeteer), lo que la hace liviana y estable para correr en un servidor o contenedor.

## Por qué Baileys

- No requiere navegador headless (a diferencia de `whatsapp-web.js`), por lo que usa muchos menos recursos.
- Activamente mantenida por la comunidad (WhiskeySockets).
- Soporta envío/recepción de texto, multimedia, grupos, estados de lectura, etc.

## Instalación

Ya está instalado en este repo (`npm install` si clonás de nuevo).

## Uso

```bash
npm start
```

La primera vez va a imprimir un código QR en la terminal. Escaneálo desde WhatsApp en tu teléfono:
**Configuración → Dispositivos vinculados → Vincular un dispositivo**.

Una vez vinculado, la sesión se guarda en la carpeta `auth_info/` (excluida de git por seguridad, ya que equivale a tener acceso completo a la cuenta) y no vas a necesitar volver a escanear el QR salvo que cierres la sesión desde el teléfono o borres esa carpeta.

## Estructura

- `src/connector.js`: lógica de conexión, autenticación y helper `sendMessage`.
- `src/index.js`: punto de entrada. Incluye un ejemplo simple (responde "pong" a "ping").

## Enviar un mensaje desde código

```js
const { startConnector, sendMessage } = require('./src/connector')

const sock = await startConnector()
await sendMessage(sock, '5491122334455@s.whatsapp.net', 'Hola!')
```

## Recibir mensajes

El callback `onMessage` en `startConnector` se dispara con cada mensaje entrante (ver `src/index.js` para un ejemplo).

## Nota sobre entornos con red restringida

Si corrés esto en un entorno con salida a internet restringida (por ejemplo un sandbox o CI), la conexión a `web.whatsapp.com` puede fallar (bloqueo del proxy/firewall). Corré el proyecto en tu máquina local, un VPS o cualquier entorno con salida a internet sin restricciones para poder escanear el QR y usarlo.

## Seguridad

- **Nunca subas la carpeta `auth_info/` a git.** Contiene las credenciales de sesión: quien las tenga puede enviar y leer mensajes como si fuera vos.
- Esta librería no es oficial (no usa la API de negocios de Meta), así que su uso puede violar los Términos de Servicio de WhatsApp si se usa para spam o automatización masiva. Usala para automatización personal razonable.

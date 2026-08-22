# Security Audit Report — Brutus.Finance

**Date:** 2026-08-22  
**Scope:** Frontend (React/Vite), Smart Contract Interactions, API Services, Secrets Management  
**Auditor:** Kilo Security Scan  

---

## Executive Summary

Se realizó un escaneo de seguridad estático sobre el codebase de Brutus.Finance. Se identificaron **3 vulnerabilidades críticas**, **5 de alta severidad**, **4 medias** y **7 informativas/bajas**. El riesgo más grave radica en la exposición de secretos criptográficos en el cliente y violaciones del patrón de firma canonical de TronLink, que pueden derivar en pérdida de fondos o suplantación de identidad en transacciones.

---

## Findings by Severity

### CRITICAL

#### 1. Secret Key Exposed in Client-Side Code
**File(s):** `src/services/encriptService.js`, `src/config/env.js`  
**CWE:** CWE-312 (Cleartext Storage of Sensitive Information)  
**CVSS:** 9.1 (Critical)

**Description:**  
La clave AES utilizada para encriptar las peticiones de renta (`config.SECRET_RENT`) se embebe en el bundle de JavaScript compilado por Vite. Cualquier usuario puede inspeccionar el código fuente del navegador, extraer la clave y descifrar cualquier payload de renta capturado por intermediarios o logs.

**Evidence:**
```javascript
// src/services/encriptService.js
export const encryptData = (data = {}) => {
    return CryptoJS.AES.encrypt(JSON.stringify(data), config.SECRET_RENT).toString();
}
```

**Impact:**  
- Descifrado de órdenes de renta de energía/bandwidth.
- Falsificación de órdenes hacia el backend.
- Posible manipulación de parámetros (`wallet`, `resource`, `amount`, `precio`, etc.).

**Recommendation:**  
- Mover la encriptación al backend. El frontend debe enviar datos en texto plano sobre HTTPS/TLS; el servidor es el único que debe poseer la clave AES.
- Si la encriptación cliente-servidor es imprescindible, implementar un protocolo de clave pública (ECDH / RSA-OAEP) donde la privada nunca salga del servidor.
- Rotar inmediatamente el `VITE_SECRET` actual.

---

#### 2. Violation of Canonical TronLink Signing Pattern (EBOT)
**File(s):** `src/pages/EBOT.jsx:727-728`  
**CWE:** CWE-327 (Use of a Broken or Risky Cryptographic Algorithm) / CWE-295 (Improper Certificate Validation)  
**CVSS:** 8.8 (High → Critical en contexto DeFi)

**Description:**  
En la función `compra()` de `EBOT.jsx` se firma la transacción usando `window.tronWeb.trx.sign()` en lugar del patrón canonical `window.tronLink.tronWeb.trx.sign()`. Esto puede:
1. Bypass de la UI de confirmación de TronLink.
2. Firmar con un nodo RPC arbitrario en lugar de la wallet del usuario.
3. Reporte incorrecto del estado y `txid`.

**Evidence:**
```javascript
// src/pages/EBOT.jsx:727-728
const signedTransaction = await window.tronWeb.trx
  .sign(unSignedTransaction)
  .catch((e) => { ... });
```

**Impact:**  
- Transacciones enviadas sin consentimiento explícito del usuario.
- Posible suplantación de identidad si `window.tronWeb` apunta a un nodo malicioso.
- Pérdida de fondos por transacciones no confirmadas correctamente.

**Recommendation:**  
Reemplazar por el patrón canonical documentado en `AGENTS.md`:

```javascript
const trigger = await tronWeb.transactionBuilder.triggerSmartContract(
  tronWeb.address.toHex(CONTRACT_ADDRESS),
  "functionName(type1)",
  { feeLimit: 150_000_000 },
  [{ type: "uint256", value: amountString }],
  tronWeb.address.toHex(accountAddress),
);
let transaction = await tronWeb.transactionBuilder.extendExpiration(trigger.transaction, 180);
transaction = await window.tronLink.tronWeb.trx.sign(transaction).catch((e) => { throw e; });
const receipt = await tronWeb.trx.sendRawTransaction(transaction);
```

---

#### 3. API Token Exposed in Client-Side Headers (Provider Panel)
**File(s):** `src/pages/API.jsx:105-113`, `src/config/env.js`  
**CWE:** CWE-200 (Exposure of Sensitive Information to an Unauthorized Actor)  
**CVSS:** 7.5 (High)

**Description:**  
El `VITE_TOKEN` se envía en headers HTTP hacia el backend de proveedores (`config.apiProviders`). Como es una variable de entorno de Vite, queda embebida en el bundle y es visible para cualquier usuario que inspeccione el tráfico de red o el código fuente.

**Evidence:**
```javascript
// src/pages/API.jsx:106-113
let body = { wallet: this.props.accountAddress, active: activate }
fetch(config.apiProviders + "/set/active", {
  method: "POST",
  headers: {
    'token-api': import.meta.env.VITE_TOKEN,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(body)
})
```

**Impact:**  
- Cualquier usuario puede extraer el token y hacer peticiones impersonando a otros usuarios o al sistema.
- El backend no tiene forma de diferenciar entre una llamada legítima del frontend y una llamada maliciosa.

**Recommendation:**  
- Eliminar `token-api` del lado cliente.
- Implementar autenticación basada en sesión (cookies HttpOnly + SameSite) o JWT almacenado en cookie segura.
- El backend debe validar la identidad del usuario mediante la wallet address y un nonce/timestamp firmado.

---

### HIGH

#### 4. XSS via innerHTML with striptags (App.jsx)
**File(s):** `src/App.jsx:232, 236`  
**CWE:** CWE-79 (Cross-site Scripting)  
**CVSS:** 7.1

**Description:**  
Se utiliza `innerHTML` para renderizar contenido HTML en el botón de login. Aunque se usa `striptags()` como sanitizador, esta biblioteca no es un sanitizer completo y puede tener bypasses con etiquetas permitidas como `<img onerror=...>`.

**Evidence:**
```javascript
// src/App.jsx:232
loginElement.innerHTML = `<span class="btn gradient-btn" title="${striptags(accountAddress)}">${striptags(viewWallet)}</span>`;
```

**Impact:**  
- Ejecución de JavaScript arbitrario en el contexto del sitio.
- Robo de wallet, tokens de sesión o manipulación del DOM.

**Recommendation:**  
- No usar `innerHTML` en React. Utilizar `React.createElement` o JSX puro.
- Si es necesario manipular el DOM directamente, usar `textContent` para valores de usuario y crear nodos con `document.createElement`.

```javascript
// Reemplazo seguro
const span = document.createElement('span');
span.className = 'btn gradient-btn';
span.title = accountAddress;
span.textContent = viewWallet;
loginElement.innerHTML = '';
loginElement.appendChild(span);
```

---

#### 5. Insufficient URL Parameter Validation (EBOT)
**File(s):** `src/pages/EBOT.jsx:211-257`  
**CWE:** CWE-20 (Improper Input Validation)  
**CVSS:** 6.5

**Description:**  
La página EBOT parsea parámetros de la URL (`amount`, `resource`, `duration`, `amb`) sin validación robusta. Se usa `unescape(decodeURI(...))` y se asignan directamente al estado sin sanitizar tipos ni rangos.

**Evidence:**
```javascript
// src/pages/EBOT.jsx:219
for (let i = 0, l = GET.length; i < l; i++) {
  tmp = GET[i].split("=");
  get[tmp[0]] = unescape(decodeURI(tmp[1]));
}

if (parseInt(get["amount"]) >= 32000) {
  await this.setState({
    cantidad,
    recurso,       // viene directamente de URL
    duration,      // viene directamente de URL
  });
}
```

**Impact:**  
- Manipulación de precios o recursos mediante parámetros URL.
- Posible injection en lógica de negocio si `recurso` o `duration` no se validan contra un whitelist estricto.

**Recommendation:**  
- Implementar validación estricta con whitelist de valores permitidos.
- Usar `URLSearchParams` en lugar de parseo manual.
- Validar tipos y rangos antes de asignar al estado.

```javascript
const allowedResources = ["energy", "bandwidth"];
const allowedDurations = ["5min", "1h", "1d", "3d", "7d", "14d", "30d"];
if (!allowedResources.includes(recurso)) recurso = "energy";
if (!allowedDurations.includes(duration)) duration = "5min";
```

---

#### 6. Wallet Override Without Re-validation (EBOT)
**File(s):** `src/pages/EBOT.jsx:665-669`  
**CWE:** CWE-20 (Improper Input Validation)  
**CVSS:** 6.2

**Description:**  
Si `wallet_orden` está vacío o no es una dirección válida, se sobrescribe automáticamente con `accountAddress`. Sin embargo, en `preCompra()` hay un chequeo duplicado, y luego en `compra()` se usa `wallet_orden` directamente del estado sin volver a validar.

**Evidence:**
```javascript
// src/pages/EBOT.jsx:665-669
if (wallet_orden === "" || !tronWeb.isAddress(wallet_orden)) {
  this.setState({
    wallet_orden: accountAddress,
  });
}
```

**Impact:**  
- Envío de recursos a la dirección incorrecta si el estado se corrompe.
- Pérdida de fondos por race condition entre `setState` y `compra()`.

**Recommendation:**  
- Validar `wallet_orden` inmediatamente antes de construir la transacción en `compra()`.
- No confiar en el estado local para valores críticos de envío.

---

#### 7. Missing `Secure` Flag on Cookies
**File(s):** `src/App.jsx:38`, `src/pages/API.jsx:13`  
**CWE:** CWE-614 (Sensitive Cookie in HTTPS Session Without 'Secure' Attribute)  
**CVSS:** 5.3

**Description:**  
Las cookies de tema y sesión se crean sin el flag `Secure`, lo que permite su transmisión sobre HTTP.

**Evidence:**
```javascript
// src/App.jsx:38
const cookies = new Cookies(null, { path: "/", maxAge: 60 * 60 * 24 * 30 });
```

**Impact:**  
- Robo de cookies por sniffing en redes no seguras.
- Session hijacking.

**Recommendation:**  
```javascript
const cookies = new Cookies(null, { 
  path: "/", 
  maxAge: 60 * 60 * 24 * 30,
  secure: process.env.NODE_ENV === "production", // o window.location.protocol === "https:"
  sameSite: "strict"
});
```

---

#### 8. Deprecated `unescape()` Usage
**File(s):** `src/pages/EBOT.jsx:219`  
**CWE:** CWE-94 (Improper Control of Generation of Code)  
**CVSS:** 5.0

**Description:**  
`unescape()` y `decodeURI()` están deprecados y pueden causar comportamientos inesperados con codificaciones no estándar.

**Evidence:**
```javascript
get[tmp[0]] = unescape(decodeURI(tmp[1]));
```

**Impact:**  
- Corrupción de datos.
- Posible bypass de validaciones posteriormente.

**Recommendation:**  
Usar `URLSearchParams` y `decodeURIComponent`:

```javascript
const params = new URLSearchParams(document.location.search);
const amount = params.get("amount");
const resource = params.get("resource");
const duration = params.get("duration");
```

---

### MEDIUM

#### 9. No Content Security Policy (CSP)
**File(s):** `vite.config.js`, `index.html`  
**CWE:** CWE-693 (Protection Mechanism Failure)  
**CVSS:** 5.4

**Description:**  
No se encontró ninguna cabecera CSP ni configuración de nonce en el build. Esto mitiga defensa en profundidad contra XSS y data-injection.

**Recommendation:**  
- Configurar CSP en `vite.config.js` vía plugin o en el servidor de producción.
- Usar `nonce-<random>` para scripts inline.
- Restringir `script-src` a `'self'` y dominios de confianza.

---

#### 10. Error Messages Leak Internal Details
**File(s):** `src/pages/BRST-Proxy.jsx`, `src/pages/EBOT.jsx`, `src/services/resorceRentService.js`  
**CWE:** CWE-209 (Generation of Error Message Containing Sensitive Information)  
**CVSS:** 4.3

**Description:**  
Los mensajes de error muestran detalles internos como `txid`, stack traces, respuestas crudas del servidor y mensajes de nodo.

**Evidence:**
```javascript
// src/services/resorceRentService.js:97
msg: error.message || "Error desconocido al rentar",
```

**Impact:**  
- Fuga de paths internos, configuraciones y estado del smart contract.
- Ayuda a atacantes a mapear la arquitectura.

**Recommendation:**  
- Mostrar códigos de error genéricos al usuario.
- Loggear detalles técnicos solo en consola/backend.

---

#### 11. Console Logs in Production
**File(s):** Múltiples archivos (`EBOT.jsx`, `BRST-Proxy.jsx`, `API.jsx`, `App.jsx`)  
**CWE:** CWE-532 (Insertion of Sensitive Information into Log File)  
**CVSS:** 3.7

**Description:**  
Existen decenas de `console.log` y `console.error` que podrían filtrar información sensible en producción (direcciones de wallet, respuestas API, errores de contrato).

**Impact:**  
- Exposición de información sensible en DevTools de usuario final.
- Dificulta el debugging seguro en producción.

**Recommendation:**  
- Implementar un logger con niveles (`debug`, `info`, `warn`, `error`) y desactivar `debug` en producción.
- O usar una herramienta como `loglevel`.

---

#### 12. No Rate Limiting / Retry Logic on API Calls
**File(s):** `src/pages/API.jsx`, `src/services/resorceRentService.js`  
**CWE:** CWE-307 (Improper Restriction of Excessive Authentication Attempts)  
**CVSS:** 3.7

**Description:**  
Las llamadas al backend (`fetch`) no implementan retry con backoff exponencial ni manejo de rate limiting (HTTP 429).

**Impact:**  
- Posible DoS contra los propios APIs del backend.
- Mala experiencia de usuario bajo condiciones de red inestables.

**Recommendation:**  
- Implementar un wrapper de `fetch` con retry y backoff exponencial.
- Manejar códigos HTTP 429, 503 y exponer mensajes amigables.

---

### LOW / INFORMATIONAL

#### 13. Unpinned Dependencies with Caret Ranges
**File(s):** `package.json`  
**CWE:** CWE-829 (Inclusion of Functionality from Untrusted Control Sphere)  
**CVSS:** 3.1

**Description:**  
Varias dependencias usan rangos con `^` (e.g., `"react": "^19.2.0"`), lo que permite actualizaciones automáticas que podrían introducir vulnerabilidades o breaking changes.

**Recommendation:**  
- Bloquear versiones mayores menores conocidas como seguras (o usar `lockfile` estricto).
- Auditar periódicamente con `npm audit` y `snyk`.

---

#### 14. Missing `HttpOnly` and `SameSite` on Sensitive Cookies
**File(s):** `src/App.jsx`, `src/pages/API.jsx`  
**CWE:** CWE-1004 (Sensitive Cookie without 'HttpOnly' Flag)  
**CVSS:** 3.0

**Description:**  
Aunque el proyecto usa cookies principalmente para preferencias UI (tema), si en algún momento se almacenan tokens de sesión, estos no tienen `HttpOnly`, lo que permite acceso desde JavaScript.

**Recommendation:**  
- Nunca almacenar tokens JWT o sesión en cookies accesibles por JS.
- Usar `HttpOnly`, `Secure`, `SameSite=Strict`.

---

#### 15. `parseInt()` Without Radix Parameter
**File(s):** `src/pages/EBOT.jsx`, `src/pages/BRST-Proxy.jsx`  
**CWE:** CWE-710 (Improper Adherence to Coding Standards)  
**CVSS:** 2.5

**Description:**  
Se usa `parseInt()` sin segundo parámetro (radix), lo que puede causar interpretación octal en navegadores legacy.

**Impact:**  
- Comportamiento impredecible en edge cases.
- Baja relevancia en navegadores modernos, pero es una mala práctica.

**Recommendation:**  
```javascript
parseInt(value, 10);
```

---

#### 16. Frontend Trusts Backend Responses Without Signature Verification
**File(s):** `src/services/resorceRentService.js`, `src/pages/BRST-Proxy.jsx`  
**CWE:** CWE-345 (Insufficient Verification of Data Authenticity)  
**CVSS:** 2.3

**Description:**  
El frontend confía ciegamente en las respuestas JSON del backend (ej: `consulta.result`, `consulta.msg`). No hay verificación de integridad (HMAC / firma digital) en las respuestas API.

**Impact:**  
- Si un atacante compromete el endpoint o realiza MITM, puede inyectar respuestas falsas.

**Recommendation:**  
- Implementar firma HMAC de las respuestas API con un secreto compartido.
- Verificar la firma en el cliente antes de procesar la respuesta.

---

#### 17. No CSRF Token on State-Changing API Calls
**File(s):** `src/pages/API.jsx`  
**CWE:** CWE-352 (Cross-Site Request Forgery)  
**CVSS:** 2.2

**Description:**  
Las peticiones POST al backend de proveedores no incluyen tokens CSRF. Si el usuario tiene una sesión activa, un sitio malicioso podría triggerear acciones sin su conocimiento.

**Impact:**  
- Bajo en este contexto porque las operaciones son "fire-and-forget" y requieren wallet, pero es una defensa en profundidad faltante.

**Recommendation:**  
- Incluir un CSRF token en cada petición POST mutante.
- Verificar `Origin` y `Referer` en el backend.

---

## Remediation Priority

| ID | Severity | Effort | Priority | Status |
|---|---|---|---|---|
| 1 | Critical | High | P0 | Open |
| 2 | Critical | Medium | P0 | Open |
| 3 | High | Medium | P0 | Open |
| 4 | High | Low | P1 | Open |
| 5 | High | Low | P1 | Open |
| 6 | Medium | Low | P1 | Open |
| 7 | Medium | Low | P2 | Open |
| 8 | Medium | Low | P2 | Open |
| 9 | Medium | Medium | P2 | Open |
| 10 | Medium | Low | P3 | Open |
| 11 | Low | Low | P3 | Open |
| 12 | Low | Medium | P3 | Open |
| 13 | Low | Low | P3 | Open |
| 14 | Low | Low | P4 | Open |
| 15 | Low | Low | P4 | Open |
| 16 | Low | Medium | P4 | Open |
| 17 | Low | Low | P4 | Open |

---

## Recommended Action Plan

1. **Inmediato (P0):**
   - Rotar `VITE_SECRET` y mover la encriptación AES al backend.
   - Corregir el patrón de firma en `EBOT.jsx` para usar `window.tronLink.tronWeb.trx.sign()`.
   - Eliminar el header `token-api` del frontend y migrar a sesiones HttpOnly.

2. **Corto plazo (P1-P2):**
   - Reemplazar `innerHTML` por manipulación segura del DOM en `App.jsx`.
   - Implementar validación estricta de parámetros URL en EBOT.
   - Añadir flag `secure: true` y `sameSite: "strict"` a las cookies.
   - Implementar CSP headers.

3. **Mediano plazo (P3-P4):**
   - Limpiar `console.log` en producción.
   - Bloquear versiones de `package.json`.
   - Implementar wrapper de fetch con retry/backoff.
   - Añadir verificación HMAC en respuestas API.

---

*Report generated by Kilo Security Audit — Brutus.Finance*

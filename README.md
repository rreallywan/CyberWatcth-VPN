# CyberWatcth VPN — Browser Extension

A sleek, cyberpunk-themed VPN/proxy browser extension for Chrome and Edge.

---

## 📦 How to Load in Chrome / Edge

1. Open Chrome and go to: `chrome://extensions/`
2. Enable **Developer Mode** (toggle top-right corner)
3. Click **"Load unpacked"**
4. Select the `cyberwatcth-vpn/` folder
5. The CyberWatcth VPN icon will appear in your toolbar!

---

## 🌍 Servers Included

| Region | Location       | Country        |
|--------|----------------|----------------|
| Global | New York       | 🇺🇸 USA         |
| Global | London         | 🇬🇧 UK          |
| Global | Frankfurt      | 🇩🇪 Germany     |
| Global | Amsterdam      | 🇳🇱 Netherlands |
| Global | Toronto        | 🇨🇦 Canada      |
| Africa | Lagos          | 🇳🇬 Nigeria     |
| Africa | Johannesburg   | 🇿🇦 South Africa|
| Africa | Nairobi        | 🇰🇪 Kenya       |
| Africa | Accra          | 🇬🇭 Ghana       |
| Africa | Cairo          | 🇪🇬 Egypt       |

---

## ⚙️ How It Works

- Uses Chrome's `chrome.proxy` API to route browser traffic through a proxy server
- Background service worker manages connection state persistently
- Real-time session timer, download/upload counters (simulated in demo mode)
- Filter servers by region (Global / Africa / All)

---

## 🔧 Connecting to a Real Proxy Server

To use this with a real proxy, edit `background.js` and update the `host` and `port`
fields in the `SERVERS` array with your actual proxy server addresses.

Supported schemes: `http`, `https`, `socks4`, `socks5`

```js
{ host: "your.proxy.server.com", port: 1080 }
```

---

## 🛡 Features

- AES-256 encryption badge (requires real proxy backend to enforce)
- Per-session traffic stats (bytes downloaded / uploaded)
- Server ping display
- Region filtering (Africa / Global)
- Persistent connection state across popup opens
- Cyberpunk UI with scanline overlay and glowing accents

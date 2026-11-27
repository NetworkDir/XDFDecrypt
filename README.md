# TunerPro XDF Decryptor

![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?logo=javascript&logoColor=black)
![Platform](https://img.shields.io/badge/Platform-Browser-blue)
![Dependencies](https://img.shields.io/badge/Dependencies-Zero-brightgreen)

A lightweight, browser-based utility for decrypting supported TunerPro XDF definition files and recovering access to authorized files. All file processing takes place locally in your browser. No backend, uploads, installation, or external runtime dependencies are required.

## Use online

[![Launch Web Decryptor](https://img.shields.io/badge/Launch-Web%20Decryptor-22c55e?style=for-the-badge&logo=github&logoColor=white)](https://networkdir.github.io/XDFDecrypt/)

**[Open the web decryptor](https://networkdir.github.io/XDFDecrypt/)** — No download or installation required. Select your XDF file and process it directly in your browser.

## Features

- Drag-and-drop file selection and local XDF export
- Encrypted XDF signature detection and plain XML support
- RC4 decryption with MD5-derived keys
- Built-in seed and optional known open password support
- Optional common password and single-character ASCII checks
- Optional modification password field removal
- Responsive browser interface
- Reusable JavaScript library with browser and CommonJS support

## Quick start

1. Download or clone this repository.
2. Keep `index.html`, `xdf.js`, `app.js`, and `music.js` in the same directory.
3. Open `index.html` in a modern browser.
4. Select an XDF file you own or are authorized to modify.
5. Enter its open password if needed, select the desired options, and click **Decrypt XDF**.
6. Click **Download XDF** to save the exported file. The original remains unchanged.

## GitHub Pages deployment

1. Upload the repository files to the root of your GitHub repository.
2. Open **Settings > Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Select your default branch (usually `main`) and `/ (root)`, then save.
5. Open the published URL shown by GitHub Pages.

No build command or server configuration is required.

## Optional soundtrack

Audio is optional and is not included in the repository. To enable it, place an appropriately licensed MP3 at `assets/zirve.mp3` or select a local audio file. Audible autoplay is subject to browser restrictions. The decryption utility works without audio.

## JavaScript API

Load the library in a browser:

```html
<script src="xdf.js"></script>
```

```javascript
const bytes = new Uint8Array(await file.arrayBuffer());
const result = XDFDecryptor.decryptXdf(bytes, {
  password: 'your-known-password',
  brute: false
});
console.log(result.method);
// result.data is a Uint8Array containing the exported XDF.
```

For CommonJS environments, use:

```javascript
const { decryptXdf, isEncrypted } = require('./xdf.js');
```

| Function | Return value |
| --- | --- |
| `isEncrypted(raw)` | Boolean indicating whether the encrypted magic signature is present |
| `isXdfXml(raw)` | Boolean indicating whether the expected XML marker is present |
| `decryptXdf(raw, opts)` | Object containing `data` (Uint8Array) and `method` (string); throws on failure |
| `unlockModifyPassword(xml)` | Object containing `data` (Uint8Array) and `changed` (boolean) |

`raw` and `xml` should be Uint8Array instances. Options: `password` is an optional string; `brute` defaults to `true` and enables the limited built-in password checks. Setting it to `false` disables those checks, but does not disable the built-in seed attempt.

## Project structure

```text
XDFDecrypt/
├── index.html   # HTML and CSS interface
├── xdf.js       # Reusable decryption library
├── app.js       # Browser interface and local file handling
├── music.js     # Optional local soundtrack player
├── assets/      # Optional audio file (not included)
└── README.md    # Documentation
```

## Compatibility and limitations

The implementation assumes an encrypted signature of `05 22 97`, a payload offset of `0x108`, and RC4 with MD5-derived keys. Output recognition checks for the `<XDFFORMAT` marker within the first 400 bytes; it is not full XML or integrity validation. Not every TunerPro version or password is supported. RC4 and MD5 are legacy algorithms and are not recommended for new security systems.

Synthetic fixtures have been used for testing. Compatibility with real encrypted TunerPro files has not been independently verified. Keep backups and verify exported definitions before using them for ECU calibration.

## Privacy and authorized use

The decryption application processes selected files locally. If configured, the optional soundtrack is requested from the same site; local audio selection uses a local object URL. The README badges are hosted externally and are not part of the application. Only use this tool on files you own or have explicit permission to access and modify. This project is independent and is not affiliated with TunerPro. It does not modify ECU firmware or calibration binaries.

## Contributing

Bug reports, compatibility improvements, and pull requests are welcome. Do not include proprietary XDF files or confidential passwords in public issues.

## License

No license has been selected. The repository owner should add a license before granting redistribution rights.

# 🔐 SENote - Selective Encryption Notebook

A zero-dependency, browser-based note-taking tool that lets you **encrypt specific parts** of your notes — not the entire document. Perfect for protecting passwords, API keys, and other secrets embedded in your notes.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-green)

[中文](README.md) | English

---

## ✨ Features

- **Selective Encryption** — Highlight any text and encrypt it; the rest stays readable
- **AES-256-GCM** — Military-grade encryption via the built-in Web Crypto API
- **Independent Passwords** — Each encrypted block can use a different password
- **Click to Decrypt** — Click an encrypted block → enter password → view / copy / remove encryption
- **Multiple Notes** — Manage multiple notes from the sidebar
- **Auto Save** — Saves to `localStorage` automatically as you type
- **Import / Export** — Backup and restore notes as JSON files
- **Zero Dependencies** — Pure HTML + CSS + JS; no build tools, no frameworks, no npm

## 🚀 Quick Start

No installation required. Just:

1. **Download or clone** this repository
2. **Open `index.html`** in any modern browser (Chrome, Edge, Firefox, etc.)

```bash
git clone https://github.com/your-username/SENote.git
cd SENote
# Open index.html in your browser — that's it!
```

## 📖 Usage

### Encrypt Text

1. Create a note with **＋ New Note**
2. Type or paste your content
3. **Select** the sensitive text you want to protect
4. Click **🔒 Encrypt Selection**
5. Set a password → the text becomes `🔒 ••••••••`

### Decrypt Text

1. **Click** on any encrypted block
2. Enter the correct password
3. Choose to **Copy**, **Remove Encryption**, or **Close**

### Import / Export

- **📤 Export** — Download all notes as a JSON backup file
- **📥 Import** — Restore notes from a previously exported JSON file

## 📁 Project Structure

```
SENote/
├── index.html    # Page layout & structure
├── style.css     # Dark theme UI
└── app.js        # Encryption logic, editor & storage
```

## 🔒 Security

| Item | Detail |
|------|--------|
| Cipher | AES-256-GCM (authenticated encryption) |
| Key Derivation | PBKDF2 · 100 000 iterations · SHA-256 |
| Salt | 16 random bytes per block |
| IV | 12 random bytes per block |
| Engine | Browser-native Web Crypto API |
| Network | Fully offline — no data ever leaves your browser |

## 📄 License

[MIT](LICENSE)

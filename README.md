# 🔐 SENote - 选择性加密笔记本

**S**elective **E**ncryption **Note**book — 一款零依赖、基于浏览器的笔记工具，支持**对笔记中的部分文本进行加密**，而非加密整篇文档。非常适合在笔记中保护密码、API 密钥等敏感信息。

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-green)

中文 | [English](README_EN.md)

---

## ✨ 功能特性

- 🔒 **选择性加密** — 选中任意文本进行加密，其余内容保持可读
- 🛡️ **AES-256-GCM** — 基于浏览器内置 Web Crypto API 的军工级加密
- 🔑 **独立密码** — 每个加密块可使用不同密码
- 👆 **点击解密** — 点击加密块 → 输入密码 → 查看 / 复制 / 移除加密
- 📝 **多笔记管理** — 左侧栏创建、切换、删除笔记
- 💾 **自动保存** — 内容自动保存到浏览器 `localStorage`
- 📦 **导入/导出** — 将笔记导出为 JSON 文件备份，支持恢复导入
- 🚫 **零依赖** — 纯 HTML + CSS + JS，无需构建工具、无需框架、无需 npm

## 🚀 快速开始

无需安装任何环境，只需：

1. **下载或克隆**本仓库
2. 用浏览器（Chrome / Edge / Firefox）**打开 `index.html`**

```bash
git clone https://github.com/your-username/SENote.git
cd SENote
# 用浏览器打开 index.html，搞定！
```

## 📖 使用说明

### 加密文本

1. 点击 **＋ New Note** 创建笔记
2. 在编辑器中输入内容
3. 用鼠标**选中**需要加密的敏感文本
4. 点击工具栏 **🔒 Encrypt Selection**
5. 输入并确认密码 → 文本变为 `🔒 ••••••••`

### 查看加密内容

1. **点击**任意加密块
2. 输入正确密码
3. 可选择 **复制**、**移除加密** 或 **关闭**

### 导入/导出

- **📤 Export** — 将所有笔记导出为 JSON 备份文件
- **📥 Import** — 从之前导出的 JSON 文件恢复笔记

## 📁 项目结构

```
SENote/
├── index.html    # 页面结构
├── style.css     # 暗色主题样式
└── app.js        # 加密逻辑、编辑器与存储
```

## 🔒 安全性

| 项目 | 说明 |
|------|------|
| 加密算法 | AES-256-GCM（认证加密） |
| 密钥派生 | PBKDF2 · 100,000 次迭代 · SHA-256 |
| 盐值 | 每个加密块使用 16 字节随机盐值 |
| 初始向量 | 每个加密块使用 12 字节随机 IV |
| 加密引擎 | 浏览器内置 Web Crypto API |
| 网络 | 完全离线，数据不会离开你的浏览器 |

## 📄 许可证

[MIT](LICENSE)

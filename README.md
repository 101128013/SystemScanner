# SystemScanner Pro

A beautiful, modern system analysis and optimization tool built with **Electron**, **React**, and **PowerShell**.

![SystemScanner Pro](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### 🎨 Beautiful Borderless UI

- Sleek, modern design with glass morphism effects
- Smooth animations with Framer Motion
- Dark theme optimized for extended use
- Real-time data visualization with Recharts

### 🔍 System Scanner

- **Quick Scan**: Fast 2-minute overview
- **Full Scan**: Comprehensive 15-minute analysis
- **Security Scan**: Privacy and credential detection
- **Performance Monitor**: Real-time CPU/Memory/Disk tracking
- **Cleanup Engine**: Smart file cleanup suggestions
- **Network Audit**: Port scanning and security analysis

### 🛡️ Security & Privacy (Feature 1)

- ✅ Exposed credential detection (API keys, passwords, private keys)
- ✅ Browser data analysis (saved passwords, cookies, history)
- ✅ USB device history tracking
- ✅ Network share enumeration
- ✅ Windows Defender status monitoring

### ⚡ Performance & Resource Monitor (Feature 2)

- ✅ Real-time CPU, Memory, and Disk I/O graphs
- ✅ Top processes by resource usage
- ✅ Service analysis and startup optimization
- ✅ System uptime and boot time tracking
- ✅ CPU temperature monitoring (requires admin)

### 🧹 Smart Cleanup Engine (Feature 3)

- ✅ Temporary files detection
- ✅ Browser cache analysis (Chrome, Edge, Firefox)
- ✅ Windows Update cache cleanup
- ✅ Recycle Bin monitoring
- ✅ Thumbnail cache detection
- ✅ Old log file identification
- ✅ Developer cleanup (node_modules detection)

### 🌐 Network & Security Auditing (Feature 4)

- ✅ Open port scanning with safety ratings
- ✅ Firewall rule analysis
- ✅ SSL/TLS certificate expiration checking
- ✅ Active connection monitoring
- ✅ Network adapter status
- ✅ DNS cache analysis

### 📦 Software Intelligence (Feature 5)

- ✅ Installed application inventory
- ✅ Software version tracking
- ✅ Update availability detection
- ✅ Publisher information

### 🔬 Advanced File Analysis (Feature 6)

- ✅ Large file identification
- ✅ Stale file detection (>1 year old)
- ✅ Duplicate file finder with MD5 hashing
- ✅ Empty folder detection
- ✅ Age/Type heatmap analysis

## 🚀 Installation

### Prerequisites

- **Windows 10/11** (64-bit)
- **Node.js 18+** and **npm**
- **PowerShell 5.1+** or **PowerShell Core 7+**

### Quick Start

1. **Install Dependencies**

```powershell
cd c:\Users\SUPER\Desktop\SystemScanner
npm install
```

2. **Run in Development Mode**

```powershell
npm run dev
```

3. **Build for Production**

```powershell
npm run build
```

The built application will be in the `release` folder.

## 🎯 Usage

### Running Scans

1. Launch SystemScanner Pro
2. Navigate to the **Scanner** tab
3. Select scan type:
   - **Quick**: Fast system overview
   - **Full**: Complete analysis
   - **Security**: Privacy & credential check
   - **Performance**: Resource monitoring
   - **Cleanup**: Junk file detection
   - **Network**: Network security audit
4. Click **Start Scan**

### Viewing Results

- **Dashboard**: Real-time system overview
- **Security**: View exposed credentials and privacy risks
- **Performance**: Monitor CPU, memory, and processes
- **Cleanup**: See reclaimable space and cleanup options
- **Network**: Review open ports and firewall rules
- **Software**: Manage installed applications

## 🏗️ Project Structure

```
SystemScanner/
├── electron/               # Electron main process
│   ├── main.js            # Main window and IPC handlers
│   └── preload.js         # Secure context bridge
├── powershell/            # PowerShell scanning modules
│   ├── get-system-info.ps1
│   ├── security.ps1       # Security & Privacy Scanner
│   ├── performance.ps1    # Performance Monitor
│   ├── cleanup.ps1        # Smart Cleanup Engine
│   ├── network.ps1        # Network Auditing
│   ├── quick.ps1          # Quick Scan
│   └── full.ps1           # Full System Scan
├── src/                   # React frontend
│   ├── components/        # UI components
│   ├── App.tsx           # Main app component
│   ├── types.ts          # TypeScript definitions
│   └── index.css         # Tailwind styles
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## 🛠️ Technologies

- **Electron 31.2**: Desktop application framework
- **React 18.3**: UI library
- **TypeScript 5.5**: Type safety
- **Vite 5**: Build tool and dev server
- **Tailwind CSS 3.4**: Utility-first styling
- **Framer Motion 11**: Smooth animations
- **Recharts 2**: Data visualization
- **Lucide React**: Modern icons
- **PowerShell**: System scanning backend

## 🔐 Permissions

Some features require elevated privileges:

- **Admin Mode**: Full system access for deep scanning
- **Standard Mode**: User-level scanning only

Run as Administrator for complete functionality.

## 📊 Performance

- **Parallel Processing**: Multi-threaded file hashing
- **Optimized Memory**: Efficient data structures
- **Background Scanning**: Non-blocking operations
- **Progress Updates**: Real-time scan feedback

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

MIT License - See LICENSE file for details

## 🐛 Known Issues

- CSS warnings for Tailwind `@apply` directives (cosmetic only)
- TypeScript errors will resolve after `npm install`
- Some scans require Administrator privileges

## 🔮 Roadmap

- [ ] SQLite database for historical data
- [ ] HTML report generation
- [ ] Cloud sync and backup
- [ ] Malware hash checking (VirusTotal API)
- [ ] Automated cleanup scheduling
- [ ] Multi-language support

## 📧 Support

For issues or questions, please open an issue on GitHub.

---

**Made with ❤️ for Windows power users**

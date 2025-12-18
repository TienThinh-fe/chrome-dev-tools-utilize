# Chrome DevTools Demo for QA Training

A simple e-commerce demo application designed to help QA engineers learn and practice using Chrome DevTools effectively.

## 🎯 Purpose

This project provides:

1. **Presentation materials** for Chrome DevTools QA training
2. **Live demo application** to practice DevTools features
3. **Guided scenarios** for Elements, Network, Application, and Recorder tabs

## 📂 Contents

| File                               | Description                                   |
| ---------------------------------- | --------------------------------------------- |
| [PRESENTATION.md](PRESENTATION.md) | Full presentation outline with script         |
| [DEMO_GUIDE.md](DEMO_GUIDE.md)     | Guide for presenter on using the demo         |
| `server.js`                        | Express backend with intentional bug for demo |
| `public/`                          | Frontend HTML, CSS, and JavaScript            |

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Initialize the database
npm run init-db

# 3. Start the server
npm start

# 4. Open browser
# Navigate to http://localhost:3000
# Press F12 to open DevTools
```

## 🧪 Demo Scenarios

### 1. Elements Tab

- Inspect product card styles
- Check colors, sizes, and alignments
- Force hover states
- Live edit CSS

### 2. Network Tab

- Monitor API calls (XHR/Fetch)
- Inspect request payloads and responses
- Find the order total bug in responses

### 3. Application Tab

- View localStorage (cart, session)
- Edit storage values
- Clear site data

### 4. Recorder

- Record "Add to Cart" flow
- Record "Complete Checkout" flow
- Replay for regression testing

## 🐛 Intentional Bug for Demo

The app includes a bug where order totals are truncated (e.g., $99.99 → $99).

**Location:** `server.js`, lines 172-175

**To fix:** Uncomment the correct line and restart the server.

See [DEMO_GUIDE.md](DEMO_GUIDE.md) for detailed instructions.

## 📋 Requirements

- Node.js 18+
- Chrome browser (latest version recommended)
- npm

## 📖 Documentation

- [Presentation Slides & Script](PRESENTATION.md)
- [Demo Guide for Presenter](DEMO_GUIDE.md)

## 🎓 Learning Objectives

After this training, QA engineers will be able to:

- Use Elements tab to verify UI specifications
- Use Network tab to debug API issues
- Use Application tab to manage browser storage
- Use Recorder for semi-automated regression testing

---

Made with ❤️ for QA Team Training

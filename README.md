# Intellekt — Question Paper Generator (Android App)

An offline-ready Android mobile application for generating structured, syllabus-compliant AI prompts for school examination question papers, step-by-step solutions, and marking schemes in Google Gemini.

---

## Install on Android Phone

1. Copy **`Intellekt.apk`** from the project root to your Android phone.
2. Tap **`Intellekt.apk`** on your phone and allow **Install unknown apps** if prompted.
3. Open the **Intellekt** app on your home screen.

---

## Features

- **Guided Step-by-Step Examination Setup**: Classes 7–12, compatible Boards (CBSE, ICSE, ISC, Tamil Nadu State Board), Subject Codes (verified-only), Academic Sessions (`2026–27` default), Quick Marks & Durations, Removable Chapter/Topic/Volume Chips, and Excluded Topics.
- **Question Sources & Local PDF Extraction**: PYQs, Exemplar, Competency-Based, Textbook, Custom References, and **Search Anywhere Online**, plus local PDF.js text extraction and IndexedDB storage.
- **Auto-Generated Test Code & Test Date**: Automatically formats `<Board><Class><Subject> - <Portion>` (e.g., `SB10P - Volume 1`, `C12M - Chp 1,2,3,4`).
- **Clean Question Paper Prompt Rules**: Centers **Intellekt** in Roboto font at the top, uses formal serif typography for metadata and questions, enforces compact `0.35–0.4 in` page margins, omits General Instructions, and keeps headers minimal.
- **One-Tap Gemini Handoff**: Edit the live prompt, copy it to clipboard, and open your Gemini conversation directly.

---

## Rebuild `.apk` from Source

Requirements: **Node.js 18+**, **Java JDK 21** (e.g., Android Studio `jbr`), and **Android SDK**.

```bash
npm install
npm run cap:sync
```

Then compile the APK (Windows PowerShell):

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
cd android
.\gradlew.bat assembleDebug --no-daemon
cd ..
Copy-Item "android\app\build\outputs\apk\debug\app-debug.apk" "Intellekt.apk" -Force
```

## Run Tests

```bash
npm test
```

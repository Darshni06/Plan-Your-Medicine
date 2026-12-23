# 📦 APK Build & Distribution Guide
## Plan Your Medicine — Android APK

---

## 🎯 What You'll Have at the End
A real `.apk` file that anyone with an Android phone can download and install — no Play Store needed. You can share it via WhatsApp, email, your portfolio website, or a direct download link.

---

## ⚙️ STEP 1 — Create a FREE Expo Account

1. Go to → **https://expo.dev/signup**
2. Sign up with your email (it's completely free)
3. Verify your email
4. You now have an Expo account ✅

---

## 💻 STEP 2 — Install EAS CLI on Your Computer

Open your terminal and run:

```bash
npm install -g eas-cli
```

Verify it installed:

```bash
eas --version
# Should show: eas-cli/x.x.x
```

---

## 🔐 STEP 3 — Login to Expo from Terminal

```bash
eas login
```

Enter your Expo email and password when prompted.

Verify you're logged in:

```bash
eas whoami
# Should show your email/username
```

---

## 📁 STEP 4 — Go Into Your Project Folder

```bash
cd PlanYourMedicine
```

---

## 🔗 STEP 5 — Link Project to EAS

```bash
eas init
```

This will:
- Detect your project automatically
- Ask you to confirm the project name → press Enter
- Generate a unique **Project ID** and add it to your `app.json`

You'll see something like:
```
✅ Project linked to EAS: plan-your-medicine
   Project ID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

---

## 🔑 STEP 6 — Add Your API Keys to the App

Before building, make sure you've added your keys:

### Gemini API Key
Open `src/agents/geminiAgents.js`:
```js
const GEMINI_API_KEY = 'AIza...your_actual_key_here';
```

### Firebase Config
Open `src/services/firebase.js`:
```js
const firebaseConfig = {
  apiKey: "your-firebase-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id",
};
```

---

## 🏗️ STEP 7 — Build the APK

Run this single command:

```bash
eas build --platform android --profile preview
```

### What happens next:
1. EAS asks: **"Generate a new Android Keystore?"** → Type `Y` and press Enter
   *(This is the signing certificate for your app — EAS manages it for you)*

2. Your code is uploaded to Expo's cloud build servers

3. Build starts — you'll see a URL like:
   ```
   Build started: https://expo.dev/accounts/yourname/projects/plan-your-medicine/builds/xxxxx
   ```

4. **Wait 5–15 minutes** (cloud build time)

5. When done, you get:
   ```
   ✅ Build finished!
   APK: https://expo.dev/artifacts/eas/xxxxxxxxxxxxx.apk
   ```

---

## 📲 STEP 8 — Download & Install the APK

### On Your Own Phone First (Test It):

**Option A — Direct from the build URL:**
1. Open the build URL on your Android phone's browser
2. Tap Download
3. Allow "Install from unknown sources" if prompted
4. Install → Open → Done! 🎉

**Option B — Via QR code:**
- The Expo build page shows a QR code
- Scan it with your phone camera
- Download and install

---

## 🌍 STEP 9 — Share With Others (Multiple Ways)

### Way 1: Direct APK Link
- Copy the `.apk` download URL from Expo
- Share it via WhatsApp, email, Telegram — anyone can install it

### Way 2: Your Portfolio Website
```html
<a href="https://expo.dev/artifacts/eas/your-apk-id.apk" download>
  Download Plan Your Medicine APK
</a>
```

### Way 3: Host on Google Drive
1. Download the APK to your computer from the Expo link
2. Upload to Google Drive
3. Right-click → Share → "Anyone with the link"
4. Share that link — users download and install

### Way 4: Host on GitHub Releases
1. Go to your GitHub repo
2. Click **Releases** → **Create a new release**
3. Upload the `.apk` file
4. Users download from your GitHub page

---

## 📋 Full Command Summary (Quick Reference)

```bash
# One-time setup
npm install -g eas-cli
eas login
eas init

# Build APK (run this whenever you want a new build)
eas build --platform android --profile preview

# Check build status
eas build:list

# Download latest build info
eas build:view
```

---

## 🔄 Updating the App

Whenever you make changes and want a new APK:

1. Update version in `app.json`:
```json
"version": "1.0.1",
"android": {
  "versionCode": 2
}
```

2. Run build again:
```bash
eas build --platform android --profile preview
```

3. Share the new APK link — users uninstall old version and install new one.

---

## ❓ Troubleshooting

| Problem | Solution |
|---|---|
| `eas: command not found` | Run `npm install -g eas-cli` again |
| Build fails with font error | Make sure font files exist in `assets/fonts/` |
| Build fails with Firebase error | Double-check your Firebase config values |
| "App not installed" on phone | Enable "Install from unknown sources" in Android settings |
| Build takes too long | Normal — cloud builds take 5–15 min, just wait |

---

## 💰 Cost

| What | Cost |
|---|---|
| Expo Account | FREE |
| EAS Build (free tier) | 30 builds/month FREE |
| APK hosting on Expo | FREE (30 days per build) |
| Sharing APK | FREE |

**Total cost to share your app with real users: ₹0 / $0** ✅

---

## 🎉 After Your APK is Live

Share it on:
- **LinkedIn post** — "Here's my new AI health app, download the APK!"
- **Portfolio website** — add a download button
- **GitHub README** — add a badges + download link
- **Interviews** — "You can actually install and try it right now"

This is what makes your portfolio stand out — not just screenshots, but a **real working app people can install.**

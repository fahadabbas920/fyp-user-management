# 📱 InsuraSync AI  

InsuraSync AI is a modern mobile application for **iOS and Android**, built using **React Native with Expo** and styled with **Tailwind CSS (via NativeWind)**.  

---

## 🚀 Project Setup  

Follow these steps to set up and run the project locally.  

### 1️⃣ Prerequisites  

- **Git** → [Download Git](https://git-scm.com/downloads)  
- **Node.js (v18 LTS)** → Compatible with **Expo SDK 52**  
  - [Download for Windows & macOS](https://nodejs.org/en/download/)  
  - Or install via [nvm](https://github.com/nvm-sh/nvm) (macOS/Linux)  
  - Or install via [nvm-windows](https://github.com/coreybutler/nvm-windows) (Windows)  

👉 Recommended: **Node.js 18.x LTS**  

- **Expo CLI** (installed automatically when using `npx`)  

---

### 2️⃣ Clone the Repository  

```sh
git clone https://github.com/fahadabbas920/insurasync.git
cd insurasync
```

### 3️⃣ Install Dependencies

```sh
# macOS/Linux
npx expo install

# Windows (PowerShell or CMD)
npx expo install
```

### 4️⃣ Run the Development Server

```sh
npx expo start

# Press a → Open Android Emulator / Expo Go on a physical device

# Press i → Open iOS Simulator (macOS only, requires Xcode)

# Press w → Open in browser
```

### 5️⃣ Set Up Environment Variables

```sh
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

#Create a .env file in the root directory and add the following variables:
```

### 6️⃣ Project Structure

```sh
insurasync/
│── app/               # Expo Router pages
│── assets/            # Images, fonts, icons
│── components/        # Reusable UI components
│── hooks/             # Custom hooks
│── lib/               # Utility functions
│── .env               # Environment variables
│── app.json           # Expo config
│── babel.config.js    # Babel config (with NativeWind)
│── tailwind.config.js # Tailwind CSS config
```

### 7️⃣ Troubleshooting

```sh
# Clear Expo cache
npx expo start -c

# Reinstall dependencies
rm -rf node_modules && rm package-lock.json && npm install
```

✅ Tech Stack

- Expo SDK 52
- React Native
- Expo Router
- Tailwind CSS / NativeWind
- Supabase (backend)
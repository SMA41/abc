# FinanceFlow SaaS Setup Guide

A production-ready multi-tenant Finance + POS SaaS application for retail businesses.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- PNPM package manager
- Firebase account (free tier available)
- OpenRouter API key (optional, for AI features)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd financeflow
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Then edit `.env.local` with your Firebase credentials.

4. **Start the development server**
   ```bash
   pnpm dev
   ```
   The app will be available at `http://localhost:8080`

## 🔧 Firebase Setup

### 1. Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add Project" and create a new project
3. Enable Google Analytics (optional)

### 2. Enable Authentication
1. In Firebase Console, go to **Authentication**
2. Click **Get Started**
3. Enable **Email/Password** sign-in method
4. (Optional) Enable **Google Sign-in**

### 3. Create Firestore Database
1. Go to **Firestore Database**
2. Click **Create Database**
3. Choose **Start in production mode**
4. Select your region
5. Click **Create**

### 4. Get Your Credentials
1. Go to **Project Settings** (gear icon)
2. Under **Your apps**, select your web app
3. Copy the Firebase config
4. Paste into `.env.local`

### 5. Set Firestore Rules (Development)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow reads and writes for authenticated users
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
    
    // Allow public read for requests collection (for register form)
    match /requests/{document=**} {
      allow create: if true;
      allow read, update, delete: if request.auth != null && request.auth.token.isAdmin == true;
    }
  }
}
```

## 📦 Project Structure

```
client/
├── pages/              # Page components
│   ├── Index.tsx       # Landing page
│   ├── Register.tsx    # Registration form
│   ├── AdminPanel.tsx  # Admin request approval
│   ├── Dashboard.tsx   # Main dashboard
│   └── [modules]/      # Feature modules
├── components/
│   ├── layout/         # Layout components
│   ├── protected-route.tsx
│   └── ui/             # Pre-built UI components
├── store/              # Zustand stores
│   ├── auth-store.ts   # Auth state management
│   └── app-store.ts    # App UI state
├── services/           # API and service integration
│   └── firebase.ts
├── types/              # TypeScript interfaces
└── lib/                # Utilities

server/
├── routes/             # API endpoints
└── index.ts            # Express server setup

shared/
└── api.ts              # Shared types
```

## 🔑 Key Features

### Authentication Flow
1. User registers on public form
2. Data saved to `requests` collection
3. Admin reviews and approves/rejects
4. On approval:
   - Firebase Auth user created
   - Shop document created
   - User document created with role
   - Features assigned based on plan
5. User can now login

### Feature Toggles
Each shop has a `features` object:
```javascript
{
  pos: true,
  inventory: true,
  sales: true,
  expenses: true,
  reports: true,
  customers: true,
  employees: false,
  ai: false
}
```

The sidebar dynamically shows/hides menu items based on shop features.

### Role-Based Access
- **Admin**: Full access to all features
- **Manager**: Limited access (view-only on some features)
- **Cashier**: POS system only

## 🗄️ Firestore Collections

### requests
```javascript
{
  shopName: string,
  ownerName: string,
  email: string,
  phone: string,
  plan: "small" | "medium" | "huge",
  notes: string,
  status: "pending" | "approved" | "rejected",
  createdAt: timestamp
}
```

### shops
```javascript
{
  id: string,
  name: string,
  plan: "small" | "medium" | "huge",
  features: {
    pos: boolean,
    inventory: boolean,
    sales: boolean,
    expenses: boolean,
    reports: boolean,
    customers: boolean,
    employees: boolean,
    ai: boolean
  },
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### users
```javascript
{
  id: string,
  email: string,
  shopId: string,
  role: "admin" | "manager" | "cashier",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

## 🚀 Deployment

### Build for Production
```bash
pnpm build
```

### Deploy to Netlify
1. Connect your GitHub repo to Netlify
2. Set environment variables in Netlify dashboard
3. Build command: `pnpm build`
4. Publish directory: `dist/spa`

### Deploy to Vercel
1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Vercel will auto-deploy on push

## 🔐 Security Considerations

1. **Firebase Rules**: Update rules for production use
2. **API Keys**: Keep API keys in environment variables
3. **CORS**: Configure CORS for your domain
4. **Rate Limiting**: Implement rate limiting on API endpoints
5. **Data Validation**: Validate all user inputs
6. **Authentication**: Always verify user identity before operations

## 📝 Next Steps

1. **Implement Firebase Integration**: Replace placeholder service with actual Firebase SDK
2. **Add Admin Approval Logic**: Create cloud functions for auto-creating users
3. **Implement POS Module**: Build the checkout interface
4. **Add Payment Processing**: Integrate Stripe or similar
5. **Setup Email Notifications**: Add Sendgrid or similar for approval emails
6. **Implement Reports Module**: Add Recharts for analytics
7. **Add AI Insights**: Integrate OpenRouter API

## 🤝 Contributing

1. Create a new branch for features
2. Follow the existing code structure
3. Test thoroughly before submitting PR
4. Update documentation as needed

## 📞 Support

For issues and questions, please check the documentation or create an issue in the repository.

## 📄 License

MIT License - See LICENSE file for details

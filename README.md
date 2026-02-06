# ShikshaSetu 🎓

**ShikshaSetu** (Bridge of Education) is a teacher-led digital learning and session authentication platform designed for government schools. It focuses on ensuring teaching continuity without compromising dignity or privacy.

> **Core Philosophy**: A learning continuity support system, not a surveillance tool.

![ShikshaSetu Banner](https://via.placeholder.com/1200x400?text=ShikshaSetu+Platform)

## 🚀 Key Features

### 👩‍🏫 Teacher Panel
- **Session Authentication**: Log teaching hours with ease.
- **Privacy-First Recording**: Record board-focused sessions (no student faces).
- **History & Analytics**: Track your own contribution and schedule.

### 🎓 Student Panel
- **Learning Continuity**: Access recorded lessons anytime for revision.
- **Distraction-Free**: Simple, focus-mode video player.
- **No Data Cost**: Optimized for low-bandwidth environments (future scope).

### 🏛️ Admin/Authority Panel
- **Continuity Insights**: Monitor session counts and subject coverage.
- **Non-Intrusive**: No access to raw video footage for surveillance.
- **Data-Driven**: Identify schools needing support, not punishment.

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, TailwindCSS
- **Routing**: React Router DOM v6
- **Backend (Simulation)**: Supabase (Auth, Database, Storage)
- **Icons**: Lucide React

## 📦 Project Structure

```bash
src/
├── components/         # Reusable UI components (Buttons, Cards, etc.)
├── context/            # Global state (AuthContext)
├── layouts/            # Role-based layouts (Dashboard, Auth)
├── lib/                # Utilities and Supabase client
├── pages/              # Application pages
│   ├── admin/          # Admin-specific views
│   ├── auth/           # Login/Signup/Landing
│   ├── student/        # Student-specific views
│   └── teacher/        # Teacher-specific views
└── App.jsx             # Main routing configuration
```

## 🏁 Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/InnovationLabs619/ShikshaSetu.git
   cd ShikshaSetu
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Copy `.env.example` to `.env.local` and add your Supabase credentials.
   *(Note: The app runs in mock mode if no credentials are provided)*

4. **Run Locally**
   ```bash
   npm run dev
   ```

## 🔐 Credentials (Mock Mode)

When running without a backend, use any email/password to login. Select the desired role on the login screen.

- **Teacher**: Select "Teacher" -> Login
- **Student**: Select "Student" -> Login
- **Admin**: Select "Official" -> Login


## 📄 License

This project is part of the Government Innovation Labs initiative.

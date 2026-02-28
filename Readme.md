# Meeting Room Booking System - Frontend

A React-based user interface for the Meeting Room Booking System with role-based access and responsive design using Tailwind CSS.

## 🚀 Live Demo

- **Frontend URL**: `https://meeting-room-booking-test.netlify.app`
- **Test Credentials**:
  - Admin: admin@gmail.com / 12345
  - Owner: owner@gmail.com / Owner123!@#
  - User: user@gmail.com / User123!@#

## ✨ Features

- **JWT Authentication** - Secure login with token persistence
- **Role-Based UI** - Different views for Admin/Owner/User
- **Booking Management** - Create, view, delete bookings
- **Smart Conflict Display** - Beautiful error messages for conflicts
- **User Management** - Full CRUD interface for admins
- **Soft/Hard Delete** - Two-stage deletion with confirmation
- **Usage Analytics** - Visual summaries for owners
- **Real-time Updates** - Auto-refresh after actions
- **Responsive Design** - Works on all devices
- **Pagination** - Browse large datasets

## 🛠️ Tech Stack

| Technology      | Purpose          |
| --------------- | ---------------- |
| React 18        | UI library       |
| React Router v6 | Navigation       |
| Axios           | HTTP client      |
| Tailwind CSS    | Styling          |
| Context API     | State management |
| Heroicons       | Icons            |

## ⚙️ Installation

### Prerequisites

- Node.js v22+
- npm or yarn
- Backend API running

### Step-by-Step Setup

```bash
# 1. Clone the repository
git clone https://github.com/sat-paing-thu-168/meeting-booking-frontend.git
cd frontend

# 2. Install dependencies
npm install

# 3. Environment setup
.env
# Edit .env with your API URL

# 4. Start development server
npm run dev

# 5. Build for production
npm run build
```

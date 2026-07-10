# 📋 Reno Notice Board

A modern, production-ready Notice Board web application built for educational institutions. The application allows administrators to create, edit, update, delete, search, and organize notices with a clean enterprise-grade user interface.

Built as part of the **Reno Platforms Full Stack Developer Assignment** using **Next.js Pages Router**, **TypeScript**, **Prisma ORM**, and **TiDB Cloud (MySQL Compatible)**.

---

# ✨ Features

- ✅ Create Notices
- ✅ Edit Existing Notices
- ✅ Delete Notices
- ✅ View Notice Details
- ✅ Search Notices by Title
- ✅ Filter by Category
- ✅ Filter by Priority
- ✅ Featured Notice Section
- ✅ Responsive Desktop & Mobile Layout
- ✅ Loading Skeletons
- ✅ Empty State UI
- ✅ Toast Notifications
- ✅ Form Validation using React Hook Form + Zod
- ✅ Database Persistence using Prisma ORM & TiDB Cloud
- ✅ REST API using Next.js API Routes

---

# 🏗 Tech Stack

## Frontend

- Next.js (Pages Router)
- React 18
- TypeScript
- Tailwind CSS
- Lucide React
- React Hook Form
- Zod

## Backend

- Next.js API Routes
- Prisma ORM
- MySQL / TiDB Cloud

---

# 📁 Project Structure

```text
.
├── components/
├── pages/
│   ├── api/
│   ├── _app.tsx
│   ├── _document.tsx
│   └── index.tsx
├── prisma/
├── lib/
├── services/
├── styles/
├── scripts/
├── types/
├── public/
├── package.json
├── next.config.js
└── README.md
```

---

# 🗄 Database

The project uses **Prisma ORM** with **TiDB Cloud (MySQL Compatible Database)**.

Database contains:

- Notice
- Category Enum
- Priority Enum

The application performs CRUD operations through Prisma Client using Next.js API Routes.

---

# ⚙ Environment Variables

Create a `.env` (or `.env.local`) file in the project root.

```env
DATABASE_URL="mysql://username:password@host:4000/database_name?sslaccept=strict"
```

Never commit your actual database credentials to GitHub.

---

# 🚀 Local Setup

## 1. Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/reno-notice-board.git

cd reno-notice-board
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Generate Prisma Client

```bash
npx prisma generate
```

---

## 4. Sync Database

Development

```bash
npx prisma db push
```

or

```bash
npx prisma migrate dev --name init
```

---

## 5. Start Development Server

```bash
npm run dev
```

Open

```
http://localhost:3000
```

---

## 6. Production Build

```bash
npm run build
```

Run Production Server

```bash
npm run start
```

---

# 🧪 Testing Checklist

Verify the following features before deployment:

- Create Notice
- Edit Notice
- Delete Notice
- Search Notice
- Category Filter
- Priority Filter
- Featured Notice
- Responsive Layout
- Mobile Sidebar
- Loading State
- Empty State
- Database Persistence
- API CRUD Operations
- Prisma Connection
- TiDB Connection

---

# 🌐 Deployment

The project is designed for deployment on **Vercel**.

Required Environment Variable:

```env
DATABASE_URL
```

Deployment Steps:

1. Push project to GitHub.
2. Import repository into Vercel.
3. Add `DATABASE_URL` in Vercel Environment Variables.
4. Deploy.

---

# 📸 Screenshots

Add screenshots after deployment.

Example:

- Home Page
- Add Notice Modal
- Mobile View
- View Details

---

# 📚 Future Improvements

- Authentication
- Role Based Access
- Image Upload
- Rich Text Editor
- Email Notifications
- Pagination
- Dark Mode

---

# 👨‍💻 Author

Smile Singh

MCA Graduate

GitHub:
https://github.com/Smiilesingh

LinkedIn:
https://www.linkedin.com/in/smile-singh-148884349/

---

# 📄 License

This project was developed for the Reno Platforms Full Stack Developer Assignment.

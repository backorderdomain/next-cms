# News CMS - Sistem Manajemen Konten Modern

CMS (Content Management System) profesional untuk situs berita yang dibangun dengan Next.js 15, TypeScript, Prisma, PostgreSQL, dan Tiptap. Dashboard admin yang modern dengan desain shadcn/ui dan Tailwind CSS.

## ✨ Fitur Utama

### 1. **User Management**
- ✅ CRUD user dengan 3 role: Admin, Editor, Author
- ✅ Role-Based Access Control (RBAC)
- ✅ Integrasi NextAuth untuk authentication
- ✅ Hanya Admin yang bisa menambah user baru
- ✅ Password hashing dengan bcrypt

### 2. **Content Management**
- ✅ CRUD artikel lengkap (Create, Read, Update, Delete)
- ✅ Rich text editor menggunakan **Tiptap** dengan toolbar lengkap
- ✅ Status artikel: Draft, Review, Published, Archived
- ✅ **Autosave otomatis setiap 10 detik**
- ✅ Upload gambar untuk thumbnail
- ✅ Preview artikel sebelum publish
- ✅ Multi-kategori dan multi-tag support
- ✅ Slug auto-generate dengan validasi unik

### 3. **Page Management**
- ✅ CRUD halaman statis (About, Privacy, Contact, dll)
- ✅ Editor Tiptap yang sama dengan artikel
- ✅ Pengaturan slug, SEO, dan urutan tampilan
- ✅ Status published/draft

### 4. **Category & Tag Management**
- ✅ CRUD kategori dan tag
- ✅ Tampilkan jumlah artikel terhubung
- ✅ Auto-suggest tag saat menulis artikel
- ✅ Validasi penghapusan (tidak bisa hapus jika ada artikel terhubung)

### 5. **Media Management**
- ✅ Upload gambar dan video (max 10MB)
- ✅ Generate thumbnail otomatis untuk gambar
- ✅ Grid view dengan preview
- ✅ Pencarian berdasarkan nama file
- ✅ Copy URL ke clipboard
- ✅ Delete media dengan konfirmasi

### 6. **Scheduler (Auto-Publish)**
- ✅ Field `scheduledAt` untuk menjadwalkan publikasi
- ✅ Cron job otomatis dengan **node-cron**
- ✅ Artikel auto-publish saat waktu tiba
- ✅ Status otomatis berubah dari Draft ke Published
- ✅ API endpoint untuk trigger manual

### 7. **SEO & Metadata**
- ✅ Input meta title, meta description, canonical URL
- ✅ Open Graph fields: og:title, og:description, og:image
- ✅ Slug otomatis dari judul (editable)
- ✅ Optimasi untuk search engine

### 8. **Revision & History**
- ✅ Simpan revisi setiap kali artikel diupdate
- ✅ Fitur rollback ke versi sebelumnya
- ✅ Tabel revisions dengan tracking author
- ✅ View diff dan restore content

### 9. **Dashboard Analytics**
- ✅ Statistik global: Total artikel, draft, published, users
- ✅ Recent articles list
- ✅ Quick actions (New Article, New Page, Upload Media)
- ✅ Role-based data filtering

### 10. **Notification System**
- ✅ Toast notifications dengan **react-hot-toast**
- ✅ Notifikasi CRUD sukses/gagal
- ✅ Autosave indicator
- ✅ Unsaved changes warning

### 11. **Security & Middleware**
- ✅ Middleware untuk proteksi route `/admin/**`
- ✅ Validasi input dengan **Zod**
- ✅ Bcrypt untuk password hashing
- ✅ Session-based authentication
- ✅ Role-based route protection

### 12. **Image Optimization**
- ✅ Next.js Image component untuk semua media
- ✅ Auto-generate thumbnail dengan **Sharp**
- ✅ Resize otomatis 300x300px untuk preview

### 13. **Developer Experience**
- ✅ TypeScript strict mode
- ✅ ESLint + Prettier
- ✅ Komponen reusable (shadcn/ui pattern)
- ✅ Struktur file modular
- ✅ API response standard

## 🚀 Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript (strict mode)
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** NextAuth.js
- **Rich Text Editor:** Tiptap
- **UI Components:** Radix UI + shadcn/ui
- **Styling:** Tailwind CSS
- **Form Validation:** Zod
- **Image Processing:** Sharp
- **Cron Jobs:** node-cron
- **Notifications:** react-hot-toast
- **Icons:** Lucide React
- **Date Formatting:** date-fns

## 📋 Prerequisites

- Node.js 20+
- PostgreSQL 14+
- npm atau yarn

## 🛠️ Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd next-cms
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Database

Buat database PostgreSQL baru:

```bash
createdb next_cms
```

Atau menggunakan PostgreSQL client:

```sql
CREATE DATABASE next_cms;
```

### 4. Environment Variables

File `.env` sudah dibuat. Update dengan konfigurasi Anda:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/next_cms?schema=public"

# NextAuth
NEXTAUTH_SECRET="change-this-to-a-random-secret-key-in-production"
NEXTAUTH_URL="http://localhost:3000"

# JWT
JWT_SECRET="change-this-to-another-random-secret-key"

# Storage
STORAGE_TYPE="local"
STORAGE_PATH="./public/uploads"

# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="News CMS"

# Cron Secret (optional)
CRON_SECRET="your-cron-secret-key"
```

**Generate Secret Keys:**

```bash
# Generate random secrets
openssl rand -base64 32
```

### 5. Database Migration

Jalankan Prisma migration:

```bash
npm run db:push
```

### 6. Seed Database

Populate database dengan data awal (admin user, categories, tags):

```bash
npm run db:seed
```

**Default Users:**
- **Admin:** admin@example.com / admin123
- **Editor:** editor@example.com / editor123
- **Author:** author@example.com / author123

### 7. Create Upload Directory

```bash
mkdir -p public/uploads
```

### 8. Run Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

## 📱 Usage

### Login

1. Buka `http://localhost:3000`
2. Klik "Masuk ke Dashboard"
3. Login dengan salah satu credentials di atas
4. Redirect ke `/admin`

### Dashboard Navigation

- **Dashboard** - Statistik dan overview
- **Articles** - Manage artikel
- **Pages** - Manage halaman statis
- **Categories** - Manage kategori
- **Tags** - Manage tag
- **Media** - Upload dan manage media
- **Analytics** - Lihat statistik (coming soon)
- **Users** - Manage users (ADMIN only)

### Membuat Artikel Baru

1. Klik **Articles** → **New Article**
2. Isi **Title** (slug auto-generate)
3. Tulis konten dengan **Tiptap editor**
4. Pilih **Categories** dan **Tags**
5. Upload **Thumbnail**
6. Isi **SEO fields** di tab SEO Settings
7. (Optional) Set **Scheduled At** untuk auto-publish
8. Klik **Save Draft** atau **Publish**

**Autosave:** Artikel akan auto-save setiap 10 detik

### Role-Based Access

| Feature | ADMIN | EDITOR | AUTHOR |
|---------|-------|--------|--------|
| View All Articles | ✅ | ✅ | ❌ (own only) |
| Create Article | ✅ | ✅ | ✅ |
| Edit Own Article | ✅ | ✅ | ✅ |
| Edit All Articles | ✅ | ✅ | ❌ |
| Delete Article | ✅ | ✅ | ❌ (own only) |
| Manage Pages | ✅ | ✅ | ❌ |
| Manage Categories | ✅ | ✅ | ❌ |
| Manage Tags | ✅ | ✅ | ❌ |
| Manage Users | ✅ | ❌ | ❌ |
| Upload Media | ✅ | ✅ | ✅ |

## 🤖 Scheduler

### Auto-Publish Articles

Scheduler berjalan otomatis setiap 1 menit untuk memeriksa artikel yang sudah waktunya untuk dipublish.

**Cara Menggunakan:**

1. Saat membuat/edit artikel, isi field **Scheduled At**
2. Set tanggal dan waktu publikasi
3. Save sebagai **Draft** atau **Review**
4. Scheduler akan otomatis publish saat waktu tiba

**Manual Trigger:**

```bash
curl http://localhost:3000/api/cron/publish
```

**Check Scheduled Articles:**

```bash
curl http://localhost:3000/api/cron/status
```

### Production (Vercel)

Di production, gunakan **Vercel Cron** yang sudah dikonfigurasi di `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/publish",
      "schedule": "* * * * *"
    }
  ]
}
```

## 🗄️ Database Schema

### Main Tables

- **users** - User accounts dengan roles
- **articles** - Artikel dengan konten, SEO, dan relasi
- **pages** - Halaman statis
- **categories** - Kategori artikel
- **tags** - Tag artikel
- **media** - File uploads
- **revisions** - Version history artikel
- **article_views** - Analytics tracking
- **article_categories** - Many-to-many artikel-kategori
- **article_tags** - Many-to-many artikel-tag

### Entity Relationships

```
User (1) ----< (N) Article
Article (N) ----< (N) Category
Article (N) ----< (N) Tag
Article (1) ----< (N) Revision
Article (1) ----< (N) ArticleView
User (1) ----< (N) Media
User (1) ----< (N) Page
```

## 📂 Project Structure

```
next-cms/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Database seeder
├── public/
│   └── uploads/               # Uploaded media files
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/         # Login page
│   │   ├── admin/             # Admin dashboard
│   │   │   ├── articles/      # Article management
│   │   │   ├── pages/         # Page management
│   │   │   ├── categories/    # Category management
│   │   │   ├── tags/          # Tag management
│   │   │   ├── media/         # Media management
│   │   │   └── users/         # User management
│   │   ├── api/               # API routes
│   │   │   ├── articles/      # Article CRUD
│   │   │   ├── pages/         # Page CRUD
│   │   │   ├── categories/    # Category CRUD
│   │   │   ├── tags/          # Tag CRUD
│   │   │   ├── media/         # Media upload/delete
│   │   │   ├── users/         # User CRUD
│   │   │   ├── stats/         # Dashboard stats
│   │   │   ├── cron/          # Cron endpoints
│   │   │   └── auth/          # NextAuth
│   │   ├── globals.css        # Global styles
│   │   └── layout.tsx         # Root layout
│   ├── components/
│   │   ├── ui/                # shadcn/ui components
│   │   ├── editor/            # Tiptap editor
│   │   └── admin/             # Admin components
│   ├── lib/
│   │   ├── prisma.ts          # Prisma client
│   │   ├── auth.ts            # NextAuth config
│   │   ├── utils.ts           # Utility functions
│   │   ├── validation.ts      # Zod schemas
│   │   ├── slugify.ts         # Slug generator
│   │   └── scheduler.ts       # Cron scheduler
│   ├── types/                 # TypeScript types
│   └── middleware.ts          # Route protection
├── .env                       # Environment variables
├── .env.example               # Example env file
├── next.config.ts             # Next.js config
├── tailwind.config.ts         # Tailwind config
├── tsconfig.json              # TypeScript config
├── vercel.json                # Vercel deployment config
└── package.json               # Dependencies
```

## 🔧 Scripts

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint
npm run format           # Format with Prettier

# Database
npm run db:push          # Push schema to database
npm run db:migrate       # Create migration
npm run db:studio        # Open Prisma Studio
npm run db:seed          # Seed database

# Post-install
npm run postinstall      # Generate Prisma Client (auto)
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push code ke GitHub
2. Import project di [Vercel](https://vercel.com)
3. Setup environment variables
4. Deploy!

**Environment Variables di Vercel:**
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Random secret key
- `NEXTAUTH_URL` - Your production URL
- `JWT_SECRET` - Random JWT secret
- `CRON_SECRET` - Secret untuk cron endpoints

### VPS / Docker

```bash
# Build
npm run build

# Start
npm run start
```

**Nginx Config:**

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 📝 API Documentation

Semua API endpoints menggunakan format response standar:

```typescript
{
  success: boolean;
  message?: string;
  data?: any;
  error?: string;
}
```

### Main Endpoints

- `GET /api/articles` - List articles
- `POST /api/articles` - Create article
- `GET /api/articles/[id]` - Get article
- `PUT /api/articles/[id]` - Update article
- `DELETE /api/articles/[id]` - Delete article
- `GET /api/articles/[id]/revisions` - List revisions
- `POST /api/articles/[id]/restore` - Restore revision
- `GET /api/stats` - Dashboard statistics
- `GET /api/cron/publish` - Trigger scheduler
- `GET /api/cron/status` - Check scheduled articles

## 🎨 Customization

### Change Theme Colors

Edit `src/app/globals.css`:

```css
:root {
  --primary: 221.2 83.2% 53.3%;  /* Blue */
  --secondary: 210 40% 96.1%;     /* Gray */
  /* ... */
}
```

### Add Custom Fields

1. Update `prisma/schema.prisma`
2. Run `npm run db:push`
3. Update validation in `src/lib/validation.ts`
4. Update form components

## 🐛 Troubleshooting

### Database Connection Error

```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Test connection
psql -U user -d next_cms
```

### Prisma Client Not Generated

```bash
npm run postinstall
# or
npx prisma generate
```

### Upload Directory Not Found

```bash
mkdir -p public/uploads
chmod 755 public/uploads
```

## 📄 License

MIT License - bebas digunakan untuk personal maupun komersial.

## 👥 Contributing

Contributions welcome! Silakan buat issue atau pull request.

## 📧 Support

Untuk pertanyaan atau masalah, buat issue di repository ini.

---

**Built with ❤️ using Next.js, TypeScript, and modern web technologies**

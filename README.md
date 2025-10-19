# Discord Clone - Mesajlaşma Uygulaması

Discord benzeri, gerçek zamanlı mesajlaşma uygulaması. Kullanıcılar sunucular oluşturabilir, kanallar açabilir ve anlık mesajlaşma yapabilir.

## 🚀 Özellikler

- ✅ Kullanıcı kaydı ve girişi (kullanıcı adı + şifre)
- ✅ Sunucu oluşturma ve yönetimi
- ✅ Kanal (oda) oluşturma ve yönetimi
- ✅ Gerçek zamanlı mesajlaşma (Socket.io)
- ✅ Resim gönderme desteği (Cloudinary)
- ✅ Davet linki ile sunuculara katılma
- ✅ Admin yetkileri (kanal/mesaj silme, üye yönetimi)
- ✅ Modern ve responsive Discord benzeri arayüz

## 🛠️ Teknoloji Stack'i

### Backend
- **Node.js** & **Express** - REST API
- **MongoDB** & **Mongoose** - Veritabanı
- **Socket.io** - Gerçek zamanlı iletişim
- **JWT** - Authentication
- **Bcrypt** - Şifre hashleme
- **Cloudinary** - Resim depolama
- **Multer** - Dosya yükleme

### Frontend
- **React 18** & **Vite** - UI framework
- **TailwindCSS** - Styling
- **Framer Motion** - Animasyonlar
- **Socket.io Client** - WebSocket bağlantısı
- **Axios** - HTTP istekleri
- **React Router** - Routing
- **Lucide React** - İkonlar

## 📁 Proje Yapısı

```
discord-clone-app/
├── backend/
│   ├── config/          # Veritabanı ve Cloudinary ayarları
│   ├── models/          # Mongoose şemaları
│   ├── routes/          # API endpoint'leri
│   ├── middleware/      # Auth ve upload middleware
│   ├── utils/           # Yardımcı fonksiyonlar
│   ├── server.js        # Ana sunucu dosyası
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/         # API çağrıları
│   │   ├── components/  # React bileşenleri
│   │   ├── context/     # Context providers
│   │   ├── pages/       # Sayfa bileşenleri
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── README.md
```

## 🔧 Kurulum

### Gereksinimler

- Node.js (v16 veya üzeri)
- MongoDB (local veya MongoDB Atlas)
- Cloudinary hesabı (ücretsiz)

### 1. Projeyi İndirin

```bash
cd discord-clone-app
```

### 2. Backend Kurulumu

```bash
cd backend
npm install
```

#### Backend Ortam Değişkenleri

`.env` dosyası oluşturun (`.env.example` referans alabilirsiniz):

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/discord-clone
JWT_SECRET=your_super_secret_jwt_key_here
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
FRONTEND_URL=http://localhost:5173
```

**MongoDB Atlas Kullanımı:**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/discord-clone?retryWrites=true&w=majority
```

**Cloudinary Bilgilerinizi Alma:**
1. [Cloudinary](https://cloudinary.com/) hesabı oluşturun
2. Dashboard'dan Cloud Name, API Key ve API Secret değerlerini kopyalayın

### 3. Frontend Kurulumu

```bash
cd ../frontend
npm install
```

## ▶️ Uygulamayı Çalıştırma

### MongoDB'yi Başlatın

**Lokal MongoDB:**
```bash
mongod
```

**MongoDB Atlas:** URL'inizi `.env` dosyasına ekleyin.

### Backend'i Başlatın

```bash
cd backend
npm run dev
```

Backend `http://localhost:5000` adresinde çalışacaktır.

### Frontend'i Başlatın

Yeni bir terminal penceresi açın:

```bash
cd frontend
npm run dev
```

Frontend `http://localhost:5173` adresinde çalışacaktır.

## 📖 Kullanım

1. **Kayıt Olun:** `http://localhost:5173/register` adresine gidin
2. **Giriş Yapın:** Kullanıcı adı ve şifre ile giriş yapın
3. **Sunucu Oluşturun:** Sol taraftaki `+` butonuna tıklayarak yeni sunucu oluşturun
4. **Kanal Ekleyin:** Sunucu owner'ı olarak kanal ekleyebilirsiniz
5. **Mesajlaşın:** Kanallarda metin ve resim gönderin
6. **Davet Edin:** Sunucu ayarlarından davet kodunu kopyalayıp paylaşın

## 🔑 API Endpoint'leri

### Authentication
- `POST /api/auth/register` - Yeni kullanıcı kaydı
- `POST /api/auth/login` - Kullanıcı girişi

### Sunucular
- `GET /api/servers` - Tüm sunucuları listele
- `POST /api/servers` - Yeni sunucu oluştur
- `GET /api/servers/:id` - Belirli sunucuyu getir
- `POST /api/servers/join/:inviteCode` - Sunucuya katıl
- `DELETE /api/servers/:id` - Sunucuyu sil (owner)
- `DELETE /api/servers/:id/members/:userId` - Üyeyi at (owner)

### Kanallar
- `GET /api/channels/server/:serverId` - Sunucunun kanallarını listele
- `POST /api/channels` - Yeni kanal oluştur (owner)
- `DELETE /api/channels/:id` - Kanalı sil (owner)

### Mesajlar
- `GET /api/messages/channel/:channelId` - Kanaldaki mesajları getir
- `POST /api/messages` - Yeni mesaj gönder
- `DELETE /api/messages/:id` - Mesajı sil (sahibi veya server owner)

### Socket.io Events
- `join-channel` - Kanala katıl
- `leave-channel` - Kanaldan ayrıl
- `send-message` - Mesaj gönder
- `new-message` - Yeni mesaj bildirimi
- `delete-message` - Mesaj silme bildirimi
- `message-deleted` - Mesaj silindi bildirimi

## 🚀 Production Deployment

### Backend (Render)

1. [Render.com](https://render.com) hesabı oluşturun
2. "New Web Service" oluşturun
3. GitHub repository'nizi bağlayın
4. Build Command: `cd backend && npm install`
5. Start Command: `cd backend && npm start`
6. Environment variables ekleyin

### Frontend (Vercel)

1. [Vercel.com](https://vercel.com) hesabı oluşturun
2. "New Project" oluşturun
3. GitHub repository'nizi bağlayın
4. Root Directory: `frontend`
5. Environment Variables: `VITE_API_URL=https://your-backend-url.com/api`

### MongoDB Atlas

1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) hesabı oluşturun
2. Cluster oluşturun
3. Database user ve IP whitelist ayarlayın
4. Connection string'i `.env`'ye ekleyin

## 🧪 Test

```bash
# Backend testleri (ileride eklenebilir)
cd backend
npm test

# Frontend testleri (ileride eklenebilir)
cd frontend
npm test
```

## 📝 Geliştirme Notları

- Tüm şifreler bcrypt ile hashlenmiştir
- JWT token'lar 30 gün geçerlidir
- Resimler maksimum 5MB olabilir
- Socket.io bağlantıları otomatik reconnect yapar
- CORS ayarları production için güncellenmeli

## 🔐 Güvenlik

- Şifreler asla düz metin olarak saklanmaz
- JWT secret güçlü olmalı ve gizli tutulmalı
- MongoDB production'da authentication aktif olmalı
- Cloudinary API bilgileri güvenli saklanmalı
- HTTPS production'da zorunlu

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/AmazingFeature`)
3. Commit edin (`git commit -m 'Add some AmazingFeature'`)
4. Push edin (`git push origin feature/AmazingFeature`)
5. Pull Request açın

## 📄 Lisans

MIT License

## 👤 Geliştirici

Profesyonel Discord Clone Projesi

---

**Not:** Bu proje eğitim ve portföy amaçlıdır. Production kullanımı için ek güvenlik önlemleri alınmalıdır.

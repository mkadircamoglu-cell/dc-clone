# Production Deployment Guide

## Prerequisites
- MongoDB Atlas account with connection string
- Render.com account
- Vercel account
- GitHub account

## 1. MongoDB Atlas Setup
1. Create free cluster at https://www.mongodb.com/cloud/atlas
2. Create database user
3. Whitelist all IPs (0.0.0.0/0)
4. Get connection string: `mongodb+srv://<user>:<password>@cluster.xxxxx.mongodb.net/<dbname>`

## 2. Backend Deployment (Render)

### Steps:
1. Push code to GitHub
2. Go to https://render.com
3. Create new "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node

### Environment Variables (Add in Render):
```
PORT=5000
MONGODB_URI=<your-mongodb-atlas-connection-string>
JWT_SECRET=<strong-random-secret-key>
CLOUDINARY_CLOUD_NAME=dfof2untm
CLOUDINARY_API_KEY=824576955118875
CLOUDINARY_API_SECRET=xPIS4nltgxuqNWm8MBRiSp-dQnU
FRONTEND_URL=<your-vercel-frontend-url>
```

**Note**: After deployment, copy your Render backend URL (e.g., `https://your-app.onrender.com`)

## 3. Frontend Deployment (Vercel)

### Steps:
1. Go to https://vercel.com
2. Import your GitHub repository
3. Configure:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

### Environment Variables (Add in Vercel):
```
VITE_API_URL=<your-render-backend-url>/api
```

Example: `VITE_API_URL=https://your-app.onrender.com/api`

## 4. Update Backend FRONTEND_URL
After Vercel deployment:
1. Copy your Vercel URL (e.g., `https://your-app.vercel.app`)
2. Update `FRONTEND_URL` in Render environment variables
3. Restart Render service

## Important Notes
- Render free tier sleeps after 15 min inactivity (first request may be slow)
- MongoDB Atlas free tier: 512MB storage
- Update JWT_SECRET to a strong random string for production
- Cloudinary credentials are already configured

## Testing Production
1. Open your Vercel URL
2. Register/login
3. Test message sending
4. Test image upload
5. Test real-time features

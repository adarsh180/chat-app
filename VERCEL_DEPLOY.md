# Vercel Deployment Guide

## 🚀 Deploy to Vercel

### 1. Install Vercel CLI
```bash
npm i -g vercel
```

### 2. Login to Vercel
```bash
vercel login
```

### 3. Set Environment Variables
```bash
vercel env add DATABASE_URL
# Paste: mysql://3Eeb5HiwzTiCU3y.root:MTAuPj6GYvcHoVE6@gateway01.ap-northeast-1.prod.aws.tidbcloud.com:4000/test?sslaccept=strict

vercel env add JWT_SECRET
# Generate: openssl rand -hex 32

vercel env add NEXTAUTH_SECRET  
# Generate: openssl rand -hex 32

vercel env add NEXTAUTH_URL
# Your Vercel domain: https://your-app.vercel.app
```

### 4. Deploy
```bash
vercel --prod
```

## 🔧 Manual Setup

### 1. Connect GitHub
- Go to vercel.com
- Import your GitHub repository
- Configure build settings

### 2. Environment Variables
Add in Vercel dashboard:
- `DATABASE_URL`
- `JWT_SECRET` 
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`

### 3. Deploy
- Push to main branch
- Auto-deploys on Vercel

## ⚡ Vercel Optimizations

### Real-time Updates
- Uses Server-Sent Events (SSE) instead of WebSocket
- Compatible with Vercel's serverless functions
- 3-second polling for new messages

### Performance
- Edge functions for global distribution
- Automatic HTTPS
- CDN optimization
- Zero-config deployment

## 🌐 Access Your App
- **URL**: https://your-app.vercel.app
- **Custom Domain**: Configure in Vercel dashboard

## 📊 Monitoring
- View logs in Vercel dashboard
- Real-time analytics
- Performance insights
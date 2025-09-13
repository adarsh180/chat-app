# Secure Chat Application

A private, end-to-end encrypted chat application for two users with real-time messaging.

## Features

- **End-to-End Encryption**: All messages encrypted using Web Crypto API
- **Real-time Messaging**: WebSocket-based instant messaging
- **Dark Theme**: Modern dark UI optimized for privacy
- **Allowlist Security**: Only 2 specific users can register
- **TiDB Integration**: Cloud database with SSL security

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up database:
```bash
npx prisma db push
npm run seed
```

3. Start the application:
```bash
npm run dev
```

This will start:
- Next.js app on http://localhost:3000
- WebSocket server on port 3001

## User Credentials

- User 1: tiwariadarsh0704@gmail.com / Adarsh0704$$
- User 2: divyantiwari1804@gmail.com / Divyani180704$$

## Security Features

- Argon2id password hashing
- JWT authentication with secure cookies
- E2EE key generation and management
- SSL/TLS database connections
- No third-party analytics or tracking

## Architecture

- **Frontend**: Next.js 14 + React + TypeScript + Tailwind CSS
- **Backend**: Next.js API routes + WebSocket server
- **Database**: TiDB (MySQL-compatible) with Prisma ORM
- **Encryption**: Web Crypto API (ECDH + AES-GCM)
- **State Management**: Zustand

## Development

The application is structured for privacy-first development with:
- Client-side key generation
- Server-side encrypted message storage
- Real-time synchronization
- Responsive dark theme design
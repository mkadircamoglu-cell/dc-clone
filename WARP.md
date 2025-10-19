# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Overview

Discord-like real-time messaging application built with React/Vite frontend and Node.js/Express backend. Features server creation, channel management, real-time messaging via Socket.io, and image uploads via Cloudinary.

## Development Commands

### Initial Setup

```bash
# Backend setup
cd backend
npm install
# Create .env file (see Environment Variables section)

# Frontend setup
cd ../frontend
npm install
```

### Running the Application

```bash
# Start backend (from backend/)
npm run dev        # Development with nodemon auto-reload
npm start          # Production

# Start frontend (from frontend/)
npm run dev        # Development server on http://localhost:5173
npm run build      # Production build
npm run preview    # Preview production build
```

### Database

MongoDB must be running. Either:
- Local: `mongod`
- MongoDB Atlas: Set `MONGODB_URI` in backend/.env

## Environment Variables

### Backend (.env)

Required in `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/discord-clone
JWT_SECRET=<strong-secret-key>
CLOUDINARY_CLOUD_NAME=<cloudinary-cloud-name>
CLOUDINARY_API_KEY=<cloudinary-api-key>
CLOUDINARY_API_SECRET=<cloudinary-api-secret>
FRONTEND_URL=http://localhost:5173
```

### Frontend

Optional: `VITE_API_URL` (defaults to `http://localhost:5000/api`)

In development, Vite proxy configuration handles API requests (see `vite.config.js`).

## Architecture

### Authentication Flow

- **Registration/Login**: Username + password (bcrypt hashed) → JWT token (30-day expiry)
- **Token Storage**: localStorage stores both token and user object
- **Request Authorization**: Token sent via `Authorization: Bearer <token>` header
- **Middleware**: `protect` middleware in `backend/middleware/auth.js` validates JWT and attaches user to `req.user`
- **Frontend Auth**: `AuthContext` manages user state and axios default headers

### Real-time Communication (Socket.io)

**Backend** (`server.js`):
- Socket.io server attached to HTTP server with CORS configuration
- Room-based messaging: users join channel-specific rooms via `socket.join(channelId)`
- Events: `join-channel`, `leave-channel`, `send-message`, `delete-message`
- Messages broadcast to room: `io.to(channelId).emit('new-message', data)`

**Frontend** (`SocketContext.jsx`):
- Socket connection established when user authenticates
- Components (e.g., `ChatArea`) join/leave channel rooms on mount/unmount
- Real-time updates via event listeners: `new-message`, `message-deleted`

**Important**: Socket events use channel IDs as room identifiers. Always emit/join with the channel ID.

### Data Model Relationships

```
User (username, password)
  ↓ refs (owner, members[])
Server (name, owner, members[], inviteCode)
  ↓ refs (server)
Channel (name, server)
  ↓ refs (channel, author)
Message (content, imageUrl, channel, author)
```

**Key Relationships**:
- Server.owner → User: Single owner with admin privileges
- Server.members → [User]: Array of all server members (includes owner)
- Channel.server → Server: Channel belongs to one server
- Message.channel → Channel: Message posted in specific channel
- Message.author → User: User who sent message

**Pre-save Hooks**:
- Server: Automatically adds owner to members array on creation
- Message: Validates at least one of `content` or `imageUrl` exists

### Authorization Model

**Server Owner Permissions**:
- Create/delete channels in their server
- Delete any message in their server channels
- Remove members from server (cannot remove self)
- Delete entire server (cascades to channels)

**Regular Members**:
- Send messages in channels
- Delete own messages
- Leave server (not yet implemented)

**Permission Checks**: Most routes use `server.owner.toString() === req.user._id.toString()` comparison

### File Upload (Cloudinary)

- **Middleware**: `upload.js` uses Multer with memory storage
- **Upload Route**: POST `/api/messages` accepts multipart/form-data
- **Cloudinary Config**: `config/cloudinary.js` initializes with env variables
- **Frontend**: Creates FormData with `content`, `channelId`, and optional `image` file
- **Max Size**: 5MB (configured in Multer middleware)

### Frontend State Management

**Context Providers**:
- `AuthContext`: User authentication state, login/register/logout methods
- `SocketContext`: Socket.io connection management, initialized when user is authenticated

**Component Hierarchy**:
```
App → AuthProvider → SocketProvider → Routes
  → Home (ProtectedRoute)
      → ServerList (server selection)
      → ChannelList (channel selection)
      → ChatArea (messages + real-time)
```

**State Flow**:
1. Home loads servers → selects first server
2. Server selection triggers channel loading
3. Channel selection renders ChatArea
4. ChatArea joins Socket.io room and loads messages

### API Structure

Backend routes organized by resource:
- `/api/auth` - register, login
- `/api/servers` - CRUD servers, join via invite, member management
- `/api/channels` - CRUD channels (filtered by server)
- `/api/messages` - CRUD messages (filtered by channel), image upload

All protected routes require JWT token via `protect` middleware.

### Frontend API Client

`src/api/index.js` exports organized API methods:
- `serverApi`: getAll, getOne, create, delete, join, removeMember
- `channelApi`: getByServer, create, delete
- `messageApi`: getByChannel, send (multipart), delete

Axios defaults configured in `AuthContext` when token changes.

### Styling

TailwindCSS with custom Discord color palette in `tailwind.config.js`:
- Background layers: darkest (#36393f) → darker (#2f3136) → dark (#202225)
- Accent: blue (#5865f2), green (#3ba55d), red (#ed4245)
- Text: white, lightGray (#b9bbbe)

Framer Motion used for animations (message appear/disappear, transitions).

## Key Development Notes

### Invite System
- Each server has unique UUID `inviteCode` generated on creation
- Join via POST `/api/servers/join/:inviteCode`
- No expiry or usage limits implemented

### Default Channel
- Server creation automatically creates "genel" (general) channel
- Implemented in POST `/api/servers` route

### Validation Rules
- Username: 3-30 chars, unique, required
- Password: min 6 chars, required
- Server name: max 50 chars, required
- Channel name: max 50 chars, required
- Message content: max 2000 chars (optional if image present)

### Language
Application uses Turkish for user-facing messages, logs, and variable names in some areas.

### CORS Configuration
Backend CORS and Socket.io CORS both use `FRONTEND_URL` env variable. Update for production deployment.

### Token Lifecycle
JWT tokens expire after 30 days (configured in `utils/generateToken.js`). No refresh token mechanism implemented.

### Socket Connection Lifecycle
Socket connects when token exists, disconnects on logout. Connection includes token in auth payload for potential backend validation (not currently used).

### Testing
No test suites currently implemented. Future testing should consider:
- Socket.io event flows
- Authorization checks (owner vs member)
- Cascade deletions (server → channels → messages)
- Image upload/storage

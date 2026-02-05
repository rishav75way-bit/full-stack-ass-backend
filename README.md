# WikiHub - Backend API

RESTful API backend for WikiHub, a collaborative team wiki platform with real-time features, built with Node.js, Express, TypeScript, and MongoDB.

## Tech Stack

- **Node.js + Express** with TypeScript
- **MongoDB + Mongoose** - Database
- **Socket.IO** - Real-time WebSocket communication
- **JWT** - Authentication
- **Zod** - Request validation
- **Bcrypt** - Password hashing
- **Nodemailer** - Email sending
- **Multer** - File uploads

## Features

- 🔐 **Authentication** - JWT-based auth with refresh tokens
- 📧 **Email Verification** - Secure email verification flow
- 👥 **Multi-tenant Workspaces** - Complete workspace management
- 🔒 **Role-Based Access Control** - Owner, Editor, Viewer roles
- 📁 **Hierarchical Folders** - Nested folder structure
- 📝 **Page Management** - CRUD with draft/published status
- 🕐 **Version Control** - Automatic versioning with comparison
- 💬 **Comments System** - Threaded comments on pages
- 📎 **File Attachments** - Upload and manage files
- ⭐ **Favorites & History** - User-specific tracking
- 🔍 **Full-Text Search** - Search across pages
- 🔔 **Activity Feed** - Workspace activity tracking
- ⚡ **Real-Time Updates** - WebSocket-based collaboration

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- SMTP server for emails

### Installation

```bash
# Install dependencies
npm install

# Create .env file
cat > .env << EOF
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_ACCESS_SECRET=your_access_secret_min_32_chars
JWT_REFRESH_SECRET=your_refresh_secret_min_32_chars
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EOF

# Start development server
npm run dev
```

The API will be available at `http://localhost:5000`

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/app/
├── common/
│   ├── config/
│   │   ├── db.ts              # MongoDB connection
│   │   ├── env.ts             # Environment variables
│   │   └── mail.ts            # Email configuration
│   ├── constants/
│   │   └── cookies.ts         # Cookie names
│   ├── helpers/
│   │   ├── AppError.ts        # Custom error class
│   │   ├── crypto.ts          # Hashing utilities
│   │   ├── jwt.ts             # JWT utilities
│   │   └── sendMail.ts        # Email sending
│   ├── middlewares/
│   │   ├── auth.middleware.ts # JWT authentication
│   │   ├── error.middleware.ts# Error handling
│   │   ├── upload.middleware.ts# File upload
│   │   └── validate.middleware.ts# Zod validation
│   └── sockets/
│       └── index.ts           # Socket.IO setup
├── features/
│   ├── activity/              # Activity tracking
│   ├── attachment/            # File attachments
│   ├── auth/                  # Authentication
│   ├── comment/               # Comments system
│   ├── favorite/              # Favorites
│   ├── folder/                # Folder management
│   ├── page/                  # Page CRUD
│   ├── recentlyViewed/        # Recently viewed tracking
│   ├── search/                # Search functionality
│   ├── user/                  # User management
│   ├── version/               # Version control
│   └── workspace/             # Workspace management
│       ├── workspace.schema.ts
│       ├── workspace.service.ts
│       ├── workspace.controller.ts
│       ├── workspace.routes.ts
│       ├── workspace.validators.ts
│       ├── invitation.schema.ts
│       ├── invitation.service.ts
│       └── invitation.controller.ts
├── router/
│   └── index.ts               # Main router
└── server.ts                  # Application entry point
```

## Environment Variables

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/wikihub
JWT_ACCESS_SECRET=your_secret_min_32_characters
JWT_REFRESH_SECRET=your_secret_min_32_characters
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

## API Endpoints

All endpoints are prefixed with `/api`

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/verify-email` - Verify email with token
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout user

### Workspaces
- `POST /workspaces` - Create workspace
- `GET /workspaces` - Get user's workspaces
- `GET /workspaces/:id` - Get workspace by ID
- `PATCH /workspaces/:id` - Update workspace
- `DELETE /workspaces/:id` - Delete workspace
- `GET /workspaces/:id/members` - Get workspace members
- `POST /workspaces/:id/invitations` - Invite member
- `GET /workspaces/:id/invitations` - Get pending invitations
- `PATCH /workspaces/:id/members/:membershipId` - Update member role
- `DELETE /workspaces/:id/members/:membershipId` - Remove member

### Folders
- `POST /w/:workspaceId/folders` - Create folder
- `GET /w/:workspaceId/folders` - Get all folders
- `GET /w/:workspaceId/folders/tree` - Get folder tree structure
- `GET /w/:workspaceId/folders/:folderId` - Get folder by ID
- `PATCH /w/:workspaceId/folders/:folderId` - Update folder
- `DELETE /w/:workspaceId/folders/:folderId` - Delete folder

### Pages
- `POST /w/:workspaceId/pages` - Create page
- `GET /w/:workspaceId/pages` - Get all pages
- `GET /w/:workspaceId/pages/:pageId` - Get page by ID
- `PATCH /w/:workspaceId/pages/:pageId` - Update page
- `POST /w/:workspaceId/pages/:pageId/publish` - Publish page
- `POST /w/:workspaceId/pages/:pageId/unpublish` - Unpublish page
- `DELETE /w/:workspaceId/pages/:pageId` - Delete page
- `PATCH /w/:workspaceId/pages/:pageId/permissions` - Update page permissions

### Versions
- `GET /w/:workspaceId/pages/:pageId/versions` - Get all versions
- `GET /w/:workspaceId/pages/:pageId/versions/:number` - Get specific version
- `GET /w/:workspaceId/pages/:pageId/versions/compare?from=1&to=2` - Compare versions

### Comments
- `POST /w/:workspaceId/pages/:pageId/comments` - Add comment
- `GET /w/:workspaceId/pages/:pageId/comments` - Get all comments
- `PATCH /w/:workspaceId/pages/:pageId/comments/:commentId` - Update comment
- `DELETE /w/:workspaceId/pages/:pageId/comments/:commentId` - Delete comment

### Attachments
- `POST /w/:workspaceId/pages/:pageId/attachments` - Upload attachment (multipart/form-data)
- `GET /w/:workspaceId/pages/:pageId/attachments` - Get all attachments
- `GET /w/:workspaceId/pages/:pageId/attachments/:attachmentId` - Download attachment
- `DELETE /w/:workspaceId/pages/:pageId/attachments/:attachmentId` - Delete attachment

### Favorites & Recently Viewed
- `POST /w/:workspaceId/favorites/:pageId` - Add page to favorites
- `DELETE /w/:workspaceId/favorites/:pageId` - Remove from favorites
- `GET /w/:workspaceId/favorites` - Get user's favorites
- `POST /w/:workspaceId/pages/:pageId/view` - Track page view
- `GET /w/:workspaceId/recently-viewed` - Get recently viewed pages

### Search & Activity
- `GET /w/:workspaceId/search?q=query` - Search pages by title/content
- `GET /w/:workspaceId/activities` - Get workspace activity feed

## WebSocket Events

### Client → Server
- `join_workspace` - Join workspace room
- `leave_workspace` - Leave workspace room
- `join_page` - Join page room
- `leave_page` - Leave page room
- `user_editing` - Broadcast editing status
- `user_stopped_editing` - Broadcast stopped editing

### Server → Client
- `page_updated` - Page content updated
- `page_published` - Page published
- `comment_added` - New comment added
- `activity_created` - New activity
- `user_editing` - User started editing
- `user_stopped_editing` - User stopped editing
- `error` - Error occurred

## Permission Levels

- **VIEWER** - Read published pages, add comments, view versions, download attachments
- **EDITOR** - All viewer permissions + create/edit/publish pages, upload attachments
- **OWNER** - All permissions + manage workspace, invite/manage members

## Data Models

### User
```typescript
{
  email: string
  firstName: string
  lastName: string
  passwordHash: string
  isEmailVerified: boolean
  refreshTokens: RefreshToken[]
}
```

### Workspace
```typescript
{
  name: string
  createdBy: ObjectId
}
```

### Membership
```typescript
{
  workspaceId: ObjectId
  userId: ObjectId
  role: 'OWNER' | 'EDITOR' | 'VIEWER'
}
```

### Page
```typescript
{
  workspaceId: ObjectId
  folderId?: ObjectId
  title: string
  contentMarkdown: string
  status: 'DRAFT' | 'PUBLISHED'
  publishedAt?: Date
  createdBy: ObjectId
  updatedBy: ObjectId
}
```

## Development

```bash
# Development mode with auto-reload
npm run dev

# Build TypeScript
npm run build

# Production mode
npm start
```

## Testing

Use tools like Postman or Thunder Client to test the API endpoints. Make sure to:
1. Register a user and verify email
2. Login to get access token
3. Include `Authorization: Bearer <token>` header in requests
4. Create a workspace before testing workspace-scoped endpoints



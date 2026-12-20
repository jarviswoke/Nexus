# Nexus: Real-Time Chat App

A full-stack, real-time one-to-one chat application built with the MERN stack and Socket.IO. Users can sign up, log in, see who is online, exchange text and image messages, and customize the interface with 30+ themes.

**Live demo:** https://nexus-kpto.onrender.com
> Hosted on Render's free tier, so the first load after inactivity can take around 50 seconds while the server wakes up.

## Screenshots

| Sign up | Chat |
|---------|------|
| ![Sign up](docs/screenshots/interface.png) | ![Chat](docs/screenshots/chat.png) |

| Profile | Themes |
|---------|--------|
| ![Profile](docs/screenshots/Profile.png) | ![Themes](docs/screenshots/theme.png) |

---

## Features

- **Authentication:** sign up, log in and log out with JWT stored in an httpOnly cookie, bcrypt password hashing, and protected routes on both frontend and backend
- **Real-time messaging:** messages are delivered instantly to the receiver through Socket.IO
- **Online presence:** live online/offline status with a green dot in the contacts list
- **Image sharing:** send images in chats, uploaded to Cloudinary
- **Profile pictures:** upload and update your avatar
- **30+ themes:** switch themes from the Settings page (DaisyUI); your choice is remembered
- **Responsive UI:** works on desktop and mobile, with loading skeletons and toast notifications

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React, Vite, Zustand, React Router, Axios, Tailwind CSS, DaisyUI, React Hot Toast, Lucide Icons |
| Backend | Node.js, Express 5, Socket.IO, Mongoose, JSON Web Tokens, bcrypt, cookie-parser, cors |
| Database | MongoDB Atlas |
| Media | Cloudinary |
| Deployment | Render (backend serves the built frontend) |

## Project Structure

```
Nexus/
├── backend/
│   ├── src/
│   │   ├── index.js              # app setup, middleware, routes, static serving in production
│   │   ├── controllers/          # authCtrl.js, messageCtrl.js
│   │   ├── lib/                  # db.js, socket.js, cloudinary.js, utils.js (JWT cookie)
│   │   ├── middlewares/          # auth_middleware.js (protectedRoute)
│   │   ├── models/               # user_model.js, message_model.js
│   │   ├── routes/               # authroute.js, messageRoute.js
│   │   └── seeds/                # user_seed.js (optional test users)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar, Sidebar, ChatContainer, ChatHeader, MessageInput, skeletons
│   │   ├── pages/                # Home, Login, SignUp, Profile, Settings
│   │   ├── store/                # useAuthStore, useChatStore, useThemeStore (Zustand)
│   │   ├── lib/                  # axios.js, utils.js
│   │   └── constants/            # theme list
│   └── package.json
├── docs/                         # day-by-day learning notes
└── README.md
```

## How It Works

**Authentication flow**
1. On signup or login the server signs a JWT (`{ userId }`, valid 7 days) and sends it in an httpOnly cookie, so JavaScript in the page cannot read it.
2. The browser sends the cookie automatically (`withCredentials: true`).
3. The `protectedRoute` middleware verifies the token, loads the user (without the password) and puts it on `req.user`.
4. On page load the frontend calls `GET /api/auth/check` to restore the session.

**Real-time flow**
1. After login the client connects to Socket.IO with its `userId`.
2. The server keeps a `userId -> socketId` map and emits `getOnlineUsers` to everyone whenever someone connects or disconnects.
3. When a message is saved, the server looks up the receiver's socket and emits `newMessage` to them. If they are offline, the message is simply loaded from the database next time they open the chat.

```
React component -> Zustand action -> Axios -> Express route
   -> protectedRoute (JWT -> req.user) -> controller -> Mongoose -> MongoDB Atlas
                                              \-> Socket.IO emit -> receiver's browser
```

## API Reference

All `/api/messages` routes and the profile/check routes require the `jwt` cookie.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/logout` | Log out (clears the cookie) |
| PUT | `/api/auth/update-profile` | Update profile picture |
| GET | `/api/auth/check` | Get the logged-in user |
| GET | `/api/messages/users` | List users for the sidebar |
| GET | `/api/messages/:id` | Get the conversation with user `:id` |
| POST | `/api/messages/send/:id` | Send a text and/or image message to user `:id` |

**Socket events**

| Event | Direction | Payload |
|-------|-----------|---------|
| `getOnlineUsers` | server -> clients | array of online user ids |
| `newMessage` | server -> receiver | the saved message |

## Data Models

**User:** `email` (unique), `fullName`, `password` (hashed), `profilePic`, timestamps

**Message:** `senderId`, `receiverId`, `text`, `image`, timestamps

## Getting Started (Local)

**Prerequisites:** Node.js 18+, a MongoDB Atlas cluster (or a local MongoDB), and a free Cloudinary account.

1. **Clone the repository**
   ```bash
   git clone https://github.com/jarviswoke/Nexus.git
   cd Nexus
   ```

2. **Set up the backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env     # on Windows: copy .env.example .env
   ```
   Fill in `.env` (see below), then:
   ```bash
   npm run dev
   ```
   You should see `server is running on PORT 5001` and `MongoDB connected`.

3. **Set up the frontend** (in a second terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open **http://localhost:5173**.

4. *(Optional)* Seed test users: `node src/seeds/user_seed.js` from the `backend` folder.

### Environment Variables (`backend/.env`)

```env
PORT=5001
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/Chat-App?retryWrites=true&w=majority
JWT_SECRET=a_long_random_string
NODE_ENV=development
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

> Never commit `.env`. Only `.env.example`, which holds placeholder values, is tracked.

## Deployment (Render)

The backend serves the built frontend in production, so the whole app runs as a single web service on one origin.

- **Build command:** `npm install --prefix backend && npm install --prefix frontend && npm run build --prefix frontend`
- **Start command:** `npm start --prefix backend`
- **Environment variables:** all the variables above, with `NODE_ENV=production`
- **MongoDB Atlas:** allow Render's access in Network Access (`0.0.0.0/0` for a hobby project)

## Security Notes

- Passwords are hashed with bcrypt and never returned by the API
- JWT lives in an httpOnly, `sameSite=strict` cookie (and `secure` outside development)
- Protected routes verify the token and load the user from the database on each request
- CORS is restricted to the app origin with credentials enabled
- Secrets are kept in environment variables and out of version control

## Roadmap

- [ ] Verify the JWT in the Socket.IO handshake (instead of trusting `userId` in the query string)
- [ ] Unsend / delete message, edit message
- [ ] View-once images
- [ ] Conversation-based sidebar with username search (instead of listing every user)
- [ ] Unread counts, last-message preview, typing indicator, seen ticks
- [ ] Message pagination
- [ ] Rate limiting, input validation and `helmet` on the API
- [ ] Group chats
- [ ] Automated tests

## What I Learned

Building Nexus covered cookie-based JWT authentication, global state with Zustand, WebSocket user mapping, image upload pipelines, Express 5 differences (for example named wildcard routes), MongoDB Atlas networking, and deploying a full-stack app on a single origin. Day-by-day notes are in the [`docs/`](docs) folder.

## Acknowledgements

Nexus started from a full-stack chat. Starting from that base, I debugged and fixed the app (message model and controller bugs, state store mismatches, port and CORS configuration), completed the Socket.IO online presence and live message delivery, configured it for production (single-origin serving, environment variables, Express 5 routing), and deployed it to Render with MongoDB Atlas. My notes are in the [`docs/`](docs) folder.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Author

**Sachi Gadkari**, B.Tech IT student at IIIT Vadodara
GitHub: [@jarviswoke](https://github.com/jarviswoke)
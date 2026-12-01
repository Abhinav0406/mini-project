v# Coding Style Guide — From This Codebase

Use this when building **JewelGenie** (`jewelgenie.app`).
This project is human-written React + Express. Keep that same feel: simple, direct, no over-engineering.

**JewelGenie DB = Supabase** (not MongoDB). Same coding style — only the data layer changes.

---

## Stack We Use

### Frontend
- **React** (Vite)
- **react-router-dom** for pages
- **axios** for API calls
- Plain **JSX** — no TypeScript
- No UI library (no MUI, no Tailwind, no Chakra)
- No state library (no Redux, Zustand, Context unless really needed)
- Styling: plain CSS files (`App.css`, `index.css`) or inline when small

### Backend
- **Node.js + Express**
- **Supabase** as the database (`@supabase/supabase-js`)
- **bcrypt** for password hashing
- **jsonwebtoken** for auth (we own auth — not Supabase Auth)
- **cors** + **dotenv**
- CommonJS (`require` / `module.exports`) — not ES modules on backend

> This codebase used Mongo + Mongoose. For JewelGenie we keep the same structure, but replace mongoose with Supabase table queries.

---

## Folder Structure

```
jewelgenie/
├── frontend/
│   ├── src/
│   │   ├── pages/          # Login.jsx, Register.jsx, Home.jsx, etc.
│   │   ├── components/     # small reusable pieces if needed
│   │   ├── App.jsx         # routes only
│   │   ├── main.jsx        # entry
│   │   ├── App.css
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── backend/
    ├── server.js           # start server
    ├── app/
    │   └── app.js          # express setup, middleware, mount routes
    ├── controllers/
    │   └── user.controller.js
    ├── routers/
    │   └── user.router.js
    ├── middleware/
    │   └── user.middleware.js
    ├── db/
    │   └── supabase.js     # supabase client (replaces mongo db.js + model)
    ├── .env
    └── package.json
```

No `model/` folder — tables live in Supabase dashboard. Controllers talk to Supabase directly.

Keep file names like: `user.controller.js`, `user.router.js`, `user.middleware.js`.

---

## How Frontend Is Written

### Components
- Functional components only
- `useState` for local state
- Named function, default export at bottom
- No PropTypes, no TypeScript interfaces

```jsx
import { useState } from 'react'
import axios from 'axios'

function Login(){
const [userName,setUsername] = useState("")
const [password,setPassword] = useState("")

async function handleLogin(){
    try{
        const res = await axios.post("http://localhost:3000/api/auth/login",
            {
                username:userName,
                password:password
            }
        )
        localStorage.setItem("token",res.data.token);
        console.log("token saved successfully")
    }
    catch(err){
        console.log(err)
    }
}
return(
    <div>
        <h1>Login</h1>
        <input
            type="text"
            placeholder="enter Username"
            value={userName}
            onChange={(e)=> setUsername(e.target.value)}/>
        <input
            type="password"
            placeholder="enter password"
            value={password}
            onChange={(e)=> setPassword(e.target.value)}
            />
        <button onClick={handleLogin}>Login</button>
    </div>
)
}

export default Login
```

### Rules for React pages
1. One page = one file in `pages/`
2. Handlers as `async function handleX()` inside the component
3. API calls with axios directly in the handler (no separate api service layer unless it grows a lot)
4. Save JWT with `localStorage.setItem("token", ...)`
5. Errors → `console.log(err)` for now, simple try/catch
6. Forms = plain `<input>` + `<button onClick={...}>` — no form libs
7. Keep JSX flat and readable — no fancy abstractions
8. Routing in `App.jsx` with `BrowserRouter`, `Routes`, `Route`

### App.jsx pattern
```jsx
import { Routes, Route, BrowserRouter } from 'react-router-dom'
import Register from "./pages/Register";
import Login from "./pages/Login"

function App() {
    return (
       <BrowserRouter>
          <Routes>
             <Route path="/login" element={<Login />} />
             <Route path="/register" element={<Register />} />
          </Routes>
       </BrowserRouter>
    );
}

export default App;
```

---

## How Backend Is Written

### server.js — boot only
```js
const app = require('./app/app')
require('dotenv').config();

app.listen(process.env.PORT,()=>{
    console.log('server is running in port 3000')
})
```

(No mongoose connect needed — Supabase client is ready when you create it.)

### app/app.js — wire middleware + routes
```js
const express = require('express')
const app = express()
const cors = require('cors')
const Router = require('../routers/user.router')

app.use(express.json())
app.use(cors())
app.use('/api/auth/', Router)

module.exports = app
```

### db/supabase.js — one shared client
```js
const { createClient } = require('@supabase/supabase-js')
require('dotenv').config()

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
)

module.exports = supabase
```

Use the **service role key** on the backend only. Never put it in the frontend.

### Controllers — business logic (Supabase queries here)
- Named async functions: `register`, `login`, `profile`
- Destructure `req.body`
- Return JSON like `{ mes: "..." }`
- Export as object: `module.exports = { register, login, profile }`

```js
const supabase = require('../db/supabase')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

async function register(req,res){
    const {username,password,email} = req.body
    const secert = await bcrypt.hash(password,10)

    const { data, error } = await supabase
        .from('users')
        .insert([{ username:username, email:email, password:secert }])
        .select()

    if(error){
        return res.status(400).json({
            mes:error.message
        })
    }

    res.status(200).json({
        mes:"registration successful"
    })
}

async function login(req,res){
    const {username,password} = req.body

    const { data:result, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .single()

    if(error || !result){
        return res.status(404).json({
            mes:'user not found'
        })
    }

    const isMatch = await bcrypt.compare(password, result.password)
    if(!isMatch){
        return res.status(400).json({
            mes:'incorrect password'
        })
    }

    const token = jwt.sign(
        { id:result.id, username:result.username },
        process.env.JWT_SECRET,
        { expiresIn:'1d' }
    )

    return res.status(200).json({
        mes:"successfully login",
        token
    })
}

function profile(req,res){
    res.status(200).json({
        mes:"welcome to dashboard",
        user:req.user
    })
}

module.exports = { register, login, profile }
```

### Mongo → Supabase cheat sheet (same style)

| Old (Mongo) | New (Supabase) |
|---|---|
| `User.create({...})` | `supabase.from('users').insert([{...}]).select()` |
| `User.findOne({ username })` | `supabase.from('users').select('*').eq('username', username).single()` |
| `User.findById(id)` | `supabase.from('users').select('*').eq('id', id).single()` |
| `User.find()` | `supabase.from('users').select('*')` |
| `User.findByIdAndUpdate(...)` | `supabase.from('users').update({...}).eq('id', id).select()` |
| `User.findByIdAndDelete(id)` | `supabase.from('users').delete().eq('id', id)` |

Always check `error` from Supabase and return `{ mes: error.message }` when something fails.

### Routers — thin, just map paths
```js
Router.post('/register', auth.register)
Router.post('/login', auth.login)
Router.get('/profile', authMiddleware, auth.profile)
```

### Middleware — JWT check (unchanged)
- Read `req.headers.authorization`
- Split Bearer token
- `jwt.verify` → put user on `req.user` → `next()`

```js
const jwt = require('jsonwebtoken')

function authmiddleware(req,res,next){
    const authHeader = req.headers.authorization

    if(!authHeader){
        return res.status(401).json({
            mes:"token not found"
        })
    }
    const token = authHeader.split(" ")[1]

    try{
        const decode = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decode;
        next();
    }
    catch(err){
        console.log(err)
        return res.status(401).json({
            mes:"invalid token"
        })
    }
}

module.exports = authmiddleware
```

### Supabase tables (create in dashboard / SQL)
No mongoose schema file. Create tables in Supabase:

```sql
create table users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  email text unique not null,
  password text not null,
  created_at timestamptz default now()
);
```

Later for JewelGenie products, etc. — same idea: make a table, then query it from a controller.

---

## Naming Style

| Thing | Style | Example |
|--------|--------|---------|
| Files | lowercase + dot domain | `user.controller.js` |
| React components | PascalCase | `Login`, `Register` |
| Functions | camelCase | `handleLogin`, `register` |
| State vars | camelCase | `userName`, `password` |
| API messages key | short `mes` | `{ mes: "successfully login" }` |
| Env vars | UPPER_SNAKE | `PORT`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `JWT_SECRET` |
| Routes | `/api/auth/...` | `/api/auth/login` |
| Tables | lowercase plural | `users`, `products` |

---

## .env (backend)

```
PORT=3000
JWT_SECRET=your_jwt_secret
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_KEY=your_service_role_key
```

---

## Response Shape (keep consistent)

```js
// success
res.status(200).json({ mes: "successfully login", token })

// errors
res.status(404).json({ mes: "user not found" })
res.status(400).json({ mes: "incorrect password" })
res.status(401).json({ mes: "token not found" })
```

---

## Auth Flow (JewelGenie with Supabase)

1. Register → hash password with bcrypt → `supabase.from('users').insert(...)`
2. Login → `select` user by username → bcrypt.compare → jwt.sign → return token
3. Frontend stores token in `localStorage`
4. Protected routes → middleware reads `Authorization: Bearer <token>`
5. Profile / dashboard uses decoded `req.user`

We do **not** use Supabase Auth for login/signup. Supabase is just the DB. Auth stays bcrypt + jwt like this codebase.

---

## What NOT To Do (this style avoids these)

- No TypeScript
- No Redux / heavy global state
- No form libraries (Formik, React Hook Form) unless forms get huge
- No UI component libraries by default
- No mongoose / MongoDB on JewelGenie
- No Supabase Auth (unless you later decide to switch — default is our own jwt)
- No putting `SUPABASE_SERVICE_KEY` in the frontend
- No service/repository layers — controller talks to supabase directly
- No fancy class components
- No over-commenting — let the code stay clear and short
- No over-abstracting — write the thing where you need it first
- Don’t invent folders you don’t need yet

---

## Human-Written Feel (important)

This codebase looks handwritten on purpose:

- Slightly uneven spacing is fine
- Mix of single quotes and double quotes is fine
- Prefer short, obvious code over “clean architecture”
- `console.log` while building is normal
- Fix and improve step by step — don’t rewrite everything at once
- One feature at a time: register → login → profile → next feature

---

## JewelGenie — How To Apply This

```
jewelgenie/
├── frontend/     # React + Vite + axios + react-router-dom
└── backend/      # Express + Supabase + bcrypt + jwt
```

Suggested first pages/routes:
- `/` home
- `/login`
- `/register`
- `/dashboard` (protected)
- feature pages after auth works (try-on, catalog, etc.)

Backend first auth routes:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET  /api/auth/profile` (middleware protected)

Then add JewelGenie features the same way:
- table in Supabase → `product.controller.js` → `product.router.js`
- no model files

---

## Quick Checklist Before Writing Any New File

1. Does it fit the folder above?
2. Is it a simple function + default/module export?
3. Frontend = axios + useState? Backend = express + supabase?
4. Is the response using `{ mes: "..." }`?
5. Are you checking Supabase `error` and returning a simple message?
6. Would a junior human write it this simply? If not, simplify.

**Write simple. Ship working. Keep the human style. Supabase for DB.**

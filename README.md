# SafeSchool.AI 🛡️

**SafeSchool.AI** — ბულინგის პრევენციის ვებ-პლატფორმა სკოლის მოსწავლეებისთვის. მომხმარებელს შეუძლია ბულინგის შემთხვევის შესახებ შეტყობინების გაგზავნა ანონიმურად ან საკუთარი სახელით, თავისი რეპორტების მართვა და Google Gemini-ზე დაფუძნებულ AI მრჩეველთან საუბარი.

GEOLAB-ის საფინალო პროექტი — სრული სტეკის აპლიკაცია (React + Express + MongoDB + Gemini AI).

## ბმულები

- 🌐 ცოცხალი აპლიკაცია (Render Static Site): https://afeschool-ai-web.onrender.com
- ⚙️ API (Render Web Service): https://safeschool-ai-8xuz.onrender.com
- 💻 GitHub: https://github.com/nikatoro2011-png/safeschool.ai

## ფუნქციონალი

- რეგისტრაცია / შესვლა / გასვლა — **bcrypt** ჰეშირება + **JWT** ავტორიზაცია
- დაცული გვერდი „ჩემი რეპორტები" (`ProtectedRoute` — ავტორიზაციის გარეშე გადამისამართება `/login`-ზე)
- ბულინგის შესახებ შეტყობინების გაგზავნა:
  - **ანონიმურად** — არ უკავშირდება ანგარიშს (`user: null`)
  - **სახელით** — ავტორიზებული მომხმარებლის რეპორტი მის ანგარიშზე ინახება
- „ჩემი რეპორტები": სია, სტატუსები (მოლოდინში / განხილვაში / მოგვარებული), რედაქტირება, წაშლა
- ადმინისტრატორი: ყველა რეპორტის ნახვა და სტატუსის შეცვლა
- **AI მრჩეველი (Google Gemini API)** — მხოლოდ სერვერიდან, გასაღები `.env`-ში
- ვალიდაცია და შეცდომების დამუშავება ორივე მხარეს
- Loading / Error / Empty / Success მდგომარეობები
- რესპონსიული დიზაინი (მობილური მენიუთი)
- 🌙 ღია / ბნელი თემა (`ThemeToggle`, არჩევანი ინახება `localStorage`-ში)
- 🌐 4 ენა: ქართული, English, Русский, Español (`LanguageContext`, `i18n/translations.js`)
- TBC-ის ლოგო ფუტერში → [TBC Education](https://www.tbceducation.ge/)

## ტექნოლოგიები

| ფენა | ტექნოლოგია |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, Lucide Icons |
| Backend | Node.js, Express 5 |
| მონაცემთა ბაზა | MongoDB Atlas, Mongoose |
| ავტორიზაცია | bcryptjs, JSON Web Token (JWT) |
| AI | Google Gemini API (`gemini-3.5-flash-lite` + fallback მოდელები) |
| დეპლოი | Render — Static Site (client) + Web Service (server), MongoDB Atlas (database) |

## პროექტის სტრუქტურა

```
Final Project/
├── client/                          # React (Vite) ფრონტ-ენდი
│   ├── public/tbc-logo.svg
│   ├── vercel.json                  # SPA rewrite (Vercel-ისთვის, სურვილისამებრ)
│   └── src/
│       ├── api/axios.js             # Axios ინსტანსი (Bearer ტოკენი, VITE_API_URL)
│       ├── components/ProtectedRoute.jsx
│       ├── components/LanguageSwitcher.jsx  # 🌐 ენის ამრჩევი
│       ├── context/AuthContext.jsx
│       ├── context/LanguageContext.jsx      # ენის state + t() ფუნქცია
│       ├── i18n/translations.js     # 4 ენის თარგმანები (ka / en / ru / es)
│       ├── pages/AiAdvisor.jsx      # AI მრჩეველი (ჩატი)
│       ├── pages/Login.jsx
│       ├── pages/MyReports.jsx      # ჩემი რეპორტები (დაცული)
│       ├── pages/Report.jsx         # შეტყობინების ფორმა
│       ├── ThemeToggle.jsx          # 🌙 თემის გადამრთველი
│       ├── dark.css                 # ბნელი თემის სტილები (html[data-theme="dark"])
│       └── App.jsx                  # მთავარი გვერდი + მარშრუტიზაცია
└── server/                          # Express REST API
    ├── middleware/authMiddleware.js # protect, optionalAuth, adminOnly
    ├── models/User.js, Report.js
    ├── routes/authRoutes.js, reportRoutes.js, aiRoutes.js
    ├── services/geminiService.js
    └── server.js
```

## გაშვება ლოკალურად

### მოთხოვნები

- Node.js 18+
- MongoDB Atlas ანგარიში (ან ლოკალური MongoDB)

### 1. სერვერი

```bash
cd server
npm install
```

შექმენი `server/.env` (ნიმუში — `server/.env.example`):

```env
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/safeschool
JWT_SECRET=random_long_secret
GEMINI_API_KEY=your_google_ai_studio_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

```bash
npm run dev      # http://localhost:5000
```

### 2. კლიენტი

```bash
cd client
npm install
npm run dev      # http://localhost:5173
```

სურვილისამებრ `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

თუ არ ჩაწერ, ნაგულისხმევად გამოიყენება `http://localhost:5000/api`.

## დეპლოი (Render)

| | Frontend — Static Site | Backend — Web Service |
|---|---|---|
| Root Directory | `client` | `server` |
| Build Command | `npm install && npm run build` | `npm install` |
| Start / Publish | `dist` | `node server.js` |
| ცვლადები | `VITE_API_URL=https://safeschool-ai-8xuz.onrender.com/api` | `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL` |

- **SPA rewrite** (Static Site → Settings → Redirects/Rewrites): `/*` → `/index.html`, Action: `Rewrite` — რომ `/report`, `/login`, `/ai-advisor`, `/my-reports` გვერდის განახლებაზეც იხსნას.
- `VITE_API_URL` იწერება ბილდის დროს — ცვლადის შეცვლის შემდეგ საჭიროა ხელახალი დეპლოი (Manual Deploy).
- CORS სერვერზე ღიაა (`cors()`), ავტორიზაცია JWT-ით მიდის `Authorization: Bearer` header-ით, ამიტომ სხვა დომენიდან მუშაობს.

## მონაცემთა ბაზის სქემა (MongoDB / Mongoose)

ბაზა: `safeschool` (MongoDB Atlas). კოლექციები: **`users`** და **`reports`**.

### `users` — მოდელი `User` (`server/models/User.js`)

| ველი | ტიპი | მოთხოვნები | აღწერა |
|---|---|---|---|
| `name` | String | `required`, `trim` | მომხმარებლის სახელი |
| `email` | String | `required`, `unique`, `lowercase`, `trim` | ელფოსტა (ლოგინის იდენტიფიკატორი) |
| `password` | String | `required` | **bcrypt**-ჰეში (10 რაუნდი) — ღიად არ ინახება |
| `role` | String | `enum: ["student", "admin"]`, default `"student"` | როლი; ადმინს მხოლოდ Atlas-ში ვცვლით |
| `createdAt` | Date | default `Date.now` | რეგისტრაციის დრო |

### `reports` — მოდელი `Report` (`server/models/Report.js`)

| ველი | ტიპი | მოთხოვნები | აღწერა |
|---|---|---|---|
| `user` | ObjectId → `User` | default `null` | ავტორი — მხოლოდ სახელით გაგზავნილი რეპორტისთვის; **ანონიმურს `null`** |
| `name` | String | default `""`, max 100 | სახელი (სახელით გაგზავნისას) |
| `email` | String | default `""`, max 150, `lowercase` | ელფოსტა (არასავალდებულო) |
| `category` | String | `required`, `enum: ["verbal", "physical", "social", "cyber", "other"]` | ბულინგის ტიპი |
| `description` | String | `required`, min 10, max 5000, `trim` | მომხდარის აღწერა |
| `location` | String | default `""`, max 200 | სად მოხდა |
| `anonymous` | Boolean | default `true` | ანონიმურია თუ არა |
| `status` | String | `enum: ["Pending", "In Review", "Resolved"]`, default `"Pending"` | სტატუსი — ცვლის მხოლოდ ადმინი |
| `createdAt` | Date | default `Date.now` | შექმნის დრო |

**კავშირი:** `Report.user → User._id` (1 მომხმარებელი : N რეპორტი). ანონიმური რეპორტი მომხმარებელს არასდროს უკავშირდება.

**ინდექსი:** `{ user: 1, createdAt: -1 }` — „ჩემი რეპორტების“ სიის სწრაფი დალაგებისთვის.

## API ენდპოინტები

### ავტორიზაცია — `/api/auth`

| მეთოდი | მისამართი | წვდომა | აღწერა |
|---|---|---|---|
| POST | `/api/auth/register` | საჯარო | რეგისტრაცია: `{ name, email, password }` → `{ token, user }` |
| POST | `/api/auth/login` | საჯარო | შესვლა: `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | ავტორიზებული | მიმდინარე მომხმარებელი (`Authorization: Bearer <token>`) |

### რეპორტები — `/api/reports`

| მეთოდი | მისამართი | წვდომა | აღწერა |
|---|---|---|---|
| POST | `/api/reports` | საჯარო | ახალი რეპორტი: `{ category, description, location, anonymous, name, email }` |
| GET | `/api/reports/my` | ავტორიზებული | მხოლოდ საკუთარი (სახელით გაგზავნილი) რეპორტები |
| GET | `/api/reports` | ადმინი | ყველა რეპორტი |
| GET | `/api/reports/:id` | მფლობელი / ადმინი | ერთი რეპორტი |
| PUT | `/api/reports/:id` | მფლობელი / ადმინი | განახლება (`status` — მხოლოდ ადმინი) |
| DELETE | `/api/reports/:id` | მფლობელი / ადმინი | წაშლა |

- `category`: `verbal | physical | social | cyber | other`
- `description`: 10–5000 სიმბოლო
- `status`: `Pending | In Review | Resolved` (ნაგულისხმევი — `Pending`)

### AI მრჩეველი — `/api/ai`

| მეთოდი | მისამართი | წვდომა | აღწერა |
|---|---|---|---|
| POST | `/api/ai/advice` | საჯარო (ლიმიტი: 15 მოთხოვნა / 10 წთ ერთ IP-ზე) | `{ message, history? }` → `{ reply }` |

- `message`: 2–1500 სიმბოლო
- `history`: მაქსიმუმ 12 ელემენტი, თითოეული `{ role: "user" | "model", text }`
- Gemini API იძახება მხოლოდ სერვერზე — `GEMINI_API_KEY` ფრონტ-ენდში არ ჩანს
- თუ მთავარი მოდელი გადატვირთულია (503/429) ან მიუწვდომელია (404), სერვისი ავტომატურად სცდის fallback მოდელებს

## ავტორიზაცია და როლები

- პაროლი ჰეშირდება `bcrypt`-ით (10 რაუნდი), ბაზაში ღიად არ ინახება
- JWT ტოკენი მოქმედებს 1 დღე, იგზავნება `Authorization: Bearer <token>` header-ით
- რეგისტრაციისას მომხმარებელი ხდება `student`; ადმინის მისაღებად MongoDB Atlas-ში `users` კოლექციაში `role` ველს მიუთითე `"admin"`
- ანონიმური რეპორტი არასდროს უკავშირდება ანგარიშს, მაშინაც კი, თუ მომხმარებელი ავტორიზებულია

## უსაფრთხოება

- `.env` და `node_modules` არ ინახება რეპოზიტორიაში (`.gitignore`)
- სერვერზე ვალიდირდება ყველა ველი: ტიპები, სიგრძეები, enum-ები, ელფოსტის ფორმატი, ObjectId
- მასიური მინიჭებისგან დაცვა (`pickReportFields`) — მომხმარებელი ვერ შეცვლის `status`-სა და `user`-ს
- დაცული მარშრუტები: `protect`, `optionalAuth`, `adminOnly` მიდლვეარები

## ტესტირება (Postman / Thunder Client)

მაგალითი მოთხოვნები:

```http
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{ "name": "ნინო", "email": "nino@example.com", "password": "password123" }
```

```http
POST http://localhost:5000/api/reports
Content-Type: application/json
Authorization: Bearer <token>

{ "category": "verbal", "description": "სკოლაში მეძახიან...", "location": "დერეფანი", "anonymous": false, "name": "ნინო", "email": "nino@example.com" }
```

```http
POST http://localhost:5000/api/ai/advice
Content-Type: application/json

{ "message": "სკოლაში დამცინიან, რა ვქნა?" }
```

## ავტორი

- `ნიკა ტორონჯაძე` — GEOLAB Final Project
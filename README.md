<div align="center">

# 🎙️ Vocalize

### Learn out loud with your own AI voice tutor 🧠✨

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_20.9+-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)

![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Clerk](https://img.shields.io/badge/Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)
![Vapi](https://img.shields.io/badge/Vapi-Voice_AI-14B8A6?style=for-the-badge)
![Sentry](https://img.shields.io/badge/Sentry-362D59?style=for-the-badge&logo=sentry&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

[✨ Features](#-what-you-can-do) • [🗺️ Routes](#️-application-routes) • [🛠️ Tech](#️-technology) • [🚀 Run locally](#-run-locally) • [🗄️ Database](#️-database-setup) • [🌍 Deployment](#-deployment)

</div>

---

Vocalize is an AI-powered learning platform where learners create personalized
voice tutors, study through live conversations, and track their learning with
quizzes and progress tools.

## ✨ What you can do

- 🤖 **Create learning companions:** Choose a name, subject, topic, teaching style,
  voice, and session duration for a personalized tutor.
- 🎧 **Learn by voice:** Start a live voice conversation, view its transcript, mute
  your microphone, and see the session countdown. Sessions end automatically
  when the selected duration is reached.
- 📚 **Manage your companion library:** Browse and filter companions you created,
  bookmark companions, and review recent sessions. A companion's direct link
  can still be opened by a signed-in learner.
- 📝 **Take quizzes:** Choose from subject-based multiple-choice quizzes. Each
  attempt contains 30 questions and is scored on the server.
- 📈 **Review and track progress:** See past attempts, answers and explanations,
  compare results, and follow progress by topic.
- 🧩 **Revise:** Generate saved revision notes and expandable mind maps from quiz
  results. These materials are created deterministically from quiz data without
  an external AI service.
- 🎨 **Use the interface your way:** Responsive layouts, light and dark themes,
  and Clerk-powered sign-in and subscription plans.

## 🗺️ Application routes

| Route | Purpose |
|---|---|
| `/` | 🏠 Home, featured companions, recent sessions, and quiz progress |
| `/companions` | 📚 Your companion library |
| `/companions/new` | ➕ Create a companion |
| `/companions/[id]` | 🎙️ Start a voice session with a companion |
| `/my-journey` | 🧭 Your learning activity and saved companions |
| `/quiz` | 🔍 Browse quiz topics |
| `/quiz/[topicId]` | 📝 Take a quiz |
| `/quiz/history` | 🕘 Review past quiz attempts |
| `/quiz/attempts/[attemptId]` | 🧠 Review an attempt, revision notes, and mind map |
| `/subscription` | 💳 View subscription plans |
| `/sign-in` | 🔐 Sign in or create an account |

## 🛠️ Technology

| Layer | Tools |
|---|---|
| ⚛️ Framework | [Next.js](https://nextjs.org/) 16 App Router and React 19 |
| 🔷 Language | TypeScript |
| 🎨 Styling | Tailwind CSS 4 |
| 🔐 Auth and billing | [Clerk](https://clerk.com/) |
| 🗄️ Database | [Supabase](https://supabase.com/) PostgreSQL and Row Level Security |
| 🗣️ Voice | [Vapi](https://vapi.ai/) real-time voice sessions |
| 🚨 Monitoring | [Sentry](https://sentry.io/) error monitoring |
| 🧪 Testing | Vitest for focused unit tests |

## 🚀 Run locally

### 📋 Requirements

- Node.js 20.9 or later
- npm
- Clerk, Supabase, and Vapi projects/credentials for their respective features

### 📦 Install

```bash
git clone https://github.com/grv-bajaj/Vocalize.git
cd Vocalize
npm ci
```

Create a `.env.local` file in the project root and fill in the values from your
own service dashboards:

```dotenv
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

NEXT_PUBLIC_VAPI_WEB_TOKEN=

# Needed only for server-side quiz seeding and privileged quiz actions.
SUPABASE_SERVICE_ROLE_KEY=

# Optional: used by Sentry during builds to upload source maps.
SENTRY_AUTH_TOKEN=
```

> [!WARNING]
> Keep `.env.local` private and never commit secret keys. In particular,
> `SUPABASE_SERVICE_ROLE_KEY` must only be used by server-side code and scripts.
> The `NEXT_PUBLIC_` prefix makes a value available to browser code; only use it
> for values intended to be public.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). 🎉

### 🐳 Run with Docker

Build the production image, supplying the public values used by Next.js during
the build:

```bash
docker build -t vocalize \
  --build-arg NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=YOUR_CLERK_KEY \
  --build-arg NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in \
  --build-arg NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/ \
  --build-arg NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/ \
  --build-arg NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL \
  --build-arg NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_KEY \
  --build-arg NEXT_PUBLIC_VAPI_WEB_TOKEN=YOUR_VAPI_TOKEN \
  .
```

Run it locally with server-side environment variables from `.env.local`:

```bash
docker run --rm --env-file .env.local -p 3000:3000 vocalize
```

Open [http://localhost:3000](http://localhost:3000). `.env.local` is excluded
from the Docker build context and is only passed to the running container.
Never pass private keys as build arguments; provide them at runtime.

## 🗄️ Database setup

The Supabase migrations are in `supabase/migrations/`. Apply them in filename
order to your Supabase project. With the Supabase CLI installed and the project
linked:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Alternatively, run the migration SQL files in order using the Supabase SQL
Editor. Configure Clerk's Supabase JWT integration and database policies for
your environment before testing authenticated features.

### 🌱 Quiz seed data

Quiz content is modularized as one JSON file per topic in
`scripts/quiz-data/`. Each file contains its subject, topic metadata, and
multiple-choice questions with subtopics, four labeled options, a correct
answer, difficulty, and explanation. The seeder loads the JSON files
automatically, keeping content separate from the seed logic.

`npm run seed:quiz` loads and seeds all 15 topic files together:

```bash
npm run seed:quiz
```

## 💻 Development commands

```bash
npm run lint          # ESLint
npm run test:quiz     # Quiz unit tests (Vitest)
npx tsc --noEmit      # TypeScript check
npm run build         # Production build
npm run start         # Run the production build
```

## 📁 Project structure

```text
app/                     App Router pages and route handlers
components/              Shared UI and interactive components
constants/               Shared constants and animation data
lib/actions/             Server actions for companions and quizzes
lib/quiz/                Quiz scoring, timers, and revision materials
lib/validations/         Shared Zod schemas and tests
public/                  Static images and icons
scripts/                 Maintenance and quiz seed scripts
scripts/quiz-data/       One JSON file per quiz topic
supabase/migrations/     Database schema and RPC migrations
types/                   Shared TypeScript declarations
```

## 🌍 Deployment

Deploy as a Next.js application (for example, on Vercel) and add the required
environment variables to the hosting provider. Before launch:

1. ✅ Apply the Supabase migrations.
2. ✅ Configure Clerk sign-in, plans, and the Supabase JWT integration.
3. ✅ Configure the Vapi assistant and web token.
4. ✅ Ensure quiz seed datasets are available and populate the quiz tables.
5. ✅ Test sign-in, companion creation, voice sessions, quiz submission, and
   per-user data access in the deployed environment.

## 🤝 Contributing

1. 🌿 Create a branch for your change.
2. 📦 Install dependencies with `npm ci`.
3. 🧪 Run the relevant lint, test, type-check, and build commands.
4. 🔁 Open a pull request describing the change and its validation.

---

<div align="center">

**⭐ If you like Vocalize, give the repo a star! ⭐**

</div>
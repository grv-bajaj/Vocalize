# Vocalize

Vocalize is an AI-powered learning platform where learners create personalized
voice tutors, study through live conversations, and track their learning with
quizzes and progress tools.

## What you can do

- **Create learning companions:** Choose a name, subject, topic, teaching style,
  voice, and session duration for a personalized tutor.
- **Learn by voice:** Start a live voice conversation, view its transcript, mute
  your microphone, and see the session countdown. Sessions end automatically
  when the selected duration is reached.
- **Manage your companion library:** Browse and filter companions you created,
  bookmark companions, and review recent sessions. A companion's direct link
  can still be opened by a signed-in learner.
- **Take quizzes:** Choose from subject-based multiple-choice quizzes. Each
  attempt contains 30 questions and is scored on the server.
- **Review and track progress:** See past attempts, answers and explanations,
  compare results, and follow progress by topic.
- **Revise:** Generate saved revision notes and expandable mind maps from quiz
  results. These materials are created deterministically from quiz data without
  an external AI service.
- **Use the interface your way:** Responsive layouts, light and dark themes,
  and Clerk-powered sign-in and subscription plans.

## Application routes

| Route | Purpose |
|---|---|
| `/` | Home, featured companions, recent sessions, and quiz progress |
| `/companions` | Your companion library |
| `/companions/new` | Create a companion |
| `/companions/[id]` | Start a voice session with a companion |
| `/my-journey` | Your learning activity and saved companions |
| `/quiz` | Browse quiz topics |
| `/quiz/[topicId]` | Take a quiz |
| `/quiz/history` | Review past quiz attempts |
| `/quiz/attempts/[attemptId]` | Review an attempt, revision notes, and mind map |
| `/subscription` | View subscription plans |
| `/sign-in` | Sign in or create an account |

## Technology

- [Next.js](https://nextjs.org/) 16 App Router and React 19
- TypeScript
- Tailwind CSS 4
- [Clerk](https://clerk.com/) authentication and billing
- [Supabase](https://supabase.com/) PostgreSQL and Row Level Security
- [Vapi](https://vapi.ai/) real-time voice sessions
- [Sentry](https://sentry.io/) error monitoring
- Vitest for focused unit tests

## Run locally

### Requirements

- Node.js 20.9 or later
- npm
- Clerk, Supabase, and Vapi projects/credentials for their respective features

### Install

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

Keep `.env.local` private and never commit secret keys. In particular,
`SUPABASE_SERVICE_ROLE_KEY` must only be used by server-side code and scripts.
The `NEXT_PUBLIC_` prefix makes a value available to browser code; only use it
for values intended to be public.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database setup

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

### Quiz seed data

Quiz content is modularized as one JSON file per topic in
`scripts/quiz-data/`. Each file contains its subject, topic metadata, and
multiple-choice questions with subtopics, four labeled options, a correct
answer, difficulty, and explanation. The seeder loads the JSON files
automatically, keeping content separate from the seed logic.

`npm run seed:quiz` loads and seeds all 15 topic files together:

```bash
npm run seed:quiz
```

## Development commands

```bash
npm run lint          # ESLint
npm run test:quiz     # Quiz unit tests (Vitest)
npx tsc --noEmit      # TypeScript check
npm run build         # Production build
npm run start         # Run the production build
```

## Project structure

```text
app/                    App Router pages and route handlers
components/             Shared UI and interactive components
constants/              Shared constants and animation data
lib/actions/             Server actions for companions and quizzes
lib/quiz/                 Quiz scoring, timers, and revision materials
lib/validations/          Shared Zod schemas and tests
public/                   Static images and icons
scripts/                  Maintenance and quiz seed scripts
scripts/quiz-data/         One JSON file per quiz topic
supabase/migrations/      Database schema and RPC migrations
types/                    Shared TypeScript declarations
```

## Deployment

Deploy as a Next.js application (for example, on Vercel) and add the required
environment variables to the hosting provider. Before launch:

1. Apply the Supabase migrations.
2. Configure Clerk sign-in, plans, and the Supabase JWT integration.
3. Configure the Vapi assistant and web token.
4. Ensure quiz seed datasets are available and populate the quiz tables.
5. Test sign-in, companion creation, voice sessions, quiz submission, and
   per-user data access in the deployed environment.

## Contributing

1. Create a branch for your change.
2. Install dependencies with `npm ci`.
3. Run the relevant lint, test, type-check, and build commands.
4. Open a pull request describing the change and its validation.

import CompanionCard from '@/components/CompanionCard'
import HomeRecentSessions from "@/components/HomeRecentSessions";
import CTA from '@/components/CTA'
import {getAllCompanions, getUserSessions} from "@/lib/actions/companion.actions";
import {getSubjectColor} from "@/lib/utils";
import { auth } from "@clerk/nextjs/server";
import Image from "next/image";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { getAttemptHistory, getProgress } from "@/lib/actions/quiz.actions";
import { HomeQuizCard } from "@/components/HomeQuizCard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Voice Learning | Vocalize",
};

const Page = async () => {
  const [{ userId }, companions] = await Promise.all([
    auth(),
    getAllCompanions({ limit: 3 }),
  ]);
  const recentSessionsCompanions = userId
    ? await getUserSessions(userId, null)
    : [];
  const [historyResult, progressResult] = userId
    ? await Promise.all([
        getAttemptHistory(),
        getProgress(),
      ])
    : [
        { ok: false as const, error: "" },
        { ok: false as const, error: "" },
      ];
  const quizHistory = historyResult.ok ? historyResult.data : [];
  const quizProgress = progressResult.ok ? progressResult.data : [];

  return (
    <main className="home-page-motion">
      <div className="page-heading home-page-heading">
        <div className="page-heading-icon"><Sparkles size={20} /></div>
        <div>
          <p className="page-heading-eyebrow">Recommended for you</p>
          <h1>Popular Companions</h1>
        </div>
      </div>
      <section className="home-section home-page-companions">
        {companions.map((companion) => (
          <CompanionCard
            key={`${companion.id}-${companion.bookmarked}`}
            {...companion}
            color={getSubjectColor(companion.subject)}
          />
        ))}
      </section>

      <section className="home-section home-page-content">
        <div className="home-content-column home-page-content-column">
          {recentSessionsCompanions.length > 0 ? (
            <HomeRecentSessions companions={recentSessionsCompanions} />
          ) : (
            <section className="companion-list flex w-full flex-col items-center justify-center gap-4 py-10 text-center">
              <Image
                src="/images/cta.svg"
                alt="Start your learning journey"
                width={220}
                height={140}
              />
              <h2 className="text-2xl font-bold">Your learning journey starts here</h2>
              <p className="max-w-md text-muted-foreground">
                No sessions yet. Choose a companion above and start your first lesson.
              </p>
              <Link href="/companions" className="btn-primary">
                Explore companions
              </Link>
            </section>
          )}
          <HomeQuizCard
            attempts={quizHistory}
            progress={quizProgress}
            classNames="w-full"
          />
        </div>
        <CTA />
      </section>
    </main>
  )
}

export default Page
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import {
  getUserCompanions,
  getUserSessions,
  getUserSessionCount,
  getBookmarkedCompanions,
} from "@/lib/actions/companion.actions";
import Image from "next/image";
import CompanionsList from "@/components/CompanionsList";
import { GraduationCap, Trophy } from "lucide-react";
import { getAttemptHistory, getProgress } from "@/lib/actions/quiz.actions";
import { JourneyQuizInsights } from "@/components/JourneyQuizInsights";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Learning Journey",
};

const Profile = async () => {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const [
    companions,
    sessionHistory,
    sessionCount,
    bookmarkedCompanions,
    historyResult,
    progressResult,
  ] = await Promise.all([
    getUserCompanions(user.id),
    getUserSessions(user.id, 3),
    getUserSessionCount(),
    getBookmarkedCompanions(user.id),
    getAttemptHistory(),
    getProgress(),
  ]);
  const quizHistory = historyResult.ok ? historyResult.data : [];
  const quizProgress = progressResult.ok ? progressResult.data : [];

  return (
    <main className="min-lg:w-3/4">
      <section className="flex justify-between gap-4 max-sm:flex-col items-center">
        <div className="flex gap-4 items-center">
          <Image
            src={user.imageUrl}
            alt={user.firstName!}
            width={110}
            height={110}
          />
          <div className="flex flex-col gap-2">
            <h1 className="font-bold text-2xl">
              {user.firstName} {user.lastName}
            </h1>
            <p className="text-sm text-muted-foreground">
              {user.emailAddresses[0].emailAddress}
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="profile-stat">
            <div className="flex gap-2 items-center">
              <Trophy size={22} className="text-[#fe5933]" />
              <p className="text-2xl font-bold">{sessionCount}</p>
            </div>
            <div>Lessons completed</div>
          </div>
          <div className="profile-stat">
            <div className="flex gap-2 items-center">
              <GraduationCap size={22} className="text-[#fe5933]" />
              <p className="text-2xl font-bold">{companions.length}</p>
            </div>
            <div>Companions created</div>
          </div>
        </div>
      </section>
      <Accordion className="gap-0">
        <AccordionItem value="quiz">
          <AccordionTrigger className="text-2xl font-bold">
            Quiz Insights
          </AccordionTrigger>
          <AccordionContent>
            <JourneyQuizInsights
              history={quizHistory}
              progress={quizProgress}
            />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="bookmarks">
          <AccordionTrigger className="text-2xl font-bold">
            Bookmarked Companions {`(${bookmarkedCompanions.length})`}
          </AccordionTrigger>
          <AccordionContent>
            <CompanionsList
              companions={bookmarkedCompanions}
              title="Bookmarked Companions"
            />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="recent">
          <AccordionTrigger className="text-2xl font-bold">
            Recent Sessions
          </AccordionTrigger>
          <AccordionContent>
            <CompanionsList
              title="Recent Sessions"
              companions={sessionHistory}
            />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="companions">
          <AccordionTrigger className="text-2xl font-bold">
            My Companions {`(${companions.length})`}
          </AccordionTrigger>
          <AccordionContent>
            <CompanionsList title="My Companions" companions={companions} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </main>
  );
};
export default Profile;
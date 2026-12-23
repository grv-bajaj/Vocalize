import {getAllCompanions} from "@/lib/actions/companion.actions";
import CompanionCard from "@/components/CompanionCard";
import {getSubjectColor} from "@/lib/utils";
import SearchInput from "@/components/SearchInput";
import SubjectFilter from "@/components/SubjectFilter";
import Link from "next/link";
import Image from "next/image";
import { Library, Plus } from "lucide-react";
import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Companion Library",
};

const CompanionsLibrary = async ({ searchParams }: SearchParams) => {
    const filters = await searchParams;
    const subject = filters.subject ? filters.subject : '';
    const topic = filters.topic ? filters.topic : '';
    const { userId } = await auth();

    const companions = userId
        ? await getAllCompanions({ author: userId, subject, topic })
        : [];

    return (
        <main>
            <section className="flex justify-between gap-4 max-sm:flex-col">
                <div className="flex items-center justify-between gap-4 max-sm:w-full">
                    <div className="page-heading compact">
                        <div className="page-heading-icon"><Library size={18} /></div>
                        <h1>Companion Library</h1>
                    </div>
                    <Link href="/companions/new" className="btn-primary whitespace-nowrap">
                        <Plus size={14} strokeWidth={2.5} />
                        <span className="max-sm:hidden">Build a Companion</span>
                        <span className="sm:hidden">Build</span>
                    </Link>
                </div>
                <div className="flex gap-4">
                    <SearchInput />
                    <SubjectFilter />
                </div>
            </section>
            <section className="companions-grid">
                {companions.length > 0 ? (
                    companions.map((companion) => (
                        <CompanionCard
                            key={`${companion.id}-${companion.bookmarked}`}
                            {...companion}
                            color={getSubjectColor(companion.subject)}
                        />
                    ))
                ) : (
                    <section className="companion-list flex w-full flex-col items-center justify-center gap-4 py-10 text-center">
                        <Image
                            src="/images/cta.svg"
                            alt="Build a personalized learning companion"
                            width={220}
                            height={140}
                        />
                        <h2 className="text-2xl font-bold">
                            {userId && (subject || topic)
                                ? "No companions match these filters"
                                : "Your companion library starts here"}
                        </h2>
                        <p className="max-w-md text-muted-foreground">
                            {userId && (subject || topic)
                                ? "Try changing your search or filters, or build a new companion for your learning goals."
                                : "Build a personalized learning companion and start exploring topics through voice conversations."}
                        </p>
                        <Link href="/companions/new" className="btn-primary">
                            Build a Companion
                        </Link>
                    </section>
                )}
            </section>
        </main>
    )
}

export default CompanionsLibrary
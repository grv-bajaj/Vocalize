import {getCompanion} from "@/lib/actions/companion.actions";
import {currentUser} from "@clerk/nextjs/server";
import {redirect} from "next/navigation";
import CompanionSessionView from "@/components/CompanionSessionView";
import type { Metadata } from "next";

interface CompanionSessionPageProps {
    params: Promise<{ id: string}>;
}

export async function generateMetadata({
    params,
}: CompanionSessionPageProps): Promise<Metadata> {
    const { id } = await params;
    const companion = await getCompanion(id);

    return {
        title: companion?.name ? `${companion.name} Voice Lesson` : "Voice Lesson",
    };
}

const CompanionSession = async ({ params }: CompanionSessionPageProps) => {
    const { id } = await params;
    const [companion, user] = await Promise.all([
        getCompanion(id),
        currentUser(),
    ]);

    const { name, subject, topic, duration, voice, style } = companion;

    if(!user) redirect('/sign-in');
    if(!name) redirect('/companions')

    return (
        <main>
            <CompanionSessionView
                companionId={id}
                name={name}
                subject={subject}
                topic={topic}
                duration={duration}
                voice={voice}
                style={style}
                userName={user.firstName!}
                userImage={user.imageUrl!}
            />
        </main>
    )
}

export default CompanionSession
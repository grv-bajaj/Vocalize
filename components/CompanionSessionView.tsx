"use client";

import CompanionComponent from "@/components/CompanionComponent";
import { getSubjectColor } from "@/lib/utils";
import { Clock3 } from "lucide-react";
import Image from "next/image";
import { useCallback, useState } from "react";

type CompanionSessionViewProps = CompanionComponentProps;

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

const CompanionSessionView = (props: CompanionSessionViewProps) => {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [sessionEnded, setSessionEnded] = useState(false);

  const handleTimerChange = useCallback((seconds: number | null) => {
    setRemainingSeconds(seconds);
    if (seconds !== null) setSessionEnded(false);
  }, []);

  const handleSessionEnd = useCallback(() => {
    setRemainingSeconds(null);
    setSessionEnded(true);
  }, []);

  const durationLabel = sessionEnded
    ? "Session ended"
    : remainingSeconds === null
      ? `${props.duration} minutes`
      : `Time left: ${formatTime(remainingSeconds)}`;

  return (
    <>
      <article className="flex rounded-border justify-between p-6 max-md:flex-col">
        <div className="flex items-center gap-2">
          <div
            className="size-[72px] flex items-center justify-center rounded-lg max-md:hidden"
            style={{ backgroundColor: getSubjectColor(props.subject) }}
          >
            <Image
              src={`/icons/${props.subject}.svg`}
              alt={props.subject}
              width={35}
              height={35}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <p className="font-bold text-2xl">{props.name}</p>
              <div className="subject-badge max-sm:hidden">{props.subject}</div>
            </div>
            <p className="text-lg">{props.topic}</p>
          </div>
        </div>
        <div
          className="session-duration items-center gap-2 text-2xl max-md:hidden"
          aria-live="off"
        >
          <Clock3 size={20} />
          {durationLabel}
        </div>
      </article>

      <CompanionComponent
        {...props}
        onSessionTimerChange={handleTimerChange}
        onSessionEnd={handleSessionEnd}
      />
    </>
  );
};

export default CompanionSessionView;

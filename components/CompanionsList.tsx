import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, getSubjectColor } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";

interface CompanionsListProps {
  title: string;
  companions?: Companion[];
  classNames?: string;
  footer?: ReactNode;
}

const CompanionsList = ({ title, companions, classNames, footer }: CompanionsListProps) => {
  const uniqueCompanions = companions?.filter((companion, index, all) => {
    const key = companion.sessionId ?? companion.id;
    return all.findIndex((item) => (item.sessionId ?? item.id) === key) === index;
  });

  return (
    <article className={cn('companion-list !pb-5', classNames)}>
      <h2 className="font-bold text-3xl">{title}</h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-lg w-2/3">Lessons</TableHead>
            <TableHead className="text-lg">Subject</TableHead>
            <TableHead className="text-lg text-right">Duration</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {uniqueCompanions?.map(({ id, sessionId, subject, name, topic, duration }) => (
            <TableRow key={sessionId ?? id}>
              <TableCell className="py-2">
                <Link href={`/companions/${id}`} className="no-underline hover:no-underline">
                  <div className="flex items-center gap-2">
                    <div
                      className="size-[72px] flex items-center justify-center rounded-lg max-md:hidden"
                      style={{ backgroundColor: getSubjectColor(subject) }}
                    >
                      <Image
                        src={`/icons/${subject}.svg`}
                        alt={subject}
                        width={35}
                        height={35}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <p className="font-bold text-2xl no-underline">{name}</p>
                      <p className="text-lg no-underline">{topic}</p>
                    </div>
                  </div>
                </Link>
              </TableCell>
              <TableCell>
                <div className="subject-badge w-fit max-md:hidden">
                  {subject}
                </div>
                <div
                  className="flex items-center justify-center rounded-lg w-fit p-2 md:hidden"
                  style={{ backgroundColor: getSubjectColor(subject) }}
                >
                  <Image
                    src={`/icons/${subject}.svg`}
                    alt={subject}
                    width={18}
                    height={18}
                  />
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2 w-full justify-end">
                  <p className="text-2xl">
                    {duration} <span className="max-md:hidden">mins</span>
                  </p>
                  <Image
                    src="/icons/clock.svg"
                    alt="minutes"
                    width={14}
                    height={14}
                    className="md:hidden"
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {footer}
    </article>
  );
};

export default CompanionsList;

'use client';

import {useEffect, useMemo, useRef, useState} from 'react'
import {cn, configureAssistant, getSubjectColor} from "@/lib/utils";
import {vapi} from "@/lib/vapi.sdk";
import Image from "next/image";
import {Lottie, LottieHandle} from "lottie-react";
import soundwaves from '@/constants/soundwaves.json'
import {addToSessionHistory, canStartSession} from "@/lib/actions/companion.actions";
import { CircleAlert, Mic, MicOff, Radio, Square } from "lucide-react";

enum CallStatus {
    INACTIVE = 'INACTIVE',
    CONNECTING = 'CONNECTING',
    ACTIVE = 'ACTIVE',
    FINISHED = 'FINISHED',
}

const CompanionComponent = ({ companionId, subject, topic, name, userName, userImage, style, voice, duration, onSessionTimerChange, onSessionEnd }: CompanionComponentProps) => {
    const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [speechCycle, setSpeechCycle] = useState(0);
    const [isMuted, setIsMuted] = useState(false);
    const [messages, setMessages] = useState<SavedMessage[]>([]);
    const [sessionError, setSessionError] = useState<string | null>(null);
    const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);
    const [endConfirmationOpen, setEndConfirmationOpen] = useState(false);

    const lottieRef = useRef<LottieHandle>(null);
    const autoEndTriggeredRef = useRef(false);
    const assistant = useMemo(
        () => configureAssistant(voice, style),
        [voice, style],
    );

    useEffect(() => {
        if (!isSpeaking) {
            lottieRef.current?.stop();
            return;
        }

        lottieRef.current?.stop();
        lottieRef.current?.seek({ frame: 0 });
        lottieRef.current?.setLoop(true);
        lottieRef.current?.play();
    }, [isSpeaking, speechCycle])

    useEffect(() => {
        const onCallStart = () => {
            autoEndTriggeredRef.current = false;
            setSessionStartedAt(Date.now());
            setCallStatus(CallStatus.ACTIVE);
            onSessionTimerChange?.(duration * 60);
        };

        const onCallEnd = () => {
            setCallStatus(CallStatus.FINISHED);
            setSessionStartedAt(null);
            onSessionTimerChange?.(null);
            onSessionEnd?.();
            void addToSessionHistory(companionId).catch((error) => {
                console.error("Failed to save session history", error);
            });
        }

        const onMessage = (message: Message) => {
            if(message.type === 'transcript' && message.transcriptType === 'final') {
                const newMessage= { role: message.role, content: message.transcript}
                setMessages((prev) => [newMessage, ...prev])
            }
        }

        const onSpeechStart = () => {
            setIsSpeaking(true);
            setSpeechCycle((cycle) => cycle + 1);
        };
        const onSpeechEnd = () => setIsSpeaking(false);

        const onError = (error: Error) => console.log('Error', error);

        vapi.on('call-start', onCallStart);
        vapi.on('call-end', onCallEnd);
        vapi.on('message', onMessage);
        vapi.on('error', onError);
        vapi.on('speech-start', onSpeechStart);
        vapi.on('speech-end', onSpeechEnd);

        return () => {
            vapi.off('call-start', onCallStart);
            vapi.off('call-end', onCallEnd);
            vapi.off('message', onMessage);
            vapi.off('error', onError);
            vapi.off('speech-start', onSpeechStart);
            vapi.off('speech-end', onSpeechEnd);
        }
    }, [companionId, duration, onSessionEnd, onSessionTimerChange])

    useEffect(() => {
        if (callStatus !== CallStatus.ACTIVE || sessionStartedAt === null) return;

        const updateRemainingTime = () => {
            const endTime = sessionStartedAt + duration * 60 * 1000;
            const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
            onSessionTimerChange?.(remaining);

            if (remaining === 0 && !autoEndTriggeredRef.current) {
                autoEndTriggeredRef.current = true;
                void vapi.stop().catch((error) => {
                    console.error("Failed to automatically end the session", error);
                    setSessionError("The session could not be ended automatically. Please end it manually.");
                });
            }
        };

        updateRemainingTime();
        const intervalId = window.setInterval(updateRemainingTime, 1000);
        return () => window.clearInterval(intervalId);
    }, [callStatus, duration, onSessionTimerChange, sessionStartedAt]);

    const toggleMicrophone = () => {
        const isMuted = vapi.isMuted();
        vapi.setMuted(!isMuted);
        setIsMuted(!isMuted)
    }

    const handleCall = async () => {
        setSessionError(null);
        setCallStatus(CallStatus.CONNECTING)

        try {
            const sessionPermission = await canStartSession();

            if (!sessionPermission.allowed) {
                setCallStatus(CallStatus.INACTIVE);
                setSessionError(
                    `You have used all ${sessionPermission.limit} conversations available this month. Upgrade your plan to continue learning.`
                );
                return;
            }

            const assistantOverrides = {
                variableValues: { subject, topic, style },
                clientMessages: ["transcript"],
                serverMessages: [],
            }

            // @ts-expect-error Vapi SDK typings do not include assistant overrides.
            vapi.start(assistant, assistantOverrides)
        } catch (error) {
            setCallStatus(CallStatus.INACTIVE);
            setSessionError(
                error instanceof Error
                    ? error.message
                    : "Unable to start the session. Please try again."
            );
        }
    }

    const handleDisconnect = () => {
        setCallStatus(CallStatus.FINISHED)
        void vapi.stop().catch((error) => {
            console.error("Failed to end the session", error);
            setSessionError("Unable to end the session. Please try again.");
            setCallStatus(CallStatus.ACTIVE);
        });
    }

    return (
        <section className="flex min-h-[70vh] flex-col">
            <section className="flex gap-8 max-sm:flex-col">
                <div className="companion-section">
                    <div className="companion-avatar" style={{ backgroundColor: getSubjectColor(subject)}}>
                        <div
                            className={
                            cn(
                            'absolute transition-opacity duration-1000', callStatus === CallStatus.FINISHED || callStatus === CallStatus.INACTIVE ? 'opacity-100' : 'opacity-0', callStatus === CallStatus.CONNECTING && 'opacity-100 animate-pulse'
                            )
                        }>
                            <Image src={`/icons/${subject}.svg`} alt={subject} width={150} height={150} className="max-sm:w-fit" />
                        </div>

                        <div className={cn('absolute transition-opacity duration-1000', callStatus === CallStatus.ACTIVE ? 'opacity-100': 'opacity-0')}>
                            <Lottie
                                lottieRef={lottieRef}
                                src={soundwaves}
                                autoplay={false}
                                loop={true}
                                className="companion-lottie"
                            />
                        </div>
                    </div>
                    <p className="font-bold text-2xl">{name}</p>
                </div>

                <div className="user-section">
                    <div className="user-avatar">
                        <Image src={userImage} alt={userName} width={130} height={130} className="rounded-lg" />
                        <p className="font-bold text-2xl">
                            {userName}
                        </p>
                    </div>
                    <button className="btn-mic" onClick={toggleMicrophone} disabled={callStatus !== CallStatus.ACTIVE}>
                        {isMuted
                            ? <MicOff size={36} strokeWidth={1.8} />
                            : <Mic size={36} strokeWidth={1.8} />}
                        <p className="max-sm:hidden">
                            {isMuted ? 'Turn on microphone' : 'Turn off microphone'}
                        </p>
                    </button>
                    <button className={cn('btn-session flex items-center justify-center gap-2', callStatus ===CallStatus.ACTIVE && 'bg-red-700 hover:bg-red-800', callStatus === CallStatus.CONNECTING && 'animate-pulse')} onClick={callStatus === CallStatus.ACTIVE ? () => setEndConfirmationOpen(true) : handleCall}>
                        {callStatus === CallStatus.ACTIVE
                            ? <Square size={15} fill="currentColor" />
                            : callStatus === CallStatus.CONNECTING
                                ? <Radio size={16} className="animate-pulse" />
                                : <Radio size={16} />}
                        {callStatus === CallStatus.ACTIVE
                        ? "End Session"
                        : callStatus === CallStatus.CONNECTING
                            ? 'Connecting'
                        : 'Start Session'
                        }
                    </button>
                    {sessionError && (
                        <p className="text-center text-sm text-red-600" role="alert">
                            {sessionError}
                        </p>
                    )}
                </div>
            </section>

            {endConfirmationOpen && (
                <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/55 p-5 backdrop-blur-md">
                    <section
                        className="w-full max-w-md rounded-3xl border border-border bg-card p-7 text-center text-card-foreground shadow-2xl"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="companion-end-title"
                        aria-describedby="companion-end-description"
                        onKeyDown={(event) => {
                            if (event.key === "Escape") setEndConfirmationOpen(false);
                        }}
                    >
                        <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            <CircleAlert size={30} aria-hidden="true" />
                        </div>
                        <span className="inline-flex rounded-full bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
                            Session in progress
                        </span>
                        <h2 id="companion-end-title" className="mt-4 text-2xl font-bold text-foreground">
                            End this session?
                        </h2>
                        <p id="companion-end-description" className="mt-2 text-muted-foreground">
                            Your conversation will be saved to Recent Sessions, but you will need to start a new session to continue learning.
                        </p>
                        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 px-5 font-semibold text-red-600 transition-colors hover:bg-red-500/15 dark:text-red-400"
                                onClick={() => {
                                    setEndConfirmationOpen(false);
                                    handleDisconnect();
                                }}
                            >
                                End session
                            </button>
                            <button
                                type="button"
                                className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5"
                                autoFocus
                                onClick={() => setEndConfirmationOpen(false)}
                            >
                                Continue session
                            </button>
                        </div>
                    </section>
                </div>
            )}

            <section className="transcript" aria-label="Recent conversation transcript">
                <div className="transcript-message" aria-live="polite">
                    {messages.slice(0, 3).map((message, index) => {
                        if(message.role === 'assistant') {
                            return (
                                <p key={index} className="transcript-line max-sm:text-sm">
                                    {
                                        name
                                            .split(' ')[0]
                                            .replace('/[.,]/g, ','')
                                    }: {message.content}
                                </p>
                            )
                        } else {
                           return <p key={index} className="transcript-line text-primary max-sm:text-sm">
                                {userName}: {message.content}
                            </p>
                        }
                    })}
                </div>

            </section>
        </section>
    )
}

export default CompanionComponent
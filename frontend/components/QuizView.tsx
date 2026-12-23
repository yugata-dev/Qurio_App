"use client";

import { io, type Socket } from "socket.io-client";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  IconCircleCheck,
  IconClock,
  IconSchool,
} from "@tabler/icons-react";
import { Textarea } from "@/components/ui/textarea";
import { QuizHeader } from "@/components/QuizHeader";
import { QuizNotice } from "@/components/QuizNotice";
import { QuizOption } from "@/components/QuizOption";
import { toast } from "@/components/ui/toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  fetchCurrentPoll,
  fetchQuestionPoll,
  fetchResponsePoll,
  fetchWordcloudPoll,
  getPublicSession,
  type PublicSession,
} from "@/lib/api";

interface QuizViewProps {
  sessionId: string;
  // dipanggil kalau server menolak participant_id (mis. sisa dari sesi lain)
  onInvalidParticipant?: () => void;
  // dipanggil setelah siswa menekan Keluar (slot absen langsung bebas)
  onLeaveSession?: () => void;
}
interface PollOption {
  id: string;
  poll_id: string;
  option_text: string;
  is_correct?: boolean;
  option_order: number;
}
export interface Poll {
  id: string;
  session_id: string;
  type: string;
  question: string;
  status: string;
  created_at: string;
  published_at: string | null;
  closed_at: string | null;
  options: PollOption[];
}

const SOCKET_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/api\/?$/, "");
type FormValues = { answerStudent: string };

const getSubmittedKey = (pollId: string) => `submitted-${pollId}`;

// localStorage bisa melempar error (Safari private mode, storage penuh) -> bungkus
const readSubmitted = (pollId: string) => {
  try {
    return localStorage.getItem(getSubmittedKey(pollId)) === "true";
  } catch {
    return false;
  }
};
const writeSubmitted = (pollId: string) => {
  try {
    localStorage.setItem(getSubmittedKey(pollId), "true");
  } catch {
    /* abaikan */
  }
};

export default function QuizView({
  sessionId,
  onInvalidParticipant,
  onLeaveSession,
}: QuizViewProps) {
  const {
    register,
    reset,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [sessionData, setSessionData] = useState<PublicSession | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const fetchRequestRef = useRef(0);
  const currentPollIdRef = useRef<string | null>(null);
  const socketRef = useRef<Socket | null>(null);

  // Identitas join untuk presence server (dipakai saat join & leave socket).
  // Dibaca dari localStorage yang ditulis AccessForm; absen ada di data join.
  const readJoinIdentity = () => {
    try {
      const participantId = localStorage.getItem("participant_id");
      const raw = localStorage.getItem("participant");
      let absen: string | null = null;
      if (raw) {
        const stored = JSON.parse(raw) as {
          data?: { absen?: string | number };
          absen?: string | number;
        };
        const value = stored?.data?.absen ?? stored?.absen;
        if (value !== undefined && value !== null) absen = String(value);
      }
      return { participantId, absen };
    } catch {
      return {
        participantId: null as string | null,
        absen: null as string | null,
      };
    }
  };

  // Keluar eksplisit: bebaskan slot absen di server seketika (tanpa tunggu),
  // lalu kembali ke form join. Baris DB + jawaban TIDAK dihapus (histori nilai).
  const handleLeaveSession = () => {
    try {
      const { participantId, absen } = readJoinIdentity();
      socketRef.current?.emit("leave_session", {
        sessionId,
        participantId,
        absen,
      });
      socketRef.current?.removeAllListeners();
      socketRef.current?.disconnect();
    } catch {
      /* abaikan */
    }
    socketRef.current = null;
    try {
      localStorage.removeItem("participant");
      localStorage.removeItem("participant_id");
      localStorage.removeItem("participant_session_id");
    } catch {
      /* abaikan */
    }
    setLeaveOpen(false);
    onLeaveSession?.();
  };

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;

    // SATU pintu untuk mengubah soal yang tampil
    const applyPoll = (next: Poll | null) => {
      currentPollIdRef.current = next?.id ?? null;
      setPoll(next);
      setSubmitError(null);
      const already = next ? readSubmitted(next.id) : false;
      setIsSubmitted(already);
      if (!already) {
        setSelectedOptionId(null);
        reset({ answerStudent: "" });
      }
    };

    const fetchSession = async () => {
      try {
        const data = await getPublicSession(sessionId);
        if (!cancelled) setSessionData(data);
      } catch {
        if (!cancelled) setSessionData(null);
      }
    };

    // Sumber kebenaran = server (soal published terbaru).
    // Event socket hanya pemicu; request lama yang telat balik dibuang.
    const fetchPoll = async () => {
      const reqId = ++fetchRequestRef.current;
      try {
        const data = await fetchCurrentPoll(sessionId);
        if (cancelled || reqId !== fetchRequestRef.current) return;
        applyPoll(data && data.status === "published" ? data : null);
      } catch (error) {
        if (cancelled || reqId !== fetchRequestRef.current) return;

        const status = (error as { status?: number }).status;
        if (status === 404) {
          applyPoll(null);
        }
        // Error jaringan/server lain mempertahankan tampilan terakhir.
      }
    };

    const socket = io(SOCKET_URL);
    socketRef.current = socket;
    void fetchSession();

    const onConnect = () => {
      // Kirim identitas agar server mencatat presence (sessionId, absen).
      // Dicek SEKALI saat ada pendatang absen sama — tanpa polling timer.
      const { participantId, absen } = readJoinIdentity();
      socket.emit("join_session", { sessionId, participantId, absen });
      // dipanggil juga saat reconnect -> sinkron event yang terlewat
      void fetchPoll();
    };

    const onPollCreated = (created: Poll) => {
      if (created.status !== "published" || created.session_id !== sessionId)
        return;
      fetchRequestRef.current++; // batalkan fetch lama yang masih terbang
      applyPoll(created);
    };

    // Payload: { pollId, status, poll }. Soal LAIN yang ditutup tidak boleh
    // mengosongkan soal yang sedang tampil.
    const onPollUpdated = (data: { pollId?: string; status?: string }) => {
      if (data.status === "published") {
        void fetchPoll();
        return;
      }

      if (data.pollId === currentPollIdRef.current) {
        if (data.status === "closed" || data.status === "draft") {
          fetchRequestRef.current++;
          applyPoll(null);
          return;
        }

        void fetchPoll();
      }
    };

    // Bulk update: tidak ada pollId -> tanya server lagi
    const onAllPollsUpdated = () => void fetchPoll();

    const onSessionUpdated = (s: { status: string }) => {
      if (s.status === "ended") {
        setSessionEnded(true);
        fetchRequestRef.current++;
        applyPoll(null);
      } else {
        setSessionEnded(false);
        void fetchPoll();
      }
    };

    socket.on("connect", onConnect);
    socket.on("poll_created", onPollCreated);
    socket.on("poll_updated", onPollUpdated);
    socket.on("all_polls_updated", onAllPollsUpdated);
    socket.on("session_updated", onSessionUpdated);

    return () => {
      cancelled = true;
      try {
        const { participantId, absen } = readJoinIdentity();
        if (socket.connected)
          socket.emit("leave_session", { sessionId, participantId, absen });
      } catch {
        /* abaikan */
      }
      socket.removeAllListeners();
      socket.disconnect();
      if (socketRef.current === socket) socketRef.current = null;
    };
  }, [sessionId, reset]);

  // salinan dulu, jangan .sort() langsung ke state (React Compiler yang memoize)
  const sortedOptions = poll?.options
    ? [...poll.options].sort((a, b) => a.option_order - b.option_order)
    : [];

  const onSubmitResponse = async (data: FormValues) => {
    if (!poll) return;
    setSubmitError(null);
    try {
      const participantId = localStorage.getItem("participant_id");
      if (!participantId) throw new Error("Participant ID tidak ditemukan");

      if (poll.type === "quiz" || poll.type === "polling") {
        if (!selectedOptionId) throw new Error("Pilih salah satu jawaban");
        await fetchResponsePoll(
          poll.id,
          participantId,
          data.answerStudent,
          selectedOptionId,
        );
      } else if (poll.type === "qa") {
        if (!data.answerStudent?.trim()) throw new Error("Jawaban wajib diisi");
        await fetchQuestionPoll(
          poll.id,
          participantId,
          data.answerStudent.trim(),
        );
      } else if (poll.type === "wordcloud") {
        if (!data.answerStudent?.trim()) throw new Error("Kata wajib diisi");
        await fetchWordcloudPoll(
          poll.id,
          participantId,
          data.answerStudent.trim(),
        );
      }

      writeSubmitted(poll.id);
      setIsSubmitted(true);
      toast.add({
        title: "Jawaban terkirim",
        description:
          "Jawabanmu sudah tercatat. Tunggu soal berikutnya dari guru.",
        type: "success",
      });
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 409) {
        // server bilang sudah pernah menjawab (mis. storage terhapus)
        writeSubmitted(poll.id);
        setIsSubmitted(true);
        toast.add({
          title: "Jawaban terkirim",
          description:
            "Jawabanmu sudah tercatat. Tunggu soal berikutnya dari guru.",
          type: "success",
        });
        return;
      }
      if (status === 403) {
        // participant_id bukan milik sesi ini
        try {
          localStorage.removeItem("participant_id");
          localStorage.removeItem("participant");
        } catch {
          /* abaikan */
        }
        onInvalidParticipant?.();
        return;
      }
      setSubmitError(
        err instanceof Error ? err.message : "Gagal mengirim jawaban",
      );
    }
  };

  const isChoice = poll?.type === "quiz" || poll?.type === "polling";

  return (
    <div className="min-h-screen bg-background p-4 text-foreground md:p-8">
      <div className="max-w-2xl mx-auto">
        <QuizHeader
          title={sessionData?.title ?? "Sesi langsung"}
          onLeave={() => setLeaveOpen(true)}
        />

        {submitError && (
          <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {submitError}
          </div>
        )}

        {sessionEnded ? (
          <QuizNotice
            Icon={IconClock}
            title="Sesi telah berakhir"
            text="Terima kasih sudah berpartisipasi!"
          />
        ) : !poll ? (
          <QuizNotice
            Icon={IconSchool}
            title="Menunggu soal dari guru..."
            text="Tetap di halaman ini, soal akan muncul otomatis"
          />
        ) : isSubmitted ? (
          <div className="flex flex-col items-center gap-4 py-12">
            <div className="flex size-16 items-center justify-center rounded-full bg-emerald-500/10">
              <IconCircleCheck className="size-8 text-emerald-600" />
            </div>
            <p className="text-xl font-semibold text-foreground">
              Jawaban terkirim!
            </p>
            <p className="text-sm text-muted-foreground">
              Jawabanmu sudah tercatat. Silakan tunggu soal berikutnya dari
              guru; soal baru akan muncul otomatis.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_8px_30px] shadow-black/6">
            <div className="p-6 md:p-8">
              <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-black tracking-widest text-amber-800 uppercase dark:bg-amber-950 dark:text-amber-200">
                {poll.type}
              </span>
              <h2 className="mt-4 text-xl font-bold leading-tight text-foreground md:text-2xl">
                {poll.question}
              </h2>
            </div>
            <div className="px-6 md:px-8 pb-8">
              <form
                onSubmit={handleSubmit(onSubmitResponse)}
                className="space-y-3"
              >
                {!isChoice ? (
                  <div>
                    <Textarea
                      {...register("answerStudent", {
                        required: "Jawaban wajib diisi",
                      })}
                      placeholder="Tulis jawabanmu disini..."
                      className="mt-2 min-h-36 max-h-[40vh] resize-none overflow-y-auto rounded-lg border-2 border-input bg-muted/50 px-4 py-4 text-sm shadow-none outline-none transition-all focus:border-primary focus:bg-card focus-visible:ring-0"
                    />
                    {errors.answerStudent && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.answerStudent.message}
                      </p>
                    )}
                  </div>
                ) : (
                  <>
                    <input
                      type="hidden"
                      {...register("answerStudent", {
                        required: "Pilih salah satu jawaban",
                      })}
                    />
                    <div className="space-y-3">
                      {sortedOptions.map((opt, i) => {
                        const char = String.fromCharCode(65 + i);
                        const isActive = selectedOptionId === opt.id;
                        return (
                          <QuizOption
                            key={opt.id}
                            letter={char}
                            label={opt.option_text}
                            isActive={isActive}
                            onSelect={() => {
                              setSelectedOptionId(opt.id);
                              setValue("answerStudent", opt.option_text, {
                                shouldDirty: true,
                                shouldValidate: true,
                              });
                            }}
                          />
                        );
                      })}
                    </div>
                    {errors.answerStudent && (
                      <p className="text-xs text-red-500">
                        {errors.answerStudent.message}
                      </p>
                    )}
                  </>
                )}
                <button
                  type="submit"
                  disabled={(isChoice && !selectedOptionId) || isSubmitting}
                  className="mt-6 w-full rounded-lg bg-primary p-4 text-sm font-bold text-primary-foreground transition-all hover:bg-brand-800 active:scale-[0.98] disabled:opacity-50"
                >
                  {isSubmitting ? "Mengirim..." : "Kirim Jawaban"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Dialog konfirmasi keluar sesi (slot absen langsung bebas). */}
      <AlertDialog open={leaveOpen} onOpenChange={setLeaveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Keluar dari sesi?</AlertDialogTitle>
            <AlertDialogDescription>
              Kamu akan keluar dari sesi ini dan nomor absenmu langsung bisa
              dipakai masuk kembali — tanpa waktu tunggu. Jawaban yang sudah
              terkirim tetap tersimpan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleLeaveSession}
            >
              Ya, keluar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

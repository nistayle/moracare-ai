"use client";

import { CheckCheck, Paperclip, Send } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import { ruleBasedDiagnosticEngine } from "@/lib/rule-based-diagnostic-engine";
import type { Message } from "@/types/chat";
import type { DiagnosticContext } from "@/types/diagnosis";
import type { Ticket, TicketStatus } from "@/types/ticket";

const initialQuickReplies = [
  "Semua perangkat",
  "Hanya satu perangkat",
  "Belum tahu",
];

const initialDiagnosticContext: DiagnosticContext = {
  category: "internet_unavailable",
  stage: "awaiting_scope",
  attempts: 1,
};

const initialMessages: Message[] = [
  {
    id: "welcome-1",
    conversationId: "demo-conversation",
    sender: "assistant",
    content:
      "Halo Rani, saya MoraCare AI. Saya siap membantu memeriksa kendala internet Anda dan melacak proses pemulihannya.",
    timestamp: "08:40",
    messageType: "text",
  },
  {
    id: "welcome-2",
    conversationId: "demo-conversation",
    sender: "assistant",
    content:
      "Anda dapat menjelaskan masalah yang sedang terjadi atau memilih salah satu pilihan berikut.",
    timestamp: "08:40",
    messageType: "text",
  },
  {
    id: "sample-customer",
    conversationId: "demo-conversation",
    sender: "customer",
    content: "Internet saya tiba-tiba mati sejak pagi.",
    timestamp: "08:41",
    messageType: "text",
  },
  {
    id: "sample-assistant",
    conversationId: "demo-conversation",
    sender: "assistant",
    content:
      "Baik, Rani. Saya bantu periksa. Apakah semua perangkat tidak bisa terhubung ke internet?",
    timestamp: "08:41",
    messageType: "text",
  },
];

interface ChatWindowProps {
  ticket: Ticket | null;
  onCreateTicket: (issueCategory: string, description: string) => void;
  onAssignTechnician: () => void;
  onRestoreService: () => void;
  onConfirmResolution: () => void;
  onReportUnresolved: () => void;
  onSubmitFeedback: (feedback: string) => void;
}

const statusReplies: Partial<Record<TicketStatus, string[]>> = {
  "Ticket Created": ["Simulasikan penugasan", "Cek Status Tiket"],
  "In Progress": [
    "Simulasikan penugasan",
    "Simulasikan pemulihan",
    "Cek Status Tiket",
  ],
  "Technician Assigned": ["Simulasikan pemulihan", "Cek Status Tiket"],
  "Service Restored": ["Ya, sudah normal", "Belum, masih bermasalah"],
  Resolved: ["Puasan", "Cukup puas", "Tidak puas"],
};

const statusMessage: Partial<Record<TicketStatus, string>> = {
  "Ticket Created":
    "Tiket laporan berhasil dibuat. Tim teknis dapat mulai meninjau kondisi layanan.",
  "In Progress":
    "Masalah belum selesai. Tiket kembali ditinjau oleh tim teknis.",
  "Technician Assigned":
    "Teknisi telah ditugaskan untuk memeriksa layanan Anda.",
  "Service Restored":
    "Kami menerima pembaruan bahwa layanan telah dipulihkan. Apakah koneksi internet sudah kembali normal?",
  Resolved:
    "Terima kasih. Tiket diselesaikan setelah Anda mengonfirmasi koneksi sudah normal.",
};

function statusText(ticket: Ticket) {
  const labels: Record<TicketStatus, string> = {
    "Report Received": "Laporan diterima",
    Diagnosing: "Sedang didiagnosa",
    "Ticket Created": "Tiket dibuat",
    "In Progress": "Dalam penanganan",
    "Technician Assigned": "Teknisi ditugaskan",
    "Service Restored": "Menunggu konfirmasi pelanggan",
    "Customer Confirmation": "Menunggu konfirmasi pelanggan",
    Resolved: "Selesai",
  };
  return `${ticket.id} — ${labels[ticket.status]}. Pembaruan terakhir: ${ticket.updatedAt}.`;
}

export function ChatWindow({
  ticket,
  onCreateTicket,
  onAssignTechnician,
  onRestoreService,
  onConfirmResolution,
  onReportUnresolved,
  onSubmitFeedback,
}: ChatWindowProps) {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [diagnosticContext, setDiagnosticContext] = useState(
    initialDiagnosticContext,
  );
  const [quickReplies, setQuickReplies] = useState(initialQuickReplies);
  const scrollAnchorRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousTicketStatusRef = useRef(ticket?.status);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!ticket) return;
    if (previousTicketStatusRef.current === ticket.status) return;

    previousTicketStatusRef.current = ticket.status;
    const timer = setTimeout(() => {
      const message = statusMessage[ticket.status];
      if (message) {
        setMessages((current) => [
          ...current,
          {
            id: `ticket-update-${ticket.status}-${Date.now()}`,
            conversationId: "demo-conversation",
            sender: "assistant",
            content: message,
            timestamp: new Date().toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            messageType: "text",
          },
        ]);
      }

      if (statusReplies[ticket.status]) {
        setQuickReplies(statusReplies[ticket.status] ?? []);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [ticket]);

  const sendMessage = (content: string) => {
    const trimmedContent = content.trim();
    if (!trimmedContent || isTyping) return;

    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);

    setMessages((current) => [
      ...current,
      {
        id: `message-${Date.now()}`,
        conversationId: "demo-conversation",
        sender: "customer",
        content: trimmedContent,
        timestamp: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        messageType: "text",
      },
    ]);
    setDraft("");
    setIsTyping(true);

    replyTimerRef.current = setTimeout(() => {
      const normalized = trimmedContent.toLowerCase();

      if (normalized === "buat tiket") {
        onCreateTicket(
          "Koneksi Internet",
          "Panduan dasar belum mengatasi kendala internet.",
        );
        setIsTyping(false);
        return;
      }

      if (
        normalized.includes("cek status") ||
        normalized.includes("status tiket")
      ) {
        setMessages((current) => [
          ...current,
          {
            id: `status-${Date.now()}`,
            conversationId: "demo-conversation",
            sender: "assistant",
            content: ticket
              ? statusText(ticket)
              : "Belum ada tiket aktif. Silakan lakukan diagnosa terlebih dahulu.",
            timestamp: new Date().toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            messageType: "text",
          },
        ]);
        setIsTyping(false);
        return;
      }

      if (normalized.includes("simulasikan penugasan")) {
        onAssignTechnician();
        setIsTyping(false);
        return;
      }

      if (normalized.includes("simulasikan pemulihan")) {
        onRestoreService();
        setIsTyping(false);
        return;
      }

      if (normalized === "ya, sudah normal") {
        onConfirmResolution();
        setIsTyping(false);
        return;
      }

      if (normalized === "belum, masih bermasalah") {
        onReportUnresolved();
        setIsTyping(false);
        return;
      }

      if (
        normalized === "puasan" ||
        normalized === "cukup puas" ||
        normalized === "tidak puas"
      ) {
        onSubmitFeedback(trimmedContent);
        setMessages((current) => [
          ...current,
          {
            id: `feedback-${Date.now()}`,
            conversationId: "demo-conversation",
            sender: "assistant",
            content:
              "Terima kasih. Feedback Anda telah dicatat untuk membantu meningkatkan layanan.",
            timestamp: new Date().toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            messageType: "text",
          },
        ]);
        setQuickReplies(["Laporkan Gangguan"]);
        setIsTyping(false);
        return;
      }

      const result = ruleBasedDiagnosticEngine.process(
        diagnosticContext,
        trimmedContent,
      );

      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          conversationId: "demo-conversation",
          sender: "assistant",
          content: result.response,
          timestamp: new Date().toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          messageType: "text",
        },
      ]);
      setDiagnosticContext(result.context);
      setQuickReplies(result.quickReplies);
      setIsTyping(false);
    }, 850);
  };

  const submitMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;
    sendMessage(content);
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-[#f7f9f8]">
      <div
        className="chat-pattern flex-1 overflow-y-auto px-4 py-5 sm:px-6"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Percakapan MoraCare"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          <div className="mx-auto mb-2 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-[11px] font-medium text-slate-500 shadow-sm">
            Hari ini
          </div>

          {messages.map((message) => {
            const isCustomer = message.sender === "customer";
            return (
              <div
                key={message.id}
                className={`flex ${isCustomer ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm sm:max-w-[75%] ${
                    isCustomer
                      ? "rounded-br-md bg-[#DCFCE7] text-slate-900"
                      : "rounded-bl-md bg-white text-slate-800"
                  }`}
                >
                  <p>{message.content}</p>
                  <div
                    className={`mt-1 flex items-center gap-1 text-[10px] ${
                      isCustomer ? "justify-end text-emerald-800" : "text-slate-400"
                    }`}
                  >
                    {message.timestamp}
                    {isCustomer && <CheckCheck size={13} />}
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && <TypingIndicator />}

          <div ref={scrollAnchorRef} />

          <div
            className="mt-2 flex flex-wrap gap-2"
            role="group"
            aria-label="Pilihan balasan cepat"
          >
            {quickReplies.map((action) => (
              <button
                key={action}
                type="button"
                onClick={() => sendMessage(action)}
                disabled={isTyping}
                className="rounded-full border border-emerald-200 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50"
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      </div>

      <form
        onSubmit={submitMessage}
        className="shrink-0 border-t border-slate-200 bg-white px-3 py-3 sm:px-5"
      >
        <div className="mx-auto flex max-w-3xl items-center gap-2">
          <button
            type="button"
            aria-label="Tambahkan lampiran"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100"
          >
            <Paperclip size={20} />
          </button>
          <label className="sr-only" htmlFor="chat-message">
            Tulis pesan
          </label>
          <input
            id="chat-message"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Tulis pesan..."
            autoComplete="off"
            enterKeyHint="send"
            className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100"
          />
          <button
            type="submit"
            aria-label="Kirim pesan"
            disabled={!draft.trim() || isTyping}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16A34A] text-white shadow-sm transition hover:bg-[#15803D] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            <Send size={19} />
          </button>
        </div>
      </form>
    </section>
  );
}

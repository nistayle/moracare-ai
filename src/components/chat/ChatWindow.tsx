"use client";

import { CheckCheck, Paperclip, Send } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { IncidentCardMessage } from "@/components/chat/IncidentCardMessage";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import { mockIncidentService } from "@/lib/incident-service";
import { demoIncidents } from "@/lib/mock-data/incidents";
import { TicketSelectionMessage } from "@/components/chat/TicketSelectionMessage";
import { TicketTrackingMessage } from "@/components/chat/TicketTrackingMessage";
import { TechnicianCardMessage } from "@/components/chat/TechnicianCardMessage";
import { ruleBasedDiagnosticEngine } from "@/lib/rule-based-diagnostic-engine";
import type { Message } from "@/types/chat";
import type { DiagnosticContext } from "@/types/diagnosis";
import type { Ticket, TicketStatus } from "@/types/ticket";

const menuQuickReplies = [
  "Laporkan Masalah Internet",
  "Lacak Tiket Saya",
  "Cek Insiden Area",
  "Hubungi Customer Service",
];

const serviceQuickReplies = ["MyRepublic Fiber", "MyRepublic Air"];

const issueQuickReplies = [
  "Internet mati",
  "Internet lambat",
  "Koneksi sering terputus",
  "Router atau modem bermasalah",
  "Masalah lain",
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
  {
    id: "sample-technician",
    conversationId: "demo-conversation",
    sender: "assistant",
    content: "Informasi teknisi tersedia.",
    timestamp: "10:18",
    messageType: "technician-card",
    ticketId: "MR-20261226-1208",
  },
];

interface ChatWindowProps {
  ticket: Ticket | null;
  onCreateTicket: (
    issueCategory: string,
    description: string,
    serviceType: "MyRepublic Fiber" | "MyRepublic Air",
  ) => void;
  onConfirmResolution: () => void;
  onReportUnresolved: () => void;
  onSubmitFeedback: (feedback: string) => void;
}

type ChatStage =
  | "menu"
  | "service-selection"
  | "diagnosis"
  | "ticket-tracking";

const statusReplies: Partial<Record<TicketStatus, string[]>> = {
  "Report Received": ["Cek Status Tiket"],
  "Diagnosis in Progress": ["Cek Status Tiket"],
  "Incident Verification": ["Cek Status Tiket"],
  "Ticket Escalated": ["Cek Status Tiket"],
  "Technician Scheduled": ["Cek Status Tiket"],
  "Technician On Progress": ["Cek Status Tiket"],
  "Resolution Pending Confirmation": [
    "Ya, sudah normal",
    "Belum, masih bermasalah",
  ],
  Resolved: ["Puasan", "Cukup puas", "Tidak puas"],
};

const statusMessage: Partial<Record<TicketStatus, string>> = {
  "Report Received":
    "Laporan Anda telah diterima dan masuk ke perjalanan layanan.",
  "Diagnosis in Progress":
    "Diagnosa laporan sedang dilakukan.",
  "Incident Verification":
    "Laporan Anda sedang dicocokkan dengan informasi insiden simulasi.",
  "Ticket Escalated":
    "Laporan Anda telah diteruskan ke tim teknis.",
  "Technician Scheduled":
    "Kunjungan teknisi telah dijadwalkan.",
  "Technician On Progress":
    "Teknisi sedang melakukan pemeriksaan dan penanganan.",
  "Resolution Pending Confirmation":
    "Kami menerima pembaruan bahwa layanan telah dipulihkan. Apakah koneksi internet sudah kembali normal?",
  Resolved:
    "Terima kasih. Tiket diselesaikan setelah Anda mengonfirmasi koneksi sudah normal.",
};

export function ChatWindow({
  ticket,
  onCreateTicket,
  onConfirmResolution,
  onReportUnresolved,
  onSubmitFeedback,
}: ChatWindowProps) {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [chatStage, setChatStage] = useState<ChatStage>("menu");
  const [selectedService, setSelectedService] = useState<
    "MyRepublic Fiber" | "MyRepublic Air" | null
  >(null);
  const [diagnosticContext, setDiagnosticContext] = useState(
    initialDiagnosticContext,
  );
  const [quickReplies, setQuickReplies] = useState(menuQuickReplies);
  const scrollAnchorRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousTicketStatusRef = useRef(ticket?.status);
  const previousTicketIdRef = useRef(ticket?.id);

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

      if (
        ticket.technician &&
        (ticket.status === "Technician Scheduled" ||
          ticket.status === "Technician On Progress")
      ) {
        setMessages((current) => [
          ...current,
          {
            id: `technician-card-${ticket.id}-${Date.now()}`,
            conversationId: "demo-conversation",
            sender: "assistant",
            content: "Informasi teknisi tersedia.",
            timestamp: new Date().toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            messageType: "technician-card",
            ticketId: ticket.id,
          },
        ]);
      }

      if (statusReplies[ticket.status]) {
        setQuickReplies(statusReplies[ticket.status] ?? []);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [ticket]);

  useEffect(() => {
    if (!ticket) return;
    if (previousTicketIdRef.current === ticket.id) return;

    previousTicketIdRef.current = ticket.id;
    const timer = setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          id: `ticket-tracker-${ticket.id}-${Date.now()}`,
          conversationId: "demo-conversation",
          sender: "assistant",
          content: "Perjalanan tiket tersedia.",
          timestamp: new Date().toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          messageType: "ticket-tracker",
          ticketId: ticket.id,
        },
      ]);
      setChatStage("ticket-tracking");
      setQuickReplies(["Cek Status Tiket", "Laporkan Masalah Internet"]);
    }, 0);

    return () => clearTimeout(timer);
  }, [ticket]);

  const appendAssistantText = (content: string) => {
    setMessages((current) => [
      ...current,
      {
        id: `assistant-${Date.now()}`,
        conversationId: "demo-conversation",
        sender: "assistant",
        content,
        timestamp: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        messageType: "text",
      },
    ]);
  };

  const appendTicketSelection = () => {
    if (!ticket) {
      appendAssistantText(
        "Belum ada tiket aktif. Silakan laporkan masalah internet terlebih dahulu.",
      );
      return;
    }

    setMessages((current) => [
      ...current,
      {
        id: `ticket-selection-${ticket.id}-${Date.now()}`,
        conversationId: "demo-conversation",
        sender: "assistant",
        content: "Pilih tiket untuk dilacak.",
        timestamp: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        messageType: "ticket-selection",
        ticketId: ticket.id,
      },
    ]);
  };

  const appendTicketTracker = () => {
    if (!ticket) {
      appendAssistantText(
        "Belum ada tiket aktif. Silakan laporkan masalah internet terlebih dahulu.",
      );
      return;
    }

    setMessages((current) => [
      ...current,
      {
        id: `ticket-tracker-${ticket.id}-${Date.now()}`,
        conversationId: "demo-conversation",
        sender: "assistant",
        content: "Perjalanan tiket tersedia.",
        timestamp: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        messageType: "ticket-tracker",
        ticketId: ticket.id,
      },
    ]);
  };

  const appendIncidentCard = () => {
    const incident = mockIncidentService.findMatch({
      area: "Semarang Demo Area",
      serviceType: selectedService ?? "MyRepublic Fiber",
      issueCategory: "Koneksi Internet",
    });

    if (!incident) {
      appendAssistantText(
        "Belum ada insiden terverifikasi untuk layanan dan area ini pada data simulasi.",
      );
      return;
    }

    setMessages((current) => [
      ...current,
      {
        id: `incident-${incident.id}-${Date.now()}`,
        conversationId: "demo-conversation",
        sender: "assistant",
        content: "Insiden area simulasi tersedia.",
        timestamp: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        messageType: "incident-card",
        incidentId: incident.id,
      },
    ]);
  };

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

      if (
        normalized === "laporkan masalah internet" ||
        normalized === "laporkan gangguan"
      ) {
        setChatStage("service-selection");
        setSelectedService(null);
        setQuickReplies(serviceQuickReplies);
        appendAssistantText(
          "Pilih jenis layanan yang mengalami kendala.",
        );
        setIsTyping(false);
        return;
      }

      if (normalized === "lacak tiket saya") {
        appendTicketSelection();
        setChatStage("ticket-tracking");
        setQuickReplies(["Cek Status Tiket", "Laporkan Masalah Internet"]);
        setIsTyping(false);
        return;
      }

      if (normalized === "cek tiket" || normalized === "cek status tiket") {
        appendTicketTracker();
        setChatStage("ticket-tracking");
        setQuickReplies(["Cek Status Tiket", "Laporkan Masalah Internet"]);
        setIsTyping(false);
        return;
      }

      if (normalized.startsWith("pilih tiket")) {
        appendTicketTracker();
        setChatStage("ticket-tracking");
        setQuickReplies(["Cek Status Tiket", "Laporkan Masalah Internet"]);
        setIsTyping(false);
        return;
      }

      if (normalized === "cek insiden area") {
        appendIncidentCard();
        setQuickReplies(menuQuickReplies);
        setIsTyping(false);
        return;
      }

      if (normalized === "hubungi customer service") {
        appendAssistantText(
          "Baik. Untuk bantuan lanjutan, petugas layanan dapat melanjutkan laporan Anda. Tiket aktif tetap tersedia di perjalanan layanan.",
        );
        setQuickReplies(menuQuickReplies);
        setIsTyping(false);
        return;
      }

      if (chatStage === "service-selection") {
        if (
          normalized === "myrepublic fiber" ||
          normalized === "myrepublic air"
        ) {
          const service =
            normalized === "myrepublic fiber"
              ? "MyRepublic Fiber"
              : "MyRepublic Air";
          setSelectedService(service);
          setChatStage("diagnosis");
          setDiagnosticContext({
            category: null,
            stage: "idle",
            attempts: 0,
          });
          setQuickReplies(issueQuickReplies);
          appendAssistantText(
            `Baik, layanan ${service} dipilih. Pilih kondisi yang paling sesuai.`,
          );
        } else {
          appendAssistantText(
            "Silakan pilih MyRepublic Fiber atau MyRepublic Air.",
          );
          setQuickReplies(serviceQuickReplies);
        }
        setIsTyping(false);
        return;
      }

      if (normalized === "buat tiket") {
        onCreateTicket(
          "Koneksi Internet",
          "Panduan dasar belum mengatasi kendala internet.",
          selectedService ?? "MyRepublic Fiber",
        );
        setChatStage("ticket-tracking");
        setQuickReplies(["Cek Status Tiket", "Laporkan Masalah Internet"]);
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

      appendAssistantText(result.response);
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
            if (
              message.messageType === "ticket-selection" &&
              ticket &&
              !isCustomer
            ) {
              return (
                <div key={message.id} className="flex justify-start">
                  <TicketSelectionMessage
                    ticket={ticket}
                    onSelect={(ticketId) =>
                      sendMessage(`Pilih tiket ${ticketId}`)
                    }
                  />
                </div>
              );
            }

            if (
              message.messageType === "ticket-tracker" &&
              ticket &&
              !isCustomer
            ) {
              return (
                <div key={message.id} className="flex justify-start">
                  <TicketTrackingMessage ticket={ticket} />
                </div>
              );
            }

            if (
              message.messageType === "incident-card" &&
              message.incidentId &&
              !isCustomer
            ) {
              const incident = demoIncidents.find(
                (item) => item.id === message.incidentId,
              );
              if (incident) {
                return (
                  <div key={message.id} className="flex justify-start">
                    <IncidentCardMessage incident={incident} />
                  </div>
                );
              }
            }

            if (
              message.messageType === "technician-card" &&
              ticket?.technician &&
              !isCustomer
            ) {
              return (
                <div key={message.id} className="flex justify-start">
                  <TechnicianCardMessage ticket={ticket} />
                </div>
              );
            }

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

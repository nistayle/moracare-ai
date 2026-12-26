import type { DiagnosticEngine } from "./diagnostic-engine";
import type {
  DiagnosticCategory,
  DiagnosticContext,
  DiagnosticResult,
  DiagnosticStage,
} from "../types/diagnosis";

const POTENTIAL_NETWORK_TERMS = [
  "gangguan jaringan",
  "gangguan area",
  "gangguan di area",
  "gangguan wilayah",
  "tetangga",
  "sektor",
  "beberapa rumah",
  "satu wilayah",
  "area saya",
  "di sekitar",
];

const WIFI_TERMS = [
  "wifi",
  "wi-fi",
  "sinyal wifi",
  "tidak bisa terhubung ke wifi",
  "tidak bisa tersambung ke wifi",
];

const SLOW_TERMS = [
  "lambat",
  "lemot",
  "pelan",
  "buffering",
  "sering terputus",
  "putus-putus",
  "koneksi sering",
];

const UNSTABLE_TERMS = [
  "sering terputus",
  "putus-putus",
  "koneksi sering",
  "tidak stabil",
  "fluktuatif",
];

const ROUTER_TERMS = [
  "router",
  "modem",
  "lampu los",
  "los merah",
  "lampu router",
];

const OTHER_TERMS = [
  "masalah lain",
  "lainnya",
  "bukan internet",
];

const UNAVAILABLE_TERMS = [
  "internet mati",
  "internet tidak ada",
  "tidak ada internet",
  "tidak bisa internet",
  "internet tidak bisa",
  "internet offline",
  "offline",
  "tidak terhubung",
  "koneksi hilang",
];

const ALL_DEVICE_TERMS = [
  "semua perangkat",
  "semua hp",
  "semua telepon",
  "seluruh perangkat",
  "semua gadget",
];

const ONE_DEVICE_TERMS = [
  "satu perangkat",
  "hanya satu",
  "hanya satu hp",
  "hanya satu telepon",
  "satu hp",
];

const SOLVED_TERMS = [
  "sudah normal",
  "sudah kembali",
  "kembali normal",
  "berhasil",
  "sudah bisa",
  "tidak lagi",
];

const FAILED_TERMS = [
  "masih bermasalah",
  "masih gagal",
  "belum normal",
  "belum berhasil",
  "tetap tidak bisa",
  "masih tidak bisa",
];

function includesAny(message: string, terms: string[]) {
  return terms.some((term) => message.includes(term));
}

function buildResult(
  context: DiagnosticContext,
  category: DiagnosticCategory,
  response: string,
  quickReplies: string[],
  ticketRecommended = false,
  resolved = false,
): DiagnosticResult {
  return {
    context,
    category,
    response,
    quickReplies,
    ticketRecommended,
    resolved,
  };
}

function withStage(
  context: DiagnosticContext,
  stage: DiagnosticStage,
  updates: Partial<DiagnosticContext> = {},
): DiagnosticContext {
  return {
    ...context,
    stage,
    ...updates,
  };
}

export class RuleBasedDiagnosticEngine implements DiagnosticEngine {
  classify(message: string): DiagnosticCategory {
    const normalized = message.toLowerCase();

    if (includesAny(normalized, POTENTIAL_NETWORK_TERMS)) {
      return "potential_network_disruption";
    }

    if (includesAny(normalized, WIFI_TERMS)) {
      return "wifi_issue";
    }

    if (includesAny(normalized, UNSTABLE_TERMS)) {
      return "unstable_connection";
    }

    if (includesAny(normalized, SLOW_TERMS)) {
      return "slow_internet";
    }

    if (includesAny(normalized, ROUTER_TERMS)) {
      return "router_modem_issue";
    }

    if (includesAny(normalized, OTHER_TERMS)) {
      return "other_issue";
    }

    if (includesAny(normalized, UNAVAILABLE_TERMS)) {
      return "internet_unavailable";
    }

    if (
      normalized.includes("internet") &&
      includesAny(normalized, ["mati", "offline", "tidak ada", "hilang"])
    ) {
      return "internet_unavailable";
    }

    return "unknown_issue";
  }

  process(
    context: DiagnosticContext,
    message: string,
  ): DiagnosticResult {
    const normalized = message.toLowerCase().trim();

    if (context.stage === "awaiting_scope") {
      if (includesAny(normalized, ALL_DEVICE_TERMS)) {
        if (context.category === "slow_internet") {
          return this.askConnectionType(context);
        }
        if (context.category === "unstable_connection") {
          return this.askReboot(context);
        }
        return this.askRouterState(context, "all");
      }

      if (includesAny(normalized, ONE_DEVICE_TERMS)) {
        return this.askDeviceRestart(context, "one");
      }

      if (
        normalized.includes("belum tahu") ||
        normalized.includes("tidak tahu")
      ) {
        return buildResult(
          context,
          context.category ?? "unknown_issue",
          "Tidak masalah. Silakan periksa apakah perangkat lain juga mengalami kendala. Apakah semua perangkat tidak bisa terhubung?",
          ["Semua perangkat", "Hanya satu perangkat"],
        );
      }

      const category = this.classify(normalized);
      if (category !== "unknown_issue") {
        return this.startDiagnosis(context, category);
      }
    }

    if (context.stage === "awaiting_router_power") {
      if (includesAny(normalized, ONE_DEVICE_TERMS)) {
        return this.askDeviceRestart(context, "one");
      }

      if (
        normalized.includes("mati") ||
        normalized.includes("tidak menyala") ||
        normalized.includes("belum menyala")
      ) {
        return buildResult(
          withStage(context, "awaiting_router_power", {
            attempts: context.attempts + 1,
          }),
          "router_modem_issue",
          "Pastikan kabel daya modem/router terpasang dengan baik, lalu tekan tombol daya. Setelah menyala, apakah lampu indikator terlihat normal?",
          ["Sudah menyala", "Masih mati"],
        );
      }

      if (
        normalized.includes("menyala") ||
        normalized.includes("sudah") ||
        normalized.includes("normal")
      ) {
        return this.askIndicator(context);
      }

      if (
        normalized.includes("belum tahu") ||
        normalized.includes("tidak tahu")
      ) {
        return buildResult(
          context,
          "router_modem_issue",
          "Pastikan modem/router terhubung ke daya. Apakah perangkat sudah menyala?",
          ["Router menyala", "Router mati"],
        );
      }
    }

    if (context.stage === "awaiting_indicator") {
      if (
        normalized.includes("merah") ||
        normalized.includes("berkedip") ||
        normalized.includes("tidak normal")
      ) {
        return this.recommendTicket(context);
      }

      if (
        normalized.includes("normal") ||
        normalized.includes("hijau") ||
        normalized.includes("tidak merah")
      ) {
        return this.askOtherDevices(context);
      }

      if (
        normalized.includes("belum tahu") ||
        normalized.includes("tidak tahu")
      ) {
        return buildResult(
          context,
          "router_modem_issue",
          "Periksa lampu LOS pada router. Lampu hijau atau normal biasanya menunjukkan jalur layanan baik.",
          ["Lampu normal", "Lampu merah atau berkedip"],
        );
      }
    }

    if (context.stage === "awaiting_other_devices") {
      if (includesAny(normalized, ALL_DEVICE_TERMS)) {
        return this.askReboot(context);
      }

      if (includesAny(normalized, ONE_DEVICE_TERMS)) {
        return this.askDeviceRestart(context, "one");
      }

      if (
        normalized.includes("belum tahu") ||
        normalized.includes("tidak tahu")
      ) {
        return buildResult(
          context,
          context.category ?? "internet_unavailable",
          "Silakan periksa perangkat lain. Apakah semua perangkat mengalami kendala yang sama?",
          ["Semua perangkat", "Hanya satu perangkat"],
        );
      }
    }

    if (context.stage === "awaiting_connection_type") {
      if (
        normalized.includes("wifi") ||
        normalized.includes("wi-fi") ||
        normalized.includes("nirkabel")
      ) {
        return this.askReboot(context);
      }

      if (
        normalized.includes("kabel") ||
        normalized.includes("lan") ||
        normalized.includes("wired")
      ) {
        return buildResult(
          withStage(context, "awaiting_reboot_result", {
            attempts: context.attempts + 1,
          }),
          "slow_internet",
          "Pastikan kabel LAN terpasang kencang pada router dan perangkat. Setelah itu, coba ulangi tes kecepatan. Apakah kondisi sudah membaik?",
          ["Sudah normal", "Masih bermasalah"],
        );
      }

      if (
        normalized.includes("belum tahu") ||
        normalized.includes("tidak tahu")
      ) {
        return buildResult(
          context,
          "slow_internet",
          "Pilih koneksi yang digunakan saat internet terasa lambat.",
          ["WiFi", "Kabel LAN"],
        );
      }
    }

    if (context.stage === "awaiting_router_state") {
      if (
        normalized.includes("los merah") ||
        normalized.includes("lampu merah") ||
        normalized.includes("merah")
      ) {
        const nextContext = withStage(context, "ticket_recommended", {
          attempts: context.attempts + 1,
        });
        return buildResult(
          nextContext,
          "potential_network_disruption",
          "Lampu LOS merah mengindikasikan kemungkinan gangguan jaringan pada jalur layanan. Saya sarankan membuat tiket laporan agar tim teknis dapat memeriksa lebih lanjut.",
          ["Buat Tiket", "Coba panduan lagi"],
          true,
        );
      }

      if (
        normalized.includes("normal") ||
        normalized.includes("hijau") ||
        normalized.includes("tidak merah")
      ) {
        return this.askReboot(context);
      }

      if (
        normalized.includes("belum tahu") ||
        normalized.includes("tidak tahu")
      ) {
        return buildResult(
          context,
          context.category ?? "unknown_issue",
          "Periksa router Anda. Lampu LOS biasanya berwarna hijau saat jalur normal. Jika LOS berwarna merah atau berkedip terus, pilih “Lampu LOS merah”.",
          ["Lampu LOS merah", "Lampu LOS normal"],
        );
      }
    }

    if (context.stage === "awaiting_reboot_result") {
      if (includesAny(normalized, SOLVED_TERMS)) {
        return this.resolve(context);
      }

      if (includesAny(normalized, FAILED_TERMS)) {
        return this.recommendTicket(context);
      }

      return buildResult(
        context,
        context.category ?? "unknown_issue",
        "Setelah router dinyalakan kembali, apakah koneksi sudah kembali normal?",
        ["Sudah normal", "Masih bermasalah"],
      );
    }

    if (context.stage === "awaiting_device_restart") {
      if (includesAny(normalized, SOLVED_TERMS)) {
        return this.resolve(context);
      }

      if (includesAny(normalized, FAILED_TERMS)) {
        return this.recommendTicket(context);
      }

      return buildResult(
        context,
        context.category ?? "unknown_issue",
        "Silakan restart perangkat yang bermasalah, lalu coba buka situs atau aplikasi. Apakah kondisi sudah normal?",
        ["Sudah normal", "Masih bermasalah"],
      );
    }

    if (context.stage === "awaiting_wifi_state") {
      if (
        normalized.includes("terhubung") &&
        (normalized.includes("tidak ada internet") ||
          normalized.includes("internet tidak ada") ||
          normalized.includes("tidak bisa buka") ||
          normalized.includes("tidak bisa internet"))
      ) {
        return this.askReboot(context);
      }

      if (
        normalized.includes("tidak terlihat") ||
        normalized.includes("tidak ada wifi") ||
        normalized.includes("tidak menemukan")
      ) {
        return this.askDeviceRestart(context, "one");
      }

      if (includesAny(normalized, SOLVED_TERMS)) {
        return this.resolve(context);
      }

      return buildResult(
        context,
        "wifi_issue",
        "Apakah perangkat terlihat terhubung ke WiFi, tetapi internet tidak bisa dibuka? Atau nama WiFi tidak terlihat?",
        ["WiFi terhubung, internet tidak ada", "Nama WiFi tidak terlihat"],
      );
    }

    if (context.stage === "awaiting_network_confirmation") {
      if (
        normalized.includes("masih") ||
        normalized.includes("belum") ||
        normalized.includes("tetap") ||
        normalized.includes("ya")
      ) {
        return this.recommendTicket(context);
      }

      if (
        normalized.includes("tidak") ||
        normalized.includes("sudah") ||
        normalized.includes("normal")
      ) {
        return this.resolve(context);
      }

      return buildResult(
        context,
        "potential_network_disruption",
        "Apakah gangguan masih terjadi setelah beberapa saat?",
        ["Masih bermasalah", "Sudah normal"],
      );
    }

    if (context.stage === "awaiting_unknown_detail") {
      const category = this.classify(normalized);
      if (category !== "unknown_issue") {
        return this.startDiagnosis(context, category);
      }

      return buildResult(
        context,
        "unknown_issue",
        "Saya belum cukup memahami kendalanya. Pilih kondisi yang paling mendekati:",
        [
          "Internet mati",
          "Internet lambat",
          "WiFi tidak terhubung",
          "Gangguan di area",
        ],
      );
    }

    if (context.stage === "awaiting_unstable_detail") {
      const category = this.classify(normalized);
      if (category !== "unknown_issue") {
        return this.startDiagnosis(context, category);
      }
    }

    if (context.stage === "ticket_recommended") {
      if (
        normalized.includes("panduan") ||
        normalized.includes("coba lagi")
      ) {
        return this.startDiagnosis(
          withStage(context, "idle", {
            category: null,
            attempts: 0,
          }),
          "internet_unavailable",
        );
      }

      return buildResult(
        withStage(context, "ticket_recommended"),
        context.category ?? "unknown_issue",
        "Saya telah menyiapkan ringkasan diagnosa. Pada MVP ini, pengajuan tiket belum terhubung ke sistem operasional. Saya sarankan membuat tiket melalui petugas layanan.",
        ["Buat Tiket", "Coba panduan lagi"],
        true,
      );
    }

    if (context.stage === "resolved") {
      if (normalized === "laporkan gangguan") {
        return this.startDiagnosis(
          withStage(context, "idle", {
            category: null,
            attempts: 0,
          }),
          "internet_unavailable",
        );
      }

      if (
        normalized.includes("gangguan") ||
        normalized.includes("internet") ||
        normalized.includes("wifi")
      ) {
        return this.startDiagnosis(
          withStage(context, "idle", {
            category: null,
            attempts: 0,
          }),
          this.classify(normalized),
        );
      }

      return buildResult(
        withStage(context, "idle", {
          category: null,
          attempts: 0,
        }),
        "unknown_issue",
        "Baik. Silakan jelaskan kendala baru yang ingin diperiksa.",
        ["Laporkan Gangguan", "Internet Lambat", "WiFi Tidak Terhubung"],
      );
    }

    const category = this.classify(normalized);
    if (category === "unknown_issue") {
      const nextContext = withStage(context, "awaiting_unknown_detail", {
        category: null,
        attempts: context.attempts + 1,
      });
      return buildResult(
        nextContext,
        "unknown_issue",
        "Saya belum cukup memahami kendalanya. Pilih kondisi yang paling mendekati:",
        [
          "Internet mati",
          "Internet lambat",
          "WiFi tidak terhubung",
          "Gangguan di area",
        ],
      );
    }

    return this.startDiagnosis(context, category);
  }

  private startDiagnosis(
    context: DiagnosticContext,
    category: DiagnosticCategory,
  ): DiagnosticResult {
    const nextContext = withStage(context, "idle", {
      category,
      attempts: context.attempts + 1,
    });

    if (category === "internet_unavailable") {
      return buildResult(
        withStage(nextContext, "awaiting_router_power"),
        category,
        "Baik, saya bantu periksa. Apakah modem atau router sudah menyala?",
        ["Router menyala", "Router mati", "Belum tahu"],
      );
    }

    if (category === "slow_internet") {
      return buildResult(
        withStage(nextContext, "awaiting_scope"),
        category,
        "Saya bantu identifikasi kendalanya. Apakah koneksi lambat terjadi pada semua perangkat?",
        ["Semua perangkat", "Hanya satu perangkat", "Belum tahu"],
      );
    }

    if (category === "unstable_connection") {
      return buildResult(
        withStage(nextContext, "awaiting_scope"),
        category,
        "Saya bantu periksa kestabilan koneksi. Apakah putus-putus terjadi pada semua perangkat?",
        ["Semua perangkat", "Hanya satu perangkat", "Belum tahu"],
      );
    }

    if (category === "router_modem_issue") {
      return buildResult(
        withStage(nextContext, "awaiting_router_power"),
        category,
        "Mari kita periksa router/modem. Apakah perangkat sudah menyala?",
        ["Router menyala", "Router mati", "Belum tahu"],
      );
    }

    if (category === "other_issue") {
      return buildResult(
        withStage(nextContext, "awaiting_unknown_detail"),
        category,
        "Silakan jelaskan masalah yang terjadi secara singkat. Pilih kondisi yang paling mendekati:",
        [
          "Internet mati",
          "Internet lambat",
          "Koneksi sering terputus",
          "Router atau modem bermasalah",
        ],
      );
    }

    if (category === "wifi_issue") {
      return buildResult(
        withStage(nextContext, "awaiting_wifi_state"),
        category,
        "Mari kita periksa kondisi WiFi. Apakah perangkat sudah terhubung ke WiFi, tetapi internet tidak bisa dibuka?",
        [
          "WiFi terhubung, internet tidak ada",
          "Nama WiFi tidak terlihat",
          "Sudah normal",
        ],
      );
    }

    if (category === "potential_network_disruption") {
      return buildResult(
        withStage(nextContext, "awaiting_network_confirmation"),
        category,
        "Simulasi pemeriksaan: terdapat indikasi gangguan jaringan di area layanan Anda. Tim terkait sedang melakukan penanganan, jadi Anda tidak perlu membuat laporan berulang. Apakah gangguan masih terjadi?",
        ["Masih bermasalah", "Sudah normal"],
      );
    }

    return buildResult(
      withStage(nextContext, "awaiting_unknown_detail"),
      "unknown_issue",
      "Saya belum cukup memahami kendalanya. Pilih kondisi yang paling mendekati:",
      [
        "Internet mati",
        "Internet lambat",
        "WiFi tidak terhubung",
        "Gangguan di area",
      ],
    );
  }

  private askRouterState(
    context: DiagnosticContext,
    scope: "all" | "one",
  ): DiagnosticResult {
    const nextContext = withStage(context, "awaiting_router_state", {
      deviceScope: scope,
      attempts: context.attempts + 1,
    });

    return buildResult(
      nextContext,
      context.category ?? "internet_unavailable",
      "Silakan lihat lampu LOS pada router. Apakah lampu LOS berwarna merah atau berkedip terus?",
      ["Lampu LOS merah", "Lampu LOS normal", "Belum tahu"],
    );
  }

  private askReboot(context: DiagnosticContext): DiagnosticResult {
    const nextContext = withStage(context, "awaiting_reboot_result", {
      attempts: context.attempts + 1,
    });

    return buildResult(
      nextContext,
      context.category ?? "internet_unavailable",
      "Matikan router dari sumber listrik selama 30 detik, lalu nyalakan kembali. Setelah lampu stabil, coba akses internet. Apakah sudah normal?",
      ["Sudah normal", "Masih bermasalah"],
    );
  }

  private askIndicator(context: DiagnosticContext): DiagnosticResult {
    const nextContext = withStage(context, "awaiting_indicator", {
      attempts: context.attempts + 1,
    });

    return buildResult(
      nextContext,
      context.category ?? "router_modem_issue",
      "Periksa lampu indikator pada router/modem. Apakah lampu LOS berwarna hijau atau normal?",
      ["Lampu normal", "Lampu merah atau berkedip", "Belum tahu"],
    );
  }

  private askOtherDevices(context: DiagnosticContext): DiagnosticResult {
    const nextContext = withStage(context, "awaiting_other_devices", {
      attempts: context.attempts + 1,
    });

    return buildResult(
      nextContext,
      context.category ?? "internet_unavailable",
      "Apakah semua perangkat mengalami kendala yang sama?",
      ["Semua perangkat", "Hanya satu perangkat", "Belum tahu"],
    );
  }

  private askConnectionType(context: DiagnosticContext): DiagnosticResult {
    const nextContext = withStage(context, "awaiting_connection_type", {
      attempts: context.attempts + 1,
    });

    return buildResult(
      nextContext,
      "slow_internet",
      "Apakah internet lambat terjadi melalui WiFi atau kabel LAN?",
      ["WiFi", "Kabel LAN", "Belum tahu"],
    );
  }

  private askDeviceRestart(
    context: DiagnosticContext,
    scope: "all" | "one",
  ): DiagnosticResult {
    const nextContext = withStage(context, "awaiting_device_restart", {
      deviceScope: scope,
      attempts: context.attempts + 1,
    });

    return buildResult(
      nextContext,
      context.category ?? "internet_unavailable",
      "Silakan restart perangkat yang bermasalah, lalu coba sambungkan kembali ke WiFi. Apakah koneksi sudah normal?",
      ["Sudah normal", "Masih bermasalah"],
    );
  }

  private resolve(context: DiagnosticContext): DiagnosticResult {
    return buildResult(
      withStage(context, "resolved", {
        attempts: context.attempts + 1,
      }),
      context.category ?? "unknown_issue",
      "Bagus, masalahnya sudah selesai. Terima kasih sudah mengikuti panduan pemeriksaan.",
      ["Laporkan Gangguan", "Internet Lambat", "WiFi Tidak Terhubung"],
      false,
      true,
    );
  }

  private recommendTicket(context: DiagnosticContext): DiagnosticResult {
    return buildResult(
      withStage(context, "ticket_recommended", {
        attempts: context.attempts + 1,
      }),
      context.category ?? "unknown_issue",
      "Panduan dasar belum mengatasi kendala. Saya sarankan membuat tiket laporan agar tim teknis dapat melakukan pemeriksaan lebih lanjut.",
      ["Buat Tiket", "Coba panduan lagi"],
      true,
    );
  }
}

export const ruleBasedDiagnosticEngine = new RuleBasedDiagnosticEngine();

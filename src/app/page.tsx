 "use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    fbq?: (
      action: string,
      eventName: string,
      parameters?: Record<string, string | number>,
      options?: { eventID?: string }
    ) => void;
  }
}

function trackMetaEvent(
  eventName: string,
  parameters?: Record<string, string | number>,
  eventId?: string
) {
  if (typeof window !== "undefined" && window.fbq) {
    if (eventId) {
      window.fbq("track", eventName, parameters, { eventID: eventId });
    } else {
      window.fbq("track", eventName, parameters);
    }
  }
}

const PAYMENT_AMOUNT = 1000;
const PAYMENT_POPUP_DELAY_MS =15_000;

const videos = [
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.51.41.mp4",
    "title": "Dada wa kazi akitombwa",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.53.37.mp4",
    "title": "mtoto anivumilia tu hana namna",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.50.08.mp4",
    "title": "utamu tu",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.50.42.mp4",
    "title": "ni mitombo tu",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.51.02.mp4",
    "title": "njoo tutomabne",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.51.17.mp4",
    "title": "ninafila huyu mpaka asahau jina lake",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2022.41.55.mp4",
    "title": "nikiwa na crush wangu",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/ssstwitter.com_1791409585953.mp4",
    "title": "konde boy akifany ake ",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/ssstwitter.com_1791409534277.mp4",
    "title": "dada huyu jamani",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2022.40.52.mp4",
    "title": "hii mali ni tamu sana",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/1.mp4",
    "title": "hellow karibuni kwa video na calls pamoja na chating",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/10.mp4",
    "title": "fuck u bitch",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/11.mp4",
    "title": "hnilikuwa namvizia huyu",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/12.mp4",
    "title": "ntatomba sanaa",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/13.mp4",
    "title": "chudia",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/14.mp4",
    "title": "utamu tu",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/15.mp4",
    "title": "hii mali ",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/16.mp4",
    "title": "tamu sana",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/17.mp4",
    "title": "inanipandisha steam",
    "subtitle": "tazama kipande hiki"
  },
  {
    "src": "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/18.mp4",
    "title": "kaisha lowa huyu",
    "subtitle": "tazama kipande hiki"
  }
];

type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "EXPIRED" | "";

export default function LandingPage() {
  const router = useRouter();
  const trackedPurchaseIds = useRef(new Set<string>());
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("");
  const [isStartingPayment, setIsStartingPayment] = useState(false);
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);

  // Redirect only after the server has confirmed the payment.
  useEffect(() => {
    if (paymentStatus === "PAID") router.replace("/home");
  }, [paymentStatus, router]);

  // Automatically show the payment modal after two seconds. This does not charge the visitor.
  useEffect(() => {
    const timer = window.setTimeout(() => setShowPaymentModal(true), PAYMENT_POPUP_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // While open, prevent normal in-page dismissal with Escape and prevent background scrolling.
  // Browsers do not allow websites to prevent a visitor from closing the tab or refreshing.
  useEffect(() => {
    if (!showPaymentModal) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const preventEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener("keydown", preventEscape, true);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", preventEscape, true);
    };
  }, [showPaymentModal]);

  // Poll the existing payment-status endpoint while a collection is pending.
  useEffect(() => {
    if (!collectionId || ["PAID", "FAILED", "CANCELLED", "EXPIRED"].includes(paymentStatus)) return;

    let active = true;

    const checkStatus = async () => {
      if (!active) return;
      setIsCheckingPayment(true);

      try {
        const response = await fetch("/api/payment-status", {
          method: "GET",
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Imeshindikana kuangalia hali ya malipo.");
        }
        if (!active) return;

        const status = String(result.status || "").toUpperCase();

        if (result.paid === true || ["PAID", "SUCCESS", "SUCCEEDED", "COMPLETED"].includes(status)) {
          setPaymentStatus("PAID");
          setPaymentMessage("Malipo yamethibitishwa. Asante kwa kulipia!");
          setPaymentError("");

          // Track only a server-confirmed purchase, once per session in this page instance.
          const eventId = typeof result.sessionId === "string" ? result.sessionId : "";
          if (eventId && !trackedPurchaseIds.current.has(eventId)) {
            trackMetaEvent(
              "Purchase",
              {
                content_name: "PATA HUDUMA KAMILI",
                currency: typeof result.currency === "string" ? result.currency : "TZS",
                value: Number(result.amount ?? PAYMENT_AMOUNT),
              },
              eventId
            );
            trackedPurchaseIds.current.add(eventId);
          }
        } else if (status === "FAILED" || status === "CANCELLED" || status === "EXPIRED") {
          setPaymentStatus(status as PaymentStatus);
          setPaymentError("Malipo hayakukamilika. Tafadhali jaribu tena.");
          setPaymentMessage("");
        } else {
          setPaymentStatus("PENDING");
          setPaymentMessage("Subiri uthibitisho wa malipo kwenye simu yako.");
        }
      } catch (error) {
        console.error("Payment status check failed:", error);
      } finally {
        if (active) setIsCheckingPayment(false);
      }
    };

    void checkStatus();
    const timer = window.setInterval(() => void checkStatus(), 4000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [collectionId, paymentStatus]);

  const openPaymentModal = () => {
    setPaymentError("");
    setShowPaymentModal(true);
  };

  const retryPayment = () => {
    setCollectionId("");
    setPaymentStatus("");
    setPaymentMessage("");
    setPaymentError("");
  };

  const submitPayment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPaymentError("");
    setPaymentMessage("");

    const phone = phoneNumber.trim().replace(/[\s-]/g, "");
    const validPhone = /^(?:0\d{9}|255\d{9}|\+255\d{9})$/.test(phone);

    if (!validPhone) {
      setPaymentError("Weka namba sahihi ya Tanzania, mfano 07XXXXXXXX au 2557XXXXXXXX.");
      return;
    }

    setIsStartingPayment(true);
    try {
      const response = await fetch("/api/start-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ phone }),
      });
      const result = await response.json();

      if (!response.ok || !result.success || !result.collectionId) {
        throw new Error(result.message || "Imeshindikana kuanzisha malipo. Tafadhali jaribu tena.");
      }

      trackMetaEvent("InitiateCheckout", {
        content_name: "PATA HUDUMA KAMILI",
        currency: "TZS",
        value: PAYMENT_AMOUNT,
      });

      setCollectionId(String(result.collectionId));
      // Always poll the server endpoint; it is the authority for payment confirmation.
      setPaymentStatus("PENDING");
      setPaymentMessage("Ombi la malipo limetumwa. Angalia simu yako na ufuate maelekezo.");
    } catch (error) {
      console.error("Payment request failed:", error);
      setPaymentError(
        error instanceof Error ? error.message : "Malipo hayajaanza. Tafadhali jaribu tena."
      );
    } finally {
      setIsStartingPayment(false);
    }
  };

  const featuredVideo = videos[0];
  const galleryVideos = videos.slice(1);

  return (
    <main className="min-h-screen overflow-hidden bg-[#08090b] text-white">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-48 left-1/3 h-96 w-96 rounded-full bg-emerald-500/[0.08] blur-[120px]" />
        <div className="absolute -right-40 top-[35rem] h-96 w-96 rounded-full bg-emerald-700/[0.06] blur-[120px]" />
      </div>

      <header className="relative z-10 border-b border-white/[0.07] bg-[#08090b]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <a href="#" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 3 4.5 6v5.5c0 4.4 3.2 7.7 7.5 9.5 4.3-1.8 7.5-5.1 7.5-9.5V6L12 3Z" strokeLinejoin="round" />
                <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>
              <span className="block text-sm font-bold tracking-[0.12em] sm:text-base">PATA HUDUMA</span>
              <span className="block text-[10px] tracking-[0.25em] text-emerald-400">KAMILI</span>
            </span>
          </a>
          <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-2 text-xs font-medium text-emerald-300 sm:px-4">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Maudhui ya watu wazima
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-10 pt-12 sm:px-8 sm:pt-16 lg:pb-14">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Karibu kwenye huduma yetu
            </div>
            <h1 className="max-w-2xl text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
              Gundua maudhui <span className="block text-emerald-400">unayopenda.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">
              Tazama muonekano wa awali, kisha lipia mara moja ili kupata huduma kamili.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button type="button" onClick={openPaymentModal} className="inline-flex items-center justify-center gap-3 rounded-xl bg-emerald-500 px-6 py-3.5 font-semibold text-black shadow-lg shadow-emerald-950/40 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300">
                Fungua huduma <span aria-hidden="true">→</span>
              </button>
              <div className="flex items-center gap-2 text-sm text-zinc-400">
                <span className="text-emerald-400">✓</span> Malipo ya simu
              </div>
            </div>
          </div>

          <article className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111316] shadow-2xl shadow-black/50">
            <div className="relative aspect-[16/10] overflow-hidden bg-black">
              <video className="h-full w-full object-cover" src={featuredVideo.src} autoPlay muted loop playsInline preload="metadata" controls controlsList="nodownload noremoteplayback" disablePictureInPicture disableRemotePlayback onContextMenu={(event) => event.preventDefault()} />
              <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur">
                Video iliyoangaziwa
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 p-5 sm:p-6">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold text-white">{featuredVideo.title}</h2>
                <p className="mt-1 text-sm text-zinc-400">{featuredVideo.subtitle}</p>
              </div>
              <span className="shrink-0 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-300">Preview</span>
            </div>
          </article>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">Maktaba yetu</p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Video za kutazama</h2>
            <p className="mt-2 text-sm text-zinc-400">Chagua video ya kuangalia muonekano wake wa awali.</p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300">{videos.length} video</span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {galleryVideos.map((video, index) => (
            <article key={video.src} className="group overflow-hidden rounded-xl border border-white/[0.08] bg-[#111316] transition duration-300 hover:-translate-y-1 hover:border-emerald-400/30 hover:shadow-xl hover:shadow-black/30">
              <div className="relative aspect-video overflow-hidden bg-black">
                <video className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" src={video.src} muted loop playsInline preload="metadata" controls controlsList="nodownload noremoteplayback" disablePictureInPicture disableRemotePlayback onContextMenu={(event) => event.preventDefault()} />
                <span className="absolute left-3 top-3 rounded-md border border-white/10 bg-black/65 px-2 py-1 text-[10px] uppercase tracking-wider text-zinc-200 backdrop-blur">Preview {index + 2}</span>
              </div>
              <div className="p-4">
                <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-zinc-100">{video.title}</h3>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-xs text-zinc-500">{video.subtitle}</span>
                  <button type="button" onClick={openPaymentModal} className="shrink-0 rounded-lg border border-emerald-400/20 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-400/10">Fungua</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="relative z-10 mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
        <div className="relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-[#11241c] via-[#101713] to-[#111316] p-7 sm:p-10 lg:p-12">
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <span className="inline-flex rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">Ufikiaji kamili</span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Pata huduma kamili</h2>
              <p className="mt-3 text-sm leading-6 text-zinc-400 sm:text-base">Lipa mara moja kwa simu yako. Fuata maelekezo ya malipo na subiri uthibitisho.</p>
            </div>
            <div className="w-full rounded-2xl border border-white/10 bg-black/25 p-6 md:w-auto md:min-w-64">
              <p className="text-sm text-zinc-400">Bei ya huduma</p>
              <div className="mt-2 flex items-baseline gap-2"><span className="text-4xl font-bold tracking-tight">800</span><span className="text-sm font-medium text-emerald-300">TSh</span></div>
              <p className="mt-1 text-xs text-zinc-500">Malipo ya mara moja</p>
              <button type="button" onClick={openPaymentModal} className="mt-5 w-full rounded-xl bg-emerald-500 px-5 py-3.5 font-semibold text-black transition hover:bg-emerald-400">Lipia sasa</button>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/[0.07]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-7 text-center text-xs text-zinc-500 sm:flex-row sm:px-8 sm:text-left">
          <span>© {new Date().getFullYear()} PATA HUDUMA KAMILI</span>
          <span>Malipo salama • TSh {PAYMENT_AMOUNT}</span>
        </div>
      </footer>

      {showPaymentModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/85 px-4 py-6 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="payment-modal-title">
          {/* Intentionally no close button or click-outside handler: visitors cannot dismiss this modal through the page UI. */}
          <div className="relative my-auto w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#111316] shadow-2xl shadow-black/60">
            <div className="h-1 bg-gradient-to-r from-emerald-700 via-emerald-400 to-emerald-700" />
            <div className="p-6 sm:p-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="1.8">
                  <rect x="5" y="3" width="14" height="18" rx="2" />
                  <path d="M9 7h6m-6 4h6m-6 4h3m0 3h.01" strokeLinecap="round" />
                </svg>
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">Malipo ya simu</p>
              <h2 id="payment-modal-title" className="mt-2 text-2xl font-bold tracking-tight">
                {paymentStatus === "PAID" ? "Malipo yamethibitishwa" : `Lipa TSh ${PAYMENT_AMOUNT}`}
              </h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                {paymentStatus === "PAID"
                  ? "Malipo yako yamethibitishwa. Dirisha hili litabaki wazi kwa sasa."
                  : "Weka namba yako ya simu ya Tanzania. Utapokea ombi la kuthibitisha malipo kwenye simu yako."}
              </p>

              <div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                <span className="text-sm text-zinc-400">Jumla ya kulipa</span>
                <span className="text-lg font-bold text-emerald-300">TSh {PAYMENT_AMOUNT}</span>
              </div>

              {paymentStatus !== "PAID" && (
                <form onSubmit={submitPayment} className="mt-6">
                  <label htmlFor="phone-number" className="mb-2 block text-sm font-medium text-zinc-200">Namba ya simu</label>
                  <input
                    id="phone-number"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="07XXXXXXXX au 2557XXXXXXXX"
                    value={phoneNumber}
                    onChange={(event) => setPhoneNumber(event.target.value)}
                    disabled={isStartingPayment || Boolean(collectionId)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#090a0c] px-4 py-3.5 text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/10 disabled:opacity-60"
                  />
                  <button type="submit" disabled={isStartingPayment || Boolean(collectionId)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50">
                    {isStartingPayment ? "Inaandaa malipo..." : "Endelea na malipo"}
                  </button>
                </form>
              )}

              {paymentMessage && <p role="status" className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] p-3 text-sm leading-6 text-emerald-300">{paymentMessage}</p>}
              {paymentError && <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm leading-6 text-red-300">{paymentError}</p>}

              {collectionId && (
                <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-zinc-400">Hali ya malipo</span>
                    <span className={`text-xs font-semibold ${paymentStatus === "PAID" ? "text-emerald-300" : paymentStatus === "FAILED" || paymentStatus === "CANCELLED" || paymentStatus === "EXPIRED" ? "text-red-300" : "text-amber-300"}`}>
                      {paymentStatus === "PAID" ? "YAMETHIBITISHWA" : paymentStatus === "FAILED" || paymentStatus === "CANCELLED" || paymentStatus === "EXPIRED" ? "YAMESHINDWA" : "INASUBIRI"}
                    </span>
                  </div>
                  {paymentStatus !== "PAID" && <p className="mt-2 text-xs leading-5 text-zinc-500">{isCheckingPayment ? "Inaangalia uthibitisho wa malipo..." : "Subiri uthibitisho wa malipo."}</p>}
                  {paymentStatus === "PAID" && <p className="mt-2 text-sm leading-5 text-emerald-300">Malipo yamethibitishwa. Asante!</p>}
                  {(paymentStatus === "FAILED" || paymentStatus === "CANCELLED" || paymentStatus === "EXPIRED") && (
                    <button type="button" onClick={retryPayment} className="mt-3 w-full rounded-lg border border-emerald-400/30 px-4 py-2 text-sm font-semibold text-emerald-300 hover:bg-emerald-400/10">
                      Jaribu malipo tena
                    </button>
                  )}
                </div>
              )}

              <p className="mt-5 text-center text-xs leading-5 text-zinc-500">Usimpe mtu yeyote PIN yako ya simu.</p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

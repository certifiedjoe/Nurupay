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
const ITEMS_PER_PAGE = 9;
const PAYMENT_POPUP_DELAY_MS = 15_000;

const videos = [
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/A.mp4",
    title: "Dada wa kazi akitombwa",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/B.mp4",
    title: "mtoto anivumilia tu hana namna",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/C.mp4",
    title: "utamu tu",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/D.mp4",
    title: "ni mitombo tu",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/E.mp4",
    title: "njoo tutomabne",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/F.mp4",
    title: "ninafila huyu mpaka asahau jina lake",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/G.mp4",
    title: "nikiwa na crush wangu",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/H.mp4",
    title: "konde boy akifany ake",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/K.mp4",
    title: "dada huyu jamani",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2022.40.52.mp4",
    title: "hii mali ni tamu sana",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/1.mp4",
    title: "hellow karibuni kwa video na calls pamoja na chating",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/10.mp4",
    title: "fuck u bitch",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/11.mp4",
    title: "hnilikuwa namvizia huyu",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/12.mp4",
    title: "ntatomba sanaa",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/13.mp4",
    title: "chudia",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/14.mp4",
    title: "utamu tu",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/15.mp4",
    title: "hii mali",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/16.mp4",
    title: "tamu sana",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/17.mp4",
    title: "inanipandisha steam",
    subtitle: "tazama kipande hiki",
  },
  {
    src: "https://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/18.mp4",
    title: "kaisha lowa huyu",
    subtitle: "tazama kipande hiki",
  },
];

type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "EXPIRED"
  | "";

const terminalStatuses = ["PAID", "FAILED", "CANCELLED", "EXPIRED"];

export default function LandingPage() {
  const router = useRouter();
  const trackedPurchaseIds = useRef(new Set<string>());

  const [currentPage, setCurrentPage] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("");
  const [isStartingPayment, setIsStartingPayment] = useState(false);
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const totalPages = Math.ceil(videos.length / ITEMS_PER_PAGE);
  const pageVideos = videos.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Fungua popup moja kwa moja baada ya sekunde 15.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowPaymentModal(true);
    }, PAYMENT_POPUP_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, []);

  // Zuia scrolling na kitufe cha Escape wakati popup iko wazi.
  useEffect(() => {
    if (!showPaymentModal) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const preventEscapeClose = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener("keydown", preventEscapeClose, true);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", preventEscapeClose, true);
    };
  }, [showPaymentModal]);

  // PageView inashughulikiwa na Meta Pixel iliyopo layout.tsx.
  // Peleka mtumiaji /home baada ya server kuthibitisha malipo.
  useEffect(() => {
    if (paymentStatus === "PAID") {
      router.replace("/home");
    }
  }, [paymentStatus, router]);

  // Event ya katalogi ya landing page.
  useEffect(() => {
    trackMetaEvent("ViewContent", {
      content_name: "PATA HUDUMA KAMILI",
      content_type: "product",
      currency: "TZS",
      value: PAYMENT_AMOUNT,
    });
  }, []);

  // Kagua hali ya malipo kupitia API iliyopo.
  useEffect(() => {
    if (!collectionId || terminalStatuses.includes(paymentStatus)) {
      return;
    }

    let active = true;
    let checking = false;

    const checkStatus = async () => {
      if (!active || checking) return;

      checking = true;
      setIsCheckingPayment(true);

      try {
        const response = await fetch("/api/payment-status", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Imeshindikana kuangalia hali ya malipo."
          );
        }

        if (!active) return;

        const status = String(result.status || "").toUpperCase();

        if (
          result.paid === true ||
          ["PAID", "SUCCESS", "SUCCEEDED", "COMPLETED"].includes(status)
        ) {
          setPaymentStatus("PAID");
          setPaymentMessage("Malipo yamethibitishwa. Asante!");
          setPaymentError("");

          // Purchase inatumwa baada ya server kuthibitisha malipo.
          const eventId =
            typeof result.sessionId === "string" ? result.sessionId : "";

          if (eventId && !trackedPurchaseIds.current.has(eventId)) {
            trackMetaEvent(
              "Purchase",
              {
                content_name: "PATA HUDUMA KAMILI",
                currency:
                  typeof result.currency === "string"
                    ? result.currency
                    : "TZS",
                value: Number(result.amount ?? PAYMENT_AMOUNT),
              },
              eventId
            );

            trackedPurchaseIds.current.add(eventId);
          }
        } else if (
          ["FAILED", "CANCELLED", "EXPIRED"].includes(status)
        ) {
          setPaymentStatus(status as PaymentStatus);
          setPaymentError(
            "Malipo hayakukamilika. Tafadhali jaribu tena."
          );
          setPaymentMessage("");
        } else {
          setPaymentStatus("PENDING");
          setPaymentMessage(
            "Ombi la malipo limetumwa. Angalia simu yako na ufuate maelekezo."
          );
        }
      } catch (error) {
        console.error("Payment status check failed:", error);
      } finally {
        checking = false;
        if (active) setIsCheckingPayment(false);
      }
    };

    void checkStatus();

    const timer = window.setInterval(() => {
      void checkStatus();
    }, 4000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [collectionId, paymentStatus]);

  const goToPage = (page: number) => {
    const nextPage = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openPaymentModal = () => {
    setShowPaymentModal(true);
  };

  const retryPayment = () => {
    setCollectionId("");
    setPaymentStatus("");
    setPaymentMessage("");
    setPaymentError("");
    setPhoneNumber("");
    setShowPaymentModal(true);
  };

  const submitPayment = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setPaymentError("");
    setPaymentMessage("");

    const phone = phoneNumber.trim().replace(/[\s-]/g, "");
    const validPhone = /^(?:0\d{9}|255\d{9}|\+255\d{9})$/.test(phone);

    if (!validPhone) {
      setPaymentError(
        "Weka namba sahihi ya Tanzania, mfano 07XXXXXXXX au 2557XXXXXXXX."
      );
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
        throw new Error(
          result.message ||
            "Imeshindikana kuanzisha malipo. Tafadhali jaribu tena."
        );
      }

      // InitiateCheckout baada ya API kuanzisha malipo.
      trackMetaEvent("InitiateCheckout", {
        content_name: "PATA HUDUMA KAMILI",
        currency: "TZS",
        value: PAYMENT_AMOUNT,
      });

      setCollectionId(String(result.collectionId));
      setPaymentStatus("PENDING");
      setPaymentMessage(
        "Ombi la malipo limetumwa. Angalia simu yako na ufuate maelekezo."
      );
    } catch (error) {
      console.error("Payment request failed:", error);
      setPaymentError(
        error instanceof Error
          ? error.message
          : "Malipo hayajaanza. Tafadhali jaribu tena."
      );
    } finally {
      setIsStartingPayment(false);
    }
  };

  const Pagination = () => (
    <nav
      aria-label="Pagination ya video"
      className="my-4 flex flex-wrap items-center justify-center gap-1"
    >
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => goToPage(currentPage - 1)}
        className="rounded border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
      >
        Previous
      </button>

      {Array.from({ length: totalPages }, (_, index) => index + 1).map(
        (page) => (
          <button
            type="button"
            key={page}
            onClick={() => goToPage(page)}
            aria-current={currentPage === page ? "page" : undefined}
            className={`min-w-9 rounded border px-3 py-2 text-sm ${
              currentPage === page
                ? "border-[#d52b37] bg-[#d52b37] text-white"
                : "border-gray-300 bg-white text-gray-800"
            }`}
          >
            {page}
          </button>
        )
      )}

      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => goToPage(currentPage + 1)}
        className="rounded border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
      </button>
    </nav>
  );

  return (
    <main className="min-h-screen bg-white text-[#222]">
      <div className="mx-auto max-w-5xl px-3 pb-8 pt-3 sm:px-5">
        <header className="mb-3 flex items-center justify-between border-b border-gray-200 pb-3">
          <a href="/" className="text-lg font-extrabold tracking-tight">
            PATA HUDUMA
            <span className="ml-1 text-[#d52b37]">KAMILI</span>
          </a>

          <span className="rounded bg-black px-2 py-1 text-xs font-bold text-white">
            18+
          </span>
        </header>

        <p className="mb-3 text-center text-sm text-gray-600">
          Karibu! Chagua ukurasa na tazama video za preview.
        </p>

        <Pagination />

        <section
          aria-label="Maktaba ya video"
          className="grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-4"
        >
          {pageVideos.map((video) => (
            <article key={video.src} className="min-w-0">
              <div className="relative overflow-hidden bg-black">
                <video
                  className="aspect-[3/4] w-full object-cover"
                  src={video.src}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  controls={false}
                  disablePictureInPicture
                  disableRemotePlayback
                  onContextMenu={(event) => event.preventDefault()}
                  aria-label={video.title}
                />
              </div>

              <div className="pt-1.5">
                <h2 className="line-clamp-2 text-center text-xs font-semibold leading-4 sm:text-sm sm:leading-5">
                  {video.title}
                </h2>

                <p className="mt-1 text-center text-[10px] text-gray-500 sm:text-xs">
                  {video.subtitle}
                </p>

                <button
                  type="button"
                  onClick={openPaymentModal}
                  className="mt-2 w-full rounded bg-[#d52b37] px-2 py-2 text-xs font-bold text-white hover:bg-[#b8202b]"
                >
                  FUNGUA
                </button>
              </div>
            </article>
          ))}
        </section>

        <Pagination />

        <section className="mt-6 border-t border-gray-200 pt-5 text-center">
          <span className="inline-flex rounded bg-black px-4 py-1.5 text-xl font-extrabold text-white">
            18+
          </span>

          <h2 className="mt-3 text-xl font-extrabold sm:text-2xl">
            PATA HUDUMA KAMILI
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Malipo ya TSh {PAYMENT_AMOUNT.toLocaleString("en-TZ")}/= kupitia simu.
          </p>

          <button
            type="button"
            onClick={openPaymentModal}
            className="mt-4 rounded bg-[#d52b37] px-6 py-3 font-extrabold text-white hover:bg-[#b8202b]"
          >
            FUNGUA HUDUMA
          </button>
        </section>

        <footer className="mt-5 border-t border-gray-200 py-4 text-center text-xs text-gray-500">
          <p>© {new Date().getFullYear()} PATA HUDUMA KAMILI</p>
          <p className="mt-1">
            Malipo kupitia NuruPay · TSh {PAYMENT_AMOUNT}
          </p>
        </footer>
      </div>

      {/* Popup haina kitufe cha kufunga; kubonyeza nje hakuiwezi kuifunga. */}
      {showPaymentModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 px-3 py-6"
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-modal-title"
            className="my-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <div className="text-center">
              <span className="inline-flex rounded bg-black px-4 py-1.5 text-xl font-extrabold text-white">
                18+
              </span>

              <h2
                id="payment-modal-title"
                className="mt-4 text-xl font-extrabold sm:text-2xl"
              >
                FUNGUA HUDUMA KAMILI
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Lipa TSh {PAYMENT_AMOUNT.toLocaleString("en-TZ")}/= kwa simu
                ili kufungua huduma kamili.
              </p>
            </div>

            <form onSubmit={submitPayment} className="mt-5">
              <label
                htmlFor="phone-number"
                className="mb-2 block text-sm font-bold"
              >
                Namba ya Simu
              </label>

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
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3.5 text-base text-black outline-none focus:border-[#d52b37] focus:ring-1 focus:ring-[#d52b37] disabled:bg-gray-100"
              />

              <button
                type="submit"
                disabled={isStartingPayment || Boolean(collectionId)}
                className="mt-3 w-full rounded-lg bg-[#d52b37] px-5 py-3.5 text-base font-extrabold text-white hover:bg-[#b8202b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isStartingPayment ? "INAANZISHA MALIPO..." : "LIPIA SASA"}
              </button>
            </form>

            {paymentMessage && (
              <p
                role="status"
                className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm leading-5 text-green-800"
              >
                {paymentMessage}
              </p>
            )}

            {paymentError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm leading-5 text-red-700"
              >
                {paymentError}
              </p>
            )}

            {collectionId && (
              <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-600">
                    Hali ya malipo
                  </span>

                  <span
                    className={`text-xs font-bold ${
                      paymentStatus === "PAID"
                        ? "text-green-700"
                        : ["FAILED", "CANCELLED", "EXPIRED"].includes(
                              paymentStatus
                            )
                          ? "text-red-700"
                          : "text-amber-700"
                    }`}
                  >
                    {paymentStatus === "PAID"
                      ? "YAMETHIBITISHWA"
                      : ["FAILED", "CANCELLED", "EXPIRED"].includes(
                            paymentStatus
                          )
                        ? "YAMESHINDWA"
                        : "INASUBIRI"}
                  </span>
                </div>

                {paymentStatus !== "PAID" &&
                  !["FAILED", "CANCELLED", "EXPIRED"].includes(
                    paymentStatus
                  ) && (
                    <p className="mt-2 text-xs text-gray-500">
                      {isCheckingPayment
                        ? "Inaangalia uthibitisho wa malipo..."
                        : "Subiri uthibitisho wa malipo kwenye simu yako."}
                    </p>
                  )}

                {paymentStatus === "PAID" && (
                  <p className="mt-2 text-sm text-green-700">
                    Malipo yamethibitishwa. Tunakuelekeza kwenye huduma...
                  </p>
                )}

                {["FAILED", "CANCELLED", "EXPIRED"].includes(
                  paymentStatus
                ) && (
                  <button
                    type="button"
                    onClick={retryPayment}
                    className="mt-3 w-full rounded-lg bg-[#d52b37] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#b8202b]"
                  >
                    Jaribu malipo tena
                  </button>
                )}
              </div>
            )}

            <p className="mt-4 text-center text-xs text-gray-500">
              Usimpe mtu yeyote PIN yako ya simu.
            </p>
          </section>
        </div>
      )}
    </main>
  );
}

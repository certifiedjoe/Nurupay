import { prisma } from "@/lib/db";
import Script from "next/script";

import { cookies } from "next/headers";

import { redirect } from "next/navigation";

import { verifyAccessToken, COOKIE_NAME, ACCESS_HOURS } from "@/lib/auth";



// ============================================

// VIDEO LIBRARY

// Existing titles and video URLs are preserved.

// ============================================

const videos = [

  {

    id: 1,

    title: "kajikuta akitomba na mchizi wa bwana ake",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.46.28%20(2).mp4",

    thumbnail: "",

    duration: "12:40",

  },

  {

    id: 3,

    title: "chudai",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.46.49.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 4,

    title: "fuck her dirty",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.50.08.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 5,

    title: "Video Title 5",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.50.42.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 6,

    title: "Video Title 6",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.51.02.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 7,

    title: "Video Title 7",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.51.17.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 8,

    title: "Video Title 8",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.51.32.mp4",

    thumbnail: "",

    duration: "00:15",

  },



  {

    id: 10,

    title: "Video Title 10",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.51.41.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 11,

    title: "Video Title 11",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.52.00.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 12,

    title: "Video Title 12",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.52.12.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 13,

    title: "Video Title 13",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.52.46.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 14,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.53.37.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 15,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2021.53.59.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 16,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2022.40.42.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 17,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2022.40.52.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 18,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2022.41.05.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 19,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2022.41.19.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 20,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2022.41.36.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 21,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2022.41.50.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 22,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/1.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 23,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/WhatsApp%20Video%202026-10-07%20at%2022.41.50.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 24,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/10.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 25,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/11.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 26,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/12.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 27,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/13.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 28,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/14.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 29,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/15.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 30,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/16.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 31,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/17.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 32,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/18.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 33,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/19.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 34,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/2.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 35,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/20.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 36,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/21.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 37,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/22.mp4",

    thumbnail: "",

    duration: "00:15",

  },

  {

    id: 38,

    title: "Video Title 14",

    description: "Short description of this video",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/ssstwitter.com_1791409534277.mp4",

    thumbnail: "",

    duration: "00:15",

  },

    {

    id: 38,

    title: "Video Title 14",

    description:"video ya kondeboy mnyama",

    src: "https\://pub-7899d9c98b2b49a2bbdd9d3b728327cc.r2.dev/ssstwitter.com_1791409585953.mp4",

    thumbnail: "",

    duration: "00:15",

  },

];



export const dynamic = "force-dynamic";

export const runtime = "nodejs";



export default async function HomePage() {

  const cookieStore = await cookies();

  const token = cookieStore.get(COOKIE_NAME)?.value;



  if (!token) {

    redirect("/");

  }



  const payload = await verifyAccessToken(token);



  if (!payload || typeof payload.sessionId !== "string") {

    redirect("/");

  }



  const paymentSession = await prisma.paymentSession.findUnique({

    where: {

      sessionId: payload.sessionId,

    },

    select: {

      status: true,

    },

  });



  if (paymentSession?.status !== "PAID") {

    redirect("/");

  }



  const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;

  return (

    <div className="min-h-screen bg-[#07070a] text-zinc-100">
      {metaPixelId && (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${metaPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      )}

      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#07070a]/90 backdrop-blur-md">

        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">

          <div className="flex items-center gap-3">

            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/20">

              <svg

                className="h-4 w-4 text-emerald-400"

                fill="none"

                viewBox="0 0 24 24"

                stroke="currentColor"

                aria-hidden="true"

              >

                <path

                  strokeLinecap="round"

                  strokeLinejoin="round"

                  strokeWidth={2}

                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"

                />

                <path

                  strokeLinecap="round"

                  strokeLinejoin="round"

                  strokeWidth={2}

                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"

                />

              </svg>

            </div>

            <span className="text-lg font-semibold tracking-tight">

              Video Library

            </span>

          </div>



          <div className="hidden items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm text-emerald-400 sm:flex">

            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

            Active · {ACCESS_HOURS}h access

          </div>

        </div>

      </header>



      <main className="mx-auto max-w-6xl px-6 py-10">

        <section className="mb-10 rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent p-6 sm:p-8">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/20">

              <svg

                className="h-6 w-6 text-emerald-400"

                fill="none"

                viewBox="0 0 24 24"

                stroke="currentColor"

                aria-hidden="true"

              >

                <path

                  strokeLinecap="round"

                  strokeLinejoin="round"

                  strokeWidth={2}

                  d="M5 13l4 4L19 7"

                />

              </svg>

            </div>

            <div>

              <h1 className="mb-1 text-2xl font-bold text-white">

                Welcome to your video library

              </h1>

              <p className="text-sm text-zinc-400 sm:text-base">

                You have full access for the next{" "}

                <span className="font-medium text-emerald-400">

                  {ACCESS_HOURS} hours

                </span>

                . All videos below are unlocked.

              </p>

            </div>

          </div>

        </section>



        <section className="mb-6 flex items-end justify-between">

          <div>

            <h2 className="text-xl font-semibold text-white">All Videos</h2>

            <p className="mt-0.5 text-sm text-zinc-500">

              {videos.length} videos available

            </p>

          </div>

        </section>



        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {videos.map((video) => (

            <article

              key={video.id}

              className="group overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40 transition-all duration-200 hover:border-zinc-700 hover:shadow-xl hover:shadow-black/30"

            >

              <div className="relative aspect-video bg-black">

                <video

                  className="h-full w-full object-cover"

                  controls

                  controlsList="nodownload noplaybackrate"

                  disablePictureInPicture

                  playsInline

                  preload="metadata"

                  poster={video.thumbnail || undefined}

                  src={video.src}

                >

                  Your browser does not support the video tag.

                </video>

              </div>



              <div className="p-4">

                <div className="mb-1 flex items-start justify-between gap-2">

                  <h3 className="font-medium leading-snug text-white transition-colors group-hover:text-emerald-400">

                    {video.title}

                  </h3>

                  {video.duration && (

                    <span className="mt-0.5 shrink-0 font-mono text-xs text-zinc-500">

                      {video.duration}

                    </span>

                  )}

                </div>

                <p className="line-clamp-2 text-sm text-zinc-500">

                  {video.description}

                </p>

              </div>

            </article>

          ))}

        </div>

      </main>



      <footer className="mt-8 border-t border-zinc-900 py-8">

        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-xs text-zinc-600 sm:flex-row">

          <span>© {new Date().getFullYear()} Video Library</span>

          <span>Access expires after {ACCESS_HOURS} hours</span>

        </div>

      </footer>

    </div>

  );

}

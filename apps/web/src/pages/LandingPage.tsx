import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Braces,
  ChevronDown,
  Clock,
  Code2,
  FolderOpen,
  Layers,
  ListFilter,
  Lock,
  Play,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '../features/landing/landing.css';
import { LandingNavbar } from '../features/landing/LandingNavbar';
import {
  HeroWorkspaceMockup,
  RequestBuilderMockup,
  ResponseInspectorMockup,
} from '../features/landing/LandingMockups';
import { InteractiveDemo } from '../features/landing/InteractiveDemo';
import { FaqAccordion } from '../features/landing/FaqAccordion';

gsap.registerPlugin(ScrollTrigger);

const BUILD_FEATURES = [
  { icon: Code2, label: 'Methods', desc: '(GET, POST, PUT, PATCH, DEL)' },
  { icon: SlidersHorizontal, label: 'Params', desc: '(query parameters)' },
  { icon: ListFilter, label: 'Headers', desc: '(custom headers)' },
  { icon: Lock, label: 'Authentication', desc: '(Bearer, Basic, API key)' },
  { icon: Braces, label: 'Body', desc: '(JSON, form, XML, raw)' },
];

const USE_CASES = [
  {
    icon: Code2,
    title: 'Wiring up a frontend',
    desc: 'Check real JSON shapes and headers before writing your fetch calls.',
  },
  {
    icon: Layers,
    title: 'Testing backend routes',
    desc: 'Hit endpoints while you build them, tweak payloads, and re-run with Ctrl+Enter.',
  },
  {
    icon: Search,
    title: 'Chasing down a bug',
    desc: 'Compare status codes, response headers, and timing without digging through browser DevTools.',
  },
];

export function LandingPage() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // Single smooth-scroll instance (Lenis) synced with ScrollTrigger — zero mandatory scroll snapping.
    const lenis = new Lenis({ duration: 1.0, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tickerCallback = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      heroTl
        .from('[data-nav]', { opacity: 0, y: -8, duration: 0.5 }, 0)
        .from('[data-hero-line]', { yPercent: 100, duration: 1.15, stagger: 0.1 }, 0.08)
        .from('[data-hero-copy]', { opacity: 0, y: 16, duration: 0.75, ease: 'power3.out' }, 0.3)
        .from('[data-hero-cta]', { opacity: 0, y: 12, duration: 0.6, ease: 'power3.out' }, 0.4)
        .from(
          '[data-hero-stage]',
          { opacity: 0, y: 36, scale: 0.97, duration: 1.0, ease: 'power3.out', clearProps: 'transform' },
          0.32,
        );

      gsap.utils.toArray<HTMLElement>('[data-section-line]').forEach((line) => {
        gsap.from(line, {
          yPercent: 100,
          duration: 0.9,
          ease: 'power4.out',
          scrollTrigger: { trigger: line, start: 'top 88%', once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 22,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        });
      });

      const rbLayers = gsap.utils.toArray<HTMLElement>('[data-rb-layer]');
      if (rbLayers.length) {
        gsap.from(rbLayers, {
          opacity: 0,
          y: 12,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: '#request-builder', start: 'top 76%', once: true },
        });
      }

      gsap.from('[data-ri-code]', {
        opacity: 0,
        y: 12,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#response-inspector', start: 'top 76%', once: true },
      });
    }, root);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
    };
  }, []);

  return (
    <div ref={rootRef} className="landing-root min-h-screen overflow-x-hidden bg-[#080808]">
      <LandingNavbar />

      <main>
        {/* 01 — Hero (100svh) */}
        <section className="flex min-h-[100svh] flex-col justify-between pt-[88px] pb-10">
          <div className="my-auto mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-12 px-6 py-10 md:px-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <h1 className="landing-display text-[48px] leading-[1.04] font-semibold tracking-[-0.045em] text-[#F2F1ED] sm:text-[62px] xl:text-[72px]">
                <span className="landing-mask">
                  <span data-hero-line>Test your APIs</span>
                </span>
                <span className="landing-mask">
                  <span data-hero-line>without the clutter.</span>
                </span>
              </h1>
              <p
                data-hero-copy
                className="mt-6 max-w-[420px] text-[17px] leading-[1.6] text-[#A1A1AA]"
              >
                Send requests, inspect responses, and save what matters. Runs in your browser, no account needed.
              </p>
              <div data-hero-cta className="mt-8 flex flex-wrap items-center gap-5">
                <Link
                  to="/workspace"
                  className="l-btn inline-flex h-11 items-center gap-1.5 rounded-[6px] bg-[#C4B5FD] px-5 text-[14px] font-semibold text-[#080808] hover:bg-[#D4C8FE]"
                >
                  <span>Open Reqo</span>
                  <ArrowUpRight className="l-arrow h-4 w-4" />
                </Link>
                <Link
                  to="/docs"
                  className="border-b border-[#52525B] pb-0.5 text-[14px] font-medium text-[#E4E4E7] transition-colors hover:border-[#F2F1ED]"
                >
                  Docs
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <HeroWorkspaceMockup />
            </div>
          </div>

          <div
            data-hero-cta
            className="mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-4 border-t border-[#1C1C1F] px-6 pt-5 landing-mono text-[11px] text-[#71717A] md:px-10"
          >
            <span>GET · POST · PUT · PATCH · DELETE · HEAD · OPTIONS</span>
            <div className="flex flex-wrap items-center gap-6">
              <span>Guest mode saves locally</span>
              <span className="text-[#A1A1AA]">SSRF-safe backend</span>
            </div>
          </div>
        </section>

        {/* 02 — How reqo works (100svh) */}
        <section
          id="how-it-works"
          className="flex min-h-[100svh] flex-col justify-center border-t border-[#1C1C1F] py-20"
        >
          <div className="mx-auto w-full max-w-[1360px] px-6 md:px-10">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="landing-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
                  How it works
                </p>
                <h2 className="landing-display mt-4 text-[34px] leading-[1.08] font-semibold tracking-[-0.035em] text-[#F2F1ED] md:text-[42px]">
                  <span className="landing-mask">
                    <span data-section-line>Pick a method,</span>
                  </span>
                  <span className="landing-mask">
                    <span data-section-line>hit send, read</span>
                  </span>
                  <span className="landing-mask">
                    <span data-section-line>what came back.</span>
                  </span>
                </h2>
                <p data-reveal className="mt-4 text-[15px] leading-[1.6] text-[#A1A1AA]">
                  Nothing buried in nested menus.
                </p>
              </div>

              <div data-reveal className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-8">
                <div className="l-card-subtle flex flex-col justify-between rounded-[10px] border border-[#222226] bg-[#0E0E11] p-5">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="landing-mono rounded-[4px] border border-[#2E2E33] px-1.5 py-0.5 text-[11px] text-[#A1A1AA]">
                        01
                      </span>
                      <h3 className="text-[17px] font-semibold text-[#F2F1ED]">Configure</h3>
                    </div>
                    <p className="mt-3 text-[13px] leading-[1.55] text-[#A1A1AA]">
                      Pick GET/POST/PUT, drop in a URL, add headers or JSON.
                    </p>
                  </div>
                  <div className="mt-6 flex items-center rounded-[5px] border border-[#2E2E33] bg-[#08080A] px-2.5 py-2 landing-mono text-[11px]">
                    <span className="mr-2 flex items-center gap-0.5 font-semibold text-[#4ADE80]">
                      GET <ChevronDown className="h-2.5 w-2.5" />
                    </span>
                    <span className="truncate text-[#D4D4D8]">https://api.example.com</span>
                  </div>
                </div>

                <div className="l-card-subtle flex flex-col justify-between rounded-[10px] border border-[#222226] bg-[#0E0E11] p-5">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="landing-mono rounded-[4px] border border-[#2E2E33] px-1.5 py-0.5 text-[11px] text-[#A1A1AA]">
                        02
                      </span>
                      <h3 className="text-[17px] font-semibold text-[#F2F1ED]">Send</h3>
                    </div>
                    <p className="mt-3 text-[13px] leading-[1.55] text-[#A1A1AA]">
                      Click Send or press Ctrl+Enter. Runs through the Node server.
                    </p>
                  </div>
                  <div className="mt-6 flex justify-center">
                    <span className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-[5px] bg-[#C4B5FD] text-[13px] font-semibold text-[#080808]">
                      <Play className="h-3 w-3" /> Send
                    </span>
                  </div>
                </div>

                <div className="l-card-subtle flex flex-col justify-between rounded-[10px] border border-[#222226] bg-[#0E0E11] p-5">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="landing-mono rounded-[4px] border border-[#2E2E33] px-1.5 py-0.5 text-[11px] text-[#A1A1AA]">
                        03
                      </span>
                      <h3 className="text-[17px] font-semibold text-[#F2F1ED]">Inspect</h3>
                    </div>
                    <p className="mt-3 text-[13px] leading-[1.55] text-[#A1A1AA]">
                      Check the status code, headers, raw bytes, and timing.
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between rounded-[5px] border border-[#2E2E33] bg-[#08080A] px-2.5 py-2 landing-mono text-[11px]">
                    <span className="rounded bg-[#163024] px-1.5 py-0.5 text-[#4ADE80]">200 OK</span>
                    <span className="text-[#A1A1AA]">JSON</span>
                    <span className="text-[#71717A]">Headers</span>
                  </div>
                </div>
              </div>
            </div>

            <div
              data-reveal
              className="mt-16 grid grid-cols-1 gap-8 border-t border-[#1F1F23] pt-10 md:grid-cols-3"
            >
              <div>
                <p className="landing-mono text-[11px] uppercase tracking-[0.14em] text-[#A78BFA]">
                  Before sending
                </p>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#A1A1AA]">
                  Editing the query table updates the URL right away, and vice versa. Duplicate keys and empty values work properly.
                </p>
              </div>
              <div>
                <p className="landing-mono text-[11px] uppercase tracking-[0.14em] text-[#A78BFA]">
                  On the wire
                </p>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#A1A1AA]">
                  Calls go through Node&apos;s native http/https modules with DNS pinning, redirect checks, and real TLS verification.
                </p>
              </div>
              <div>
                <p className="landing-mono text-[11px] uppercase tracking-[0.14em] text-[#A78BFA]">
                  When it lands
                </p>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#A1A1AA]">
                  Timing covers dispatch to final byte. Upstream 4xx and 5xx codes come through untouched so you see the real error.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 03 — Build requests your way (100svh) */}
        <section
          id="request-builder"
          className="flex min-h-[100svh] flex-col justify-center border-t border-[#1C1C1F] py-20"
        >
          <div className="mx-auto w-full max-w-[1360px] px-6 md:px-10">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-3">
                <h2 className="landing-display text-[36px] leading-[1.06] font-semibold tracking-[-0.035em] text-[#F2F1ED] md:text-[46px]">
                  <span className="landing-mask">
                    <span data-section-line>Build requests</span>
                  </span>
                  <span className="landing-mask">
                    <span data-section-line>your way.</span>
                  </span>
                </h2>
                <p data-reveal className="mt-4 text-[15px] leading-[1.6] text-[#A1A1AA]">
                  Methods, query params, headers, auth, and bodies all sit in one bar — right where you expect them.
                </p>
              </div>

              <ul data-reveal className="space-y-4 lg:col-span-3">
                {BUILD_FEATURES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.label} className="flex items-start gap-3 text-[13px]">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#A78BFA]" />
                      <span>
                        <strong className="font-medium text-[#F2F1ED]">{item.label}</strong>{' '}
                        <span className="text-[#71717A]">{item.desc}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="lg:col-span-6">
                <RequestBuilderMockup />
              </div>
            </div>

            <div
              data-reveal
              className="mt-16 grid grid-cols-1 gap-6 border-t border-[#1F1F23] pt-10 sm:grid-cols-2 lg:grid-cols-4"
            >
              {[
                { title: 'Params stay in sync', desc: 'Change a row or edit the URL — both stay up to date.' },
                { title: 'Secrets stay masked', desc: 'Bearer tokens, passwords, and API keys are hidden by default.' },
                { title: 'Catches bad JSON', desc: 'Format payloads or spot a missing comma before hitting send.' },
                { title: 'Locks down risky headers', desc: 'Transport headers like Host and Content-Length stay server-managed.' },
              ].map((item) => (
                <div key={item.title}>
                  <h3 className="text-[14px] font-semibold text-[#F2F1ED]">{item.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-[1.55] text-[#71717A]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 04 — Read the actual response (100svh) */}
        <section
          id="response-inspector"
          className="flex min-h-[100svh] flex-col justify-center border-t border-[#1C1C1F] py-20"
        >
          <div className="mx-auto w-full max-w-[1360px] px-6 md:px-10">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 className="landing-display text-[36px] leading-[1.06] font-semibold tracking-[-0.035em] text-[#F2F1ED] md:text-[48px]">
                  <span className="landing-mask">
                    <span data-section-line>Read the actual</span>
                  </span>
                  <span className="landing-mask">
                    <span data-section-line>response.</span>
                  </span>
                </h2>
                <p data-reveal className="mt-4 text-[15px] leading-[1.6] text-[#A1A1AA]">
                  Formatted JSON in Monaco, full headers, byte size, and real latency so you can see exactly what your server sent back.
                </p>
              </div>
              <div className="lg:col-span-8">
                <ResponseInspectorMockup />
              </div>
            </div>

            <div
              data-reveal
              className="mt-16 grid grid-cols-1 gap-8 border-t border-[#1F1F23] pt-10 md:grid-cols-3"
            >
              <div>
                <h3 className="text-[14px] font-semibold text-[#F2F1ED]">4xx and 5xx stay real</h3>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-[#71717A]">
                  A 401 or 422 comes back as a readable response body, not swallowed as a generic request error.
                </p>
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-[#F2F1ED]">Copy, search, save</h3>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-[#71717A]">
                  Grab the formatted body in one click, search inside big payloads, or download the raw file.
                </p>
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-[#F2F1ED]">HTML runs sandboxed</h3>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-[#71717A]">
                  If an endpoint returns HTML, the preview opens in an isolated iframe so scripts never touch the app.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 05 — Interactive Demo (100svh) */}
        <section
          id="demo"
          className="flex min-h-[100svh] items-center border-t border-[#1C1C1F] py-20"
        >
          <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-12 px-6 md:px-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="inline-block rounded-full bg-[#C4B5FD] px-3 py-1 text-[12px] font-semibold text-[#080808]">
                Live demo
              </span>
              <h2 className="landing-display mt-5 text-[36px] leading-[1.06] font-semibold tracking-[-0.035em] text-[#F2F1ED] md:text-[48px]">
                <span className="landing-mask">
                  <span data-section-line>Try a real</span>
                </span>
                <span className="landing-mask">
                  <span data-section-line>request.</span>
                </span>
              </h2>
              <p data-reveal className="mt-4 text-[15px] leading-[1.6] text-[#A1A1AA]">
                Hits a public JSONPlaceholder endpoint through reqo&apos;s backend right now — no sign-up needed.
              </p>

              <div data-reveal className="mt-8 border-t border-[#222226] pt-6">
                <p className="landing-mono text-[11px] uppercase tracking-[0.14em] text-[#71717A]">
                  Why it&apos;s limited
                </p>
                <p className="mt-2 text-[13px] leading-[1.6] text-[#71717A]">
                  This demo only allows three read-only endpoints on <code className="landing-mono text-[#A1A1AA]">POST /api/demo</code>, so nobody can use it as an open proxy.
                </p>
              </div>
            </div>
            <div data-reveal className="lg:col-span-8">
              <InteractiveDemo />
            </div>
          </div>
        </section>

        {/* 06 — Keep your work organized (100svh) */}
        <section className="flex min-h-[100svh] items-center border-t border-[#1C1C1F] py-20">
          <div className="mx-auto w-full max-w-[1360px] px-6 md:px-10">
            <div className="mb-12">
              <h2 className="landing-display text-[36px] leading-[1.06] font-semibold tracking-[-0.035em] text-[#F2F1ED] md:text-[50px]">
                <span className="landing-mask">
                  <span data-section-line>Keep your work organized.</span>
                </span>
              </h2>
              <p data-reveal className="mt-3 max-w-2xl text-[16px] leading-[1.6] text-[#A1A1AA]">
                Collections, environments, history, and cURL in one place — saved locally in your browser.
              </p>
            </div>

            <div data-reveal className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* Saved collections */}
              <div className="flex flex-col">
                <div className="l-card-subtle flex-1 rounded-[10px] border border-[#222226] bg-[#0E0E11] p-4">
                  <div className="mb-3 flex items-center gap-2 text-[12px] font-medium text-[#D4D4D8]">
                    <FolderOpen className="h-3.5 w-3.5 text-[#A78BFA]" /> Collections
                  </div>
                  <div className="space-y-1 rounded-[6px] border border-[#1E1E22] bg-[#08080A] p-3 text-[11px]">
                    <div className="mb-1 text-[#D4D4D8]">⌄ Demo API</div>
                    <div className="flex items-center gap-2 rounded bg-[#24212D] px-2 py-1.5">
                      <span className="landing-mono w-9 text-[9px] font-semibold text-[#4ADE80]">GET</span>
                      <span className="text-[#F2F1ED]">List users</span>
                    </div>
                    <div className="flex items-center gap-2 px-2 py-1.5 text-[#A1A1AA]">
                      <span className="landing-mono w-9 text-[9px] font-semibold text-[#FBBF24]">POST</span>
                      <span>Create user</span>
                    </div>
                    <div className="flex items-center gap-2 px-2 py-1.5 text-[#A1A1AA]">
                      <span className="landing-mono w-9 text-[9px] font-semibold text-[#A78BFA]">PATCH</span>
                      <span>Update user</span>
                    </div>
                    <div className="flex items-center gap-2 px-2 py-1.5 text-[#A1A1AA]">
                      <span className="landing-mono w-9 text-[9px] font-semibold text-[#F87171]">DEL</span>
                      <span>Remove user</span>
                    </div>
                  </div>
                </div>
                <h3 className="mt-4 text-[18px] font-semibold text-[#F2F1ED]">Saved collections</h3>
                <p className="mt-1.5 text-[14px] leading-[1.55] text-[#A1A1AA]">
                  Organize requests into collections and folders, and export them as JSON with secrets stripped.
                </p>
              </div>

              {/* Environments & variables */}
              <div className="flex flex-col">
                <div className="l-card-subtle flex-1 rounded-[10px] border border-[#222226] bg-[#0E0E11] p-4">
                  <div className="mb-3 flex items-center justify-between text-[12px] font-medium text-[#D4D4D8]">
                    <span className="inline-flex items-center gap-2">
                      <Layers className="h-3.5 w-3.5 text-[#A78BFA]" /> Environments
                    </span>
                    <span className="rounded border border-[#2E2E33] px-2 py-0.5 text-[10px] text-[#A1A1AA]">
                      + New
                    </span>
                  </div>
                  <div className="space-y-2 rounded-[6px] border border-[#1E1E22] bg-[#08080A] p-3 text-[12px]">
                    <div className="flex items-center justify-between rounded bg-[#141418] px-2.5 py-2">
                      <span className="flex items-center gap-2 text-[#F2F1ED]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" /> Production
                      </span>
                      <span className="rounded bg-[#24212D] px-2 py-0.5 text-[10px] text-[#C4B5FD]">
                        Active
                      </span>
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-2 text-[#A1A1AA]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#52525B]" /> Staging
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-2 text-[#A1A1AA]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#52525B]" /> Development
                    </div>
                  </div>
                </div>
                <h3 className="mt-4 text-[18px] font-semibold text-[#F2F1ED]">
                  Environments &amp; variables
                </h3>
                <p className="mt-1.5 text-[14px] leading-[1.55] text-[#A1A1AA]">
                  Define Development, Staging, and Production variables and switch context instantly with secret masking.
                </p>
              </div>

              {/* History & cURL */}
              <div className="flex flex-col">
                <div className="l-card-subtle flex-1 rounded-[10px] border border-[#222226] bg-[#0E0E11] p-4">
                  <div className="mb-3 flex items-center gap-2 text-[12px] font-medium text-[#D4D4D8]">
                    <Clock className="h-3.5 w-3.5 text-[#A78BFA]" /> History
                  </div>
                  <div className="space-y-2 rounded-[6px] border border-[#1E1E22] bg-[#08080A] p-3 landing-mono text-[11px]">
                    <div className="flex items-center justify-between px-1.5 py-1.5">
                      <span className="flex items-center gap-2 text-[#D4D4D8]">
                        <span className="rounded bg-[#163024] px-1.5 py-0.5 text-[9px] text-[#4ADE80]">
                          GET
                        </span>
                        /v1/users
                      </span>
                      <span className="text-[#71717A]">200</span>
                    </div>
                    <div className="flex items-center justify-between px-1.5 py-1.5">
                      <span className="flex items-center gap-2 text-[#D4D4D8]">
                        <span className="rounded bg-[#2C2414] px-1.5 py-0.5 text-[9px] text-[#FBBF24]">
                          POST
                        </span>
                        /v1/users
                      </span>
                      <span className="text-[#71717A]">201</span>
                    </div>
                    <div className="flex items-center justify-between px-1.5 py-1.5">
                      <span className="flex items-center gap-2 text-[#D4D4D8]">
                        <span className="rounded bg-[#163024] px-1.5 py-0.5 text-[9px] text-[#4ADE80]">
                          GET
                        </span>
                        /v1/projects
                      </span>
                      <span className="text-[#71717A]">200</span>
                    </div>
                  </div>
                </div>
                <h3 className="mt-4 text-[18px] font-semibold text-[#F2F1ED]">History &amp; cURL</h3>
                <p className="mt-1.5 text-[14px] leading-[1.55] text-[#A1A1AA]">
                  Search past requests, reopen them in one click, and safely import or copy cURL commands via Ctrl+K.
                </p>
              </div>
            </div>

            <div
              data-reveal
              className="mt-14 grid grid-cols-2 gap-4 rounded-[8px] border border-[#1F1F23] bg-[#0D0D10] px-6 py-4 lg:grid-cols-4"
            >
              {[
                ['Ctrl / Cmd + Enter', 'Send active request'],
                ['Ctrl / Cmd + S', 'Save to collection'],
                ['Ctrl / Cmd + K', 'Command palette & cURL'],
                ['Ctrl / Cmd + Alt + N', 'Open new tab'],
              ].map(([shortcut, label]) => (
                <div key={shortcut} className="flex flex-col gap-1">
                  <kbd className="landing-mono text-[12px] text-[#C4B5FD]">{shortcut}</kbd>
                  <span className="text-[12px] text-[#71717A]">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 07 — Where it fits (100svh) */}
        <section className="flex min-h-[100svh] items-center border-t border-[#1C1C1F] py-20">
          <div className="mx-auto w-full max-w-[1360px] px-6 md:px-10">
            <h2 className="landing-display mb-14 text-[36px] leading-[1.06] font-semibold tracking-[-0.035em] text-[#F2F1ED] md:text-[50px]">
              <span className="landing-mask">
                <span data-section-line>Where it fits.</span>
              </span>
            </h2>

            <div
              data-reveal
              className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#222226]"
            >
              {USE_CASES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className={`flex items-start gap-4 ${idx === 0 ? 'md:pr-10' : idx === 1 ? 'md:px-10' : 'md:pl-10'}`}
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] border border-[#2A2A2E] bg-[#111114] text-[#D4D4D8]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-[19px] font-semibold text-[#F2F1ED]">{item.title}</h3>
                      <p className="mt-2 text-[14px] leading-[1.6] text-[#A1A1AA]">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              data-reveal
              className="mt-16 overflow-hidden rounded-[10px] border border-[#222226] bg-[#0D0D10]"
            >
              <div className="grid grid-cols-1 divide-y divide-[#1E1E22] md:grid-cols-3 md:divide-x md:divide-y-0">
                <div className="p-6">
                  <p className="landing-mono text-[11px] uppercase tracking-[0.14em] text-[#A78BFA]">
                    Zero install
                  </p>
                  <p className="mt-2 text-[15px] font-medium text-[#F2F1ED]">
                    Runs directly in the browser
                  </p>
                  <p className="mt-1.5 text-[13px] leading-[1.55] text-[#71717A]">
                    No heavy desktop binary or forced account setup before inspecting your first endpoint.
                  </p>
                </div>
                <div className="p-6">
                  <p className="landing-mono text-[11px] uppercase tracking-[0.14em] text-[#A78BFA]">
                    Export safe
                  </p>
                  <p className="mt-2 text-[15px] font-medium text-[#F2F1ED]">
                    Secrets stripped by default
                  </p>
                  <p className="mt-1.5 text-[13px] leading-[1.55] text-[#71717A]">
                    Collection JSON exports remove Bearer tokens, Basic passwords, and API keys automatically.
                  </p>
                </div>
                <div className="p-6">
                  <p className="landing-mono text-[11px] uppercase tracking-[0.14em] text-[#A78BFA]">
                    Keyboard native
                  </p>
                  <p className="mt-2 text-[15px] font-medium text-[#F2F1ED]">
                    Built for speed on every tab
                  </p>
                  <p className="mt-1.5 text-[13px] leading-[1.55] text-[#71717A]">
                    Switch environments, import cURL, flip split orientations, and fire requests without leaving the keyboard.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 08 — FAQ (100svh) */}
        <section
          id="faq"
          className="flex min-h-[100svh] items-center border-t border-[#1C1C1F] py-20"
        >
          <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 items-start gap-12 px-6 md:px-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="landing-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
                FAQ
              </p>
              <h2 className="landing-display mt-3 text-[36px] leading-[1.06] font-semibold tracking-[-0.035em] text-[#F2F1ED] md:text-[48px]">
                <span className="landing-mask">
                  <span data-section-line>Common</span>
                </span>
                <span className="landing-mask">
                  <span data-section-line>questions.</span>
                </span>
              </h2>
              <p data-reveal className="mt-4 text-[15px] leading-[1.6] text-[#A1A1AA]">
                Quick answers to help you get started.
              </p>

              <div
                data-reveal
                className="mt-8 rounded-[8px] border border-[#222226] bg-[#0E0E11] p-5"
              >
                <p className="text-[14px] font-medium text-[#F2F1ED]">
                  Looking for technical details?
                </p>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-[#71717A]">
                  Read about keyboard shortcuts, SSRF protections, environment variables, and cURL parsing.
                </p>
                <Link
                  to="/docs"
                  className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#C4B5FD] hover:underline"
                >
                  Open documentation <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div data-reveal className="lg:col-span-8">
              <FaqAccordion />
            </div>
          </div>
        </section>

        {/* 09 — Final CTA + Footer (100svh) */}
        <section className="flex min-h-[100svh] flex-col border-t border-[#1C1C1F]">
          <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col items-center justify-center px-6 py-24 text-center md:px-10">
            <p className="landing-mono mb-6 text-[11px] uppercase tracking-[0.2em] text-[#A78BFA]">
              reqo.
            </p>
            <h2 className="landing-display text-[40px] leading-[1.06] font-semibold tracking-[-0.04em] text-[#F2F1ED] sm:text-[56px] lg:text-[68px]">
              <span className="landing-mask">
                <span data-section-line>Ready when you are.</span>
              </span>
            </h2>
            <p data-reveal className="mt-4 max-w-lg text-[16px] leading-[1.6] text-[#A1A1AA]">
              Open a tab and send your first request.
            </p>
            <div data-reveal className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/workspace"
                className="l-btn inline-flex h-12 items-center gap-2 rounded-[6px] bg-[#C4B5FD] px-7 text-[15px] font-semibold text-[#080808] hover:bg-[#D4C8FE]"
              >
                <span>Open Reqo</span>
                <ArrowUpRight className="l-arrow h-4 w-4" />
              </Link>
              <Link
                to="/docs"
                className="l-btn inline-flex h-12 items-center rounded-[6px] border border-[#27272A] px-6 text-[14px] font-medium text-[#F2F1ED] hover:border-[#52525B]"
              >
                Read docs
              </Link>
            </div>
          </div>

          <footer className="border-t border-[#1C1C1F]">
            <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-4 px-6 py-7 sm:flex-row sm:items-center md:px-10">
              <span className="landing-display text-[19px] font-semibold tracking-[-0.03em] text-[#F2F1ED]">
                reqo<span className="text-[#A78BFA]">.</span>
              </span>
              <div className="flex flex-wrap items-center gap-7 text-[13px] text-[#A1A1AA]">
                <Link to="/docs" className="l-nav-link hover:text-[#F2F1ED]">
                  Documentation
                </Link>
                <Link to="/workspace" className="l-nav-link hover:text-[#F2F1ED]">
                  Workspace
                </Link>
                <a href="#how-it-works" className="l-nav-link hover:text-[#F2F1ED]">
                  Product
                </a>
                <span className="text-[#52525B]">© {new Date().getFullYear()} reqo.</span>
              </div>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}

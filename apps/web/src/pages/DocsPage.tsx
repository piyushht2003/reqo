import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '../features/landing/landing.css';
import { LandingNavbar } from '../features/landing/LandingNavbar';

export function DocsPage() {
  return (
    <div className="landing-root min-h-screen bg-[#080808] text-[#F2F1ED]">
      <LandingNavbar />

      <main className="mx-auto max-w-[820px] space-y-12 px-6 pt-28 pb-24 md:px-10">
        <section>
          <p className="landing-mono text-[11px] uppercase tracking-[0.16em] text-[#A78BFA]">
            Docs
          </p>
          <h1 className="landing-display mt-3 text-[40px] font-semibold tracking-[-0.035em] text-[#F2F1ED]">
            How to use reqo.
          </h1>
          <p className="mt-3 text-[16px] leading-[1.65] text-[#A1A1AA]">
            A quick guide to sending requests, saving them, and using variables. No sign-up is needed — everything in guest mode stays saved in your browser.
          </p>
        </section>

        <section className="space-y-3 border-t border-[#222226] pt-8">
          <h2 className="landing-display text-[22px] font-semibold text-[#F2F1ED]">
            Send your first request
          </h2>
          <ol className="list-decimal space-y-2 pl-5 text-[15px] leading-[1.65] text-[#A1A1AA]">
            <li>Open the <Link to="/workspace" className="text-[#C4B5FD] hover:underline">workspace</Link>.</li>
            <li>Pick a method like <code className="landing-mono text-[13px] text-[#4ADE80]">GET</code> or <code className="landing-mono text-[13px] text-[#FBBF24]">POST</code>.</li>
            <li>Paste an API URL (for example, <code className="landing-mono text-[13px] text-[#E4E4E7]">https://jsonplaceholder.typicode.com/todos/1</code>).</li>
            <li>Click <strong className="text-[#F2F1ED]">Send</strong> or press <kbd className="landing-mono rounded border border-[#2E2E33] px-1.5 py-0.5 text-[12px] text-[#E4E4E7]">Ctrl / Cmd + Enter</kbd>.</li>
          </ol>
          <p className="pt-1 text-[15px] leading-[1.65] text-[#A1A1AA]">
            You&apos;ll see the real status code (like <code className="landing-mono text-[13px] text-[#4ADE80]">200 OK</code> or <code className="landing-mono text-[13px] text-[#F87171]">404 Not Found</code>), how long it took, how big the response was, the headers, and formatted JSON below.
          </p>
        </section>

        <section className="space-y-3 border-t border-[#222226] pt-8">
          <h2 className="landing-display text-[22px] font-semibold text-[#F2F1ED]">
            Params, headers, auth, and body
          </h2>
          <p className="text-[15px] leading-[1.65] text-[#A1A1AA]">
            Under the URL bar you have four tabs:
          </p>
          <ul className="list-disc space-y-2 pl-5 text-[15px] leading-[1.65] text-[#A1A1AA]">
            <li><strong className="text-[#F2F1ED]">Params:</strong> Add query strings like <code className="landing-mono text-[13px] text-[#E4E4E7]">limit=10</code>. Editing the table updates the URL automatically, and editing the URL updates the table.</li>
            <li><strong className="text-[#F2F1ED]">Headers:</strong> Add custom headers like <code className="landing-mono text-[13px] text-[#E4E4E7]">Accept</code> or <code className="landing-mono text-[13px] text-[#E4E4E7]">X-Request-ID</code>.</li>
            <li><strong className="text-[#F2F1ED]">Authorization:</strong> Attach a Bearer token, Basic username/password, or API key. Values are hidden by default — click the eye icon to reveal them.</li>
            <li><strong className="text-[#F2F1ED]">Body:</strong> Send JSON, XML, plain text, or URL-encoded form data. For JSON, you get live syntax checks and a <strong className="text-[#F2F1ED]">Format</strong> button.</li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-[#222226] pt-8">
          <h2 className="landing-display text-[22px] font-semibold text-[#F2F1ED]">
            Saving requests &amp; exporting
          </h2>
          <p className="text-[15px] leading-[1.65] text-[#A1A1AA]">
            Press <kbd className="landing-mono rounded border border-[#2E2E33] px-1.5 py-0.5 text-[12px] text-[#E4E4E7]">Ctrl / Cmd + S</kbd> (or click Save) to save a request into a collection. In the left sidebar you can create folders, rename or duplicate requests, and export any collection as a <code className="landing-mono text-[13px] text-[#E4E4E7]">.reqo.json</code> file.
          </p>
          <p className="text-[15px] leading-[1.65] text-[#A1A1AA]">
            When you export a collection, secret tokens and passwords are removed automatically so you don&apos;t accidentally share them.
          </p>
        </section>

        <section className="space-y-3 border-t border-[#222226] pt-8">
          <h2 className="landing-display text-[22px] font-semibold text-[#F2F1ED]">
            Using environments
          </h2>
          <p className="text-[15px] leading-[1.65] text-[#A1A1AA]">
            Environments let you switch between different servers (like Development, Staging, and Production) without editing every single URL.
          </p>
          <p className="text-[15px] leading-[1.65] text-[#A1A1AA]">
            Click the Environments icon on the far left rail, add a variable like <code className="landing-mono text-[13px] text-[#A78BFA]">BASE_URL</code>, then write <code className="landing-mono text-[13px] text-[#A78BFA]">{'{{BASE_URL}}'}/users</code> in your request. You&apos;ll see a preview of the full URL right under the address bar before you send it.
          </p>
        </section>

        <section className="space-y-3 border-t border-[#222226] pt-8">
          <h2 className="landing-display text-[22px] font-semibold text-[#F2F1ED]">
            Importing or copying cURL
          </h2>
          <p className="text-[15px] leading-[1.65] text-[#A1A1AA]">
            Press <kbd className="landing-mono rounded border border-[#2E2E33] px-1.5 py-0.5 text-[12px] text-[#E4E4E7]">Ctrl / Cmd + K</kbd> to open the command palette. From there you can copy your current request as a <code className="landing-mono text-[13px] text-[#E4E4E7]">curl</code> command, or paste someone else&apos;s cURL snippet to open it in a new tab. Imported commands are just parsed into fields — nothing is ever run in a terminal.
          </p>
        </section>

        <section className="space-y-4 border-t border-[#222226] pt-8">
          <h2 className="landing-display text-[22px] font-semibold text-[#F2F1ED]">
            Keyboard shortcuts
          </h2>
          <div className="overflow-hidden rounded-[8px] border border-[#262626]">
            {[
              ['Send the active request', 'Ctrl / Cmd + Enter'],
              ['Save to your collection', 'Ctrl / Cmd + S'],
              ['Open command palette (search, cURL, theme)', 'Ctrl / Cmd + K'],
              ['Open a new request tab', 'Ctrl / Cmd + Alt + N'],
            ].map(([label, shortcut]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 border-b border-[#222226] bg-[#0E0E11] px-4 py-3 text-[14px] last:border-b-0"
              >
                <span className="text-[#D4D4D8]">{label}</span>
                <kbd className="landing-mono shrink-0 rounded-[4px] border border-[#2E2E33] bg-[#08080A] px-2 py-0.5 text-[12px] text-[#A1A1AA]">
                  {shortcut}
                </kbd>
              </div>
            ))}
          </div>
          <p className="text-[13px] text-[#71717A]">
            On macOS, if <code className="landing-mono">Cmd + Option + N</code> is taken by a browser extension or layout, you can always use <code className="landing-mono">Cmd + K</code> → New request tab.
          </p>
        </section>

        <section className="space-y-3 border-t border-[#222226] pt-8">
          <h2 className="landing-display text-[22px] font-semibold text-[#F2F1ED]">
            Why is localhost blocked by default?
          </h2>
          <p className="text-[15px] leading-[1.65] text-[#A1A1AA]">
            Because requests run through the reqo. backend server, allowing private or internal IP addresses on a public deployment would be a security risk (SSRF). So in hosted mode, localhost, private network ranges, and cloud metadata addresses are blocked automatically, and redirects are re-checked before following.
          </p>
          <p className="text-[15px] leading-[1.65] text-[#A1A1AA]">
            If you&apos;re running reqo. locally on your own computer and want to test a local API, set <code className="landing-mono text-[13px] text-[#E4E4E7]">ALLOW_LOCAL_TARGETS=true</code> in your server <code className="landing-mono text-[13px] text-[#E4E4E7]">.env</code> file and restart the backend.
          </p>
        </section>

        <section className="border-t border-[#222226] pt-8">
          <Link
            to="/workspace"
            className="l-btn inline-flex h-11 items-center gap-2 rounded-[6px] bg-[#C4B5FD] px-6 text-[14px] font-semibold text-[#080808] hover:bg-[#D4C8FE]"
          >
            Open the workspace <ArrowUpRight className="l-arrow h-4 w-4" />
          </Link>
        </section>
      </main>
    </div>
  );
}

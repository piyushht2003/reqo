import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'What APIs can I test?',
    a: 'Any public HTTP or HTTPS endpoint — REST, GraphQL, webhooks, whatever returns a response. GET, POST, PUT, PATCH, DELETE, HEAD, and OPTIONS are all supported.',
  },
  {
    q: 'Do my saved requests stay around?',
    a: 'Yes. You can organize requests into collections and folders, duplicate or rename them, and export them as JSON. In guest mode everything is saved right in your browser.',
  },
  {
    q: 'How do environments work?',
    a: 'Make separate environments for dev, staging, or prod. Add variables like BASE_URL or API_TOKEN, then drop {{BASE_URL}} anywhere in a URL, header, query param, auth field, or body.',
  },
  {
    q: 'Can I hit localhost?',
    a: 'Hosted mode blocks localhost, private ranges, and cloud metadata IPs so the backend cannot be abused for SSRF. If you run reqo locally, set ALLOW_LOCAL_TARGETS=true in your .env file.',
  },
  {
    q: 'Do I have to sign up first?',
    a: 'Nope. Open the workspace and send requests straight away. Postgres + Prisma schema and auth helpers are already wired up if you want accounts and sync later.',
  },
  {
    q: 'How does cURL import work?',
    a: 'Hit Ctrl / Cmd + K in the workspace and pick "Import cURL command". It parses the string into request fields using TypeScript — it never runs anything in a shell.',
  },
  {
    q: 'What actually gets saved in history?',
    a: 'Just the method, URL, status code, timing, and timestamp. Response bodies and secret tokens are not stored in history.',
  },
];

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <div className="divide-y divide-[#222226] border-y border-[#222226]">
      {FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[#FAFAFA]"
            >
              <span className="text-[16px] font-medium text-[#F2F1ED]">{item.q}</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 text-[#A1A1AA] transition-transform duration-200"
                style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
              />
            </button>
            {isOpen && (
              <p className="pb-5 pr-8 text-[14px] leading-[1.65] text-[#A1A1AA]">
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

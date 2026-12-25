import {
  Check,
  ChevronDown,
  Clock,
  Copy,
  Download,
  FolderOpen,
  Layers,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  X,
} from 'lucide-react';

export function HeroWorkspaceMockup() {
  return (
    <div
      data-hero-stage
      className="overflow-hidden rounded-[10px] border border-[#27272A] bg-[#0C0C0E] text-left"
      style={{ boxShadow: '0 32px 96px rgba(0, 0, 0, 0.72)' }}
      aria-label="Reqo workspace interface preview"
    >
      {/* Top chrome */}
      <div className="flex h-10 items-center justify-between border-b border-[#1F1F23] bg-[#121215] px-4">
        <div className="flex items-center gap-4">
          <span className="landing-display text-[15px] font-semibold text-[#F2F1ED]">
            reqo<span className="text-[#A78BFA]">.</span>
          </span>
          <span className="hidden items-center gap-1 text-[11px] text-[#A1A1AA] sm:inline-flex">
            Personal workspace <ChevronDown className="h-3 w-3 opacity-60" />
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-[#A1A1AA]">
          <span className="inline-flex items-center gap-1">
            Development <ChevronDown className="h-3 w-3 opacity-60" />
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[205px_1fr]">
        {/* Sidebar */}
        <div className="hidden border-r border-[#1F1F23] bg-[#0F0F12] p-3 md:block">
          <div className="mb-3 flex items-center gap-1.5">
            <div className="flex h-7 flex-1 items-center gap-1.5 rounded-[5px] border border-[#27272A] bg-[#18181B] px-2 text-[10px] text-[#71717A]">
              <Search className="h-3 w-3" />
              <span className="truncate">Search requests...</span>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] bg-[#A78BFA] text-[#080808]">
              <Plus className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="mb-3 space-y-1 text-[11px] text-[#A1A1AA]">
            <div className="flex items-center gap-2 rounded px-2 py-1 text-[#F2F1ED]">
              <FolderOpen className="h-3.5 w-3.5 text-[#A78BFA]" /> Collections
            </div>
            <div className="flex items-center gap-2 rounded px-2 py-1">
              <Layers className="h-3.5 w-3.5" /> Environments
            </div>
            <div className="flex items-center gap-2 rounded px-2 py-1">
              <Clock className="h-3.5 w-3.5" /> History
            </div>
          </div>

          <div className="border-t border-[#1F1F23] pt-2.5 text-[11px]">
            <div className="mb-1 flex items-center gap-1 px-1.5 text-[#D4D4D8]">
              <ChevronDown className="h-3 w-3 text-[#71717A]" /> Demo API
            </div>
            <div className="space-y-0.5 pl-1">
              <div className="flex items-center gap-2 rounded-[4px] bg-[#24212D] px-2 py-1.5">
                <span className="landing-mono w-9 text-[9px] font-semibold text-[#4ADE80]">GET</span>
                <span className="truncate text-[#F2F1ED]">List users</span>
              </div>
              <div className="flex items-center gap-2 px-2 py-1.5 text-[#A1A1AA]">
                <span className="landing-mono w-9 text-[9px] font-semibold text-[#FBBF24]">POST</span>
                <span className="truncate">Create user</span>
              </div>
              <div className="flex items-center gap-2 px-2 py-1.5 text-[#A1A1AA]">
                <span className="landing-mono w-9 text-[9px] font-semibold text-[#A78BFA]">PATCH</span>
                <span className="truncate">Update user</span>
              </div>
              <div className="flex items-center gap-2 px-2 py-1.5 text-[#A1A1AA]">
                <span className="landing-mono w-9 text-[9px] font-semibold text-[#F87171]">DEL</span>
                <span className="truncate">Remove user</span>
              </div>
            </div>
            <div className="mt-2 px-1.5 text-[#71717A]">› Authentication</div>
          </div>
        </div>

        {/* Main request editor */}
        <div className="bg-[#0A0A0C]">
          <div className="flex h-9 items-center border-b border-[#1F1F23] px-1">
            <div className="flex h-full items-center gap-2 border-r border-[#1F1F23] bg-[#161619] px-3 text-[11px]">
              <span className="landing-mono text-[9px] font-semibold text-[#4ADE80]">GET</span>
              <span className="text-[#F2F1ED]">List users</span>
              <X className="ml-1.5 h-3 w-3 text-[#71717A]" />
            </div>
            <Plus className="ml-2.5 h-3.5 w-3.5 text-[#71717A]" />
          </div>

          <div className="flex items-center gap-2 p-3.5">
            <div className="flex h-9 min-w-0 flex-1 items-center rounded-[5px] border border-[#2E2E33] bg-[#121215]">
              <span className="landing-mono flex h-full items-center gap-1 border-r border-[#2E2E33] px-2.5 text-[11px] font-semibold text-[#4ADE80]">
                GET <ChevronDown className="h-3 w-3" />
              </span>
              <span className="landing-mono truncate px-2.5 text-[11px] text-[#E4E4E7]">
                https://api.example.com/v1/users
              </span>
            </div>
            <span className="inline-flex h-9 shrink-0 items-center gap-1 rounded-[5px] bg-[#C4B5FD] px-3.5 text-[11px] font-semibold text-[#080808]">
              Send <Play className="h-2.5 w-2.5 fill-current" />
            </span>
          </div>

          <div className="flex items-center gap-5 border-b border-[#1F1F23] px-3.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 border-b-2 border-[#A78BFA] pb-2 font-medium text-[#F2F1ED]">
              Params <span className="landing-mono rounded bg-[#24212D] px-1 text-[9px] text-[#C4B5FD]">2</span>
            </span>
            <span className="pb-2 text-[#A1A1AA]">Headers</span>
            <span className="pb-2 text-[#A1A1AA]">Body</span>
            <span className="pb-2 text-[#A1A1AA]">Auth</span>
          </div>

          <div className="p-3.5">
            <div className="overflow-hidden rounded-[5px] border border-[#222226] text-[11px]">
              <div className="grid grid-cols-[28px_1fr_0.8fr_1fr] border-b border-[#222226] bg-[#121215] text-[#71717A]">
                <div className="p-1.5" />
                <div className="border-l border-[#222226] px-2.5 py-1.5">Key</div>
                <div className="border-l border-[#222226] px-2.5 py-1.5">Value</div>
                <div className="border-l border-[#222226] px-2.5 py-1.5">Description</div>
              </div>
              {[
                { key: 'page', value: '1', desc: 'Page number', checked: true },
                { key: 'limit', value: '20', desc: 'Users per page', checked: true },
                { key: 'Key', value: 'Value', desc: 'Description', checked: false },
              ].map((row, idx) => (
                <div
                  key={row.key}
                  className={`grid grid-cols-[28px_1fr_0.8fr_1fr] ${idx > 0 ? 'border-t border-[#1E1E22]' : ''} ${row.checked ? 'text-[#E4E4E7]' : 'text-[#52525B]'}`}
                >
                  <div className="flex items-center justify-center p-1.5">
                    {row.checked ? (
                      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[3px] bg-[#A78BFA] text-[#080808]">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    ) : (
                      <span className="h-3.5 w-3.5 rounded-[3px] border border-[#3F3F46]" />
                    )}
                  </div>
                  <div className="landing-mono border-l border-[#1E1E22] px-2.5 py-2">{row.key}</div>
                  <div className="landing-mono border-l border-[#1E1E22] px-2.5 py-2">{row.value}</div>
                  <div className="truncate border-l border-[#1E1E22] px-2.5 py-2 text-[#71717A]">
                    {row.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RequestBuilderMockup() {
  return (
    <div className="l-card-subtle overflow-hidden rounded-[10px] border border-[#27272A] bg-[#0E0E11] p-5">
      <div data-rb-layer className="flex items-center gap-2.5">
        <div className="flex h-10 min-w-0 flex-1 items-center rounded-[5px] border border-[#2E2E33] bg-[#141418]">
          <span className="landing-mono flex h-full items-center gap-1.5 border-r border-[#2E2E33] px-3 text-[12px] font-semibold text-[#4ADE80]">
            GET <ChevronDown className="h-3 w-3" />
          </span>
          <span className="landing-mono truncate px-3 text-[12px] text-[#E4E4E7]">
            https://api.example.com/v1/users
          </span>
        </div>
        <span className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[5px] bg-[#C4B5FD] px-4 text-[12px] font-semibold text-[#080808]">
          Send <Play className="h-3 w-3 fill-current" />
        </span>
      </div>

      <div data-rb-layer className="mt-4 flex items-center gap-5 border-b border-[#222226] text-[12px]">
        <span className="inline-flex items-center gap-1.5 pb-2.5 text-[#A1A1AA]">
          Params <span className="landing-mono rounded bg-[#1E1E24] px-1 text-[10px]">2</span>
        </span>
        <span className="inline-flex items-center gap-1.5 pb-2.5 text-[#A1A1AA]">
          Headers <span className="landing-mono rounded bg-[#1E1E24] px-1 text-[10px]">2</span>
        </span>
        <span className="border-b-2 border-[#A78BFA] pb-2.5 font-medium text-[#F2F1ED]">Body</span>
        <span className="pb-2.5 text-[#A1A1AA]">Auth</span>
      </div>

      <div data-rb-layer className="mt-3.5 flex items-center gap-2 text-[11px]">
        <span className="rounded-[4px] border border-[#A78BFA]/40 bg-[#24212D] px-2.5 py-1 font-medium text-[#C4B5FD]">
          JSON
        </span>
        <span className="px-2.5 py-1 text-[#71717A]">Form</span>
        <span className="px-2.5 py-1 text-[#71717A]">XML</span>
        <span className="px-2.5 py-1 text-[#71717A]">Raw</span>
      </div>

      <pre
        data-rb-layer
        className="landing-mono mt-3 overflow-x-auto rounded-[6px] border border-[#222226] bg-[#08080A] p-4 text-[12px] leading-[1.7] text-[#D4D4D8]"
      >
        <span className="text-[#52525B]">1  </span>{'{\n'}
        <span className="text-[#52525B]">2  </span>{'  '}
        <span className="text-[#C4B5FD]">&quot;include&quot;</span>: [
        <span className="text-[#A5D6A7]">&quot;projects&quot;</span>,{' '}
        <span className="text-[#A5D6A7]">&quot;org&quot;</span>],{'\n'}
        <span className="text-[#52525B]">3  </span>{'  '}
        <span className="text-[#C4B5FD]">&quot;verbose&quot;</span>: <span className="text-[#FBBF24]">true</span>{'\n'}
        <span className="text-[#52525B]">4  </span>{'}'}
      </pre>
    </div>
  );
}

export function ResponseInspectorMockup() {
  return (
    <div className="l-card-subtle overflow-hidden rounded-[10px] border border-[#27272A] bg-[#0E0E11]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222226] px-5 py-3.5">
        <span className="text-[13px] font-semibold text-[#F2F1ED]">Response</span>
        <div className="flex items-center gap-3">
          <div className="landing-mono flex items-center gap-3 text-[12px]">
            <span className="rounded-[4px] bg-[#163024] px-2 py-0.5 font-medium text-[#4ADE80]">
              200 OK
            </span>
            <span className="text-[#A1A1AA]">application/json</span>
            <span className="hidden text-[#71717A] sm:inline">Illustrative</span>
          </div>
          <div className="hidden items-center gap-2 text-[#71717A] sm:flex">
            <Copy className="h-3.5 w-3.5" />
            <Download className="h-3.5 w-3.5" />
            <MoreHorizontal className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6 border-b border-[#222226] px-5 text-[12px]">
        <span className="border-b-2 border-[#A78BFA] py-2.5 font-medium text-[#F2F1ED]">Body</span>
        <span className="inline-flex items-center gap-1.5 py-2.5 text-[#A1A1AA]">
          Headers <span className="landing-mono rounded bg-[#1E1E24] px-1 text-[10px]">7</span>
        </span>
      </div>

      <div className="flex items-center gap-2 border-b border-[#1E1E22] px-5 py-2.5 text-[11px]">
        <span className="rounded-[4px] border border-[#A78BFA]/40 bg-[#24212D] px-2.5 py-0.5 font-medium text-[#C4B5FD]">
          Pretty
        </span>
        <span className="px-2 py-0.5 text-[#71717A]">Raw</span>
        <span className="px-2 py-0.5 text-[#71717A]">Preview</span>
      </div>

      <pre
        data-ri-code
        className="landing-mono overflow-x-auto bg-[#08080A] p-5 text-[13px] leading-[1.75] text-[#D4D4D8]"
      >
        <span className="text-[#52525B]">1  </span>{'{\n'}
        <span className="text-[#52525B]">2  </span>{'  '}
        <span className="text-[#C4B5FD]">&quot;users&quot;</span>: [{'\n'}
        <span className="text-[#52525B]">3  </span>{'    {\n'}
        <span className="text-[#52525B]">4  </span>{'      '}
        <span className="text-[#C4B5FD]">&quot;id&quot;</span>: <span className="text-[#FBBF24]">1</span>,{'\n'}
        <span className="text-[#52525B]">5  </span>{'      '}
        <span className="text-[#C4B5FD]">&quot;name&quot;</span>: <span className="text-[#A5D6A7]">&quot;Alex Morgan&quot;</span>,{'\n'}
        <span className="text-[#52525B]">6  </span>{'      '}
        <span className="text-[#C4B5FD]">&quot;role&quot;</span>: <span className="text-[#A5D6A7]">&quot;developer&quot;</span>{'\n'}
        <span className="text-[#52525B]">7  </span>{'    }\n'}
        <span className="text-[#52525B]">8  </span>{'  ],\n'}
        <span className="text-[#52525B]">9  </span>{'  '}
        <span className="text-[#C4B5FD]">&quot;total&quot;</span>: <span className="text-[#FBBF24]">24</span>,{'\n'}
        <span className="text-[#52525B]">10 </span>{'  '}
        <span className="text-[#C4B5FD]">&quot;page&quot;</span>: <span className="text-[#FBBF24]">1</span>{'\n'}
        <span className="text-[#52525B]">11 </span>{'}'}
      </pre>
    </div>
  );
}

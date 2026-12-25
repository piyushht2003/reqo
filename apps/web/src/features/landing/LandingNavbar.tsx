import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const isDocs = pathname === '/docs';
  const productHref = isDocs ? '/#how-it-works' : '#how-it-works';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      data-nav
      className="fixed inset-x-0 top-0 z-40 transition-colors duration-200"
      style={{
        backgroundColor: scrolled || isDocs ? 'rgba(8, 8, 8, 0.92)' : 'transparent',
        backdropFilter: scrolled || isDocs ? 'blur(12px)' : 'none',
        borderBottom: scrolled || isDocs ? '1px solid #262626' : '1px solid transparent',
      }}
    >
      <div className="mx-auto flex h-[72px] max-w-[1360px] items-center justify-between px-6 md:px-10">
        <Link
          to="/"
          className="landing-display select-none text-[20px] font-semibold tracking-[-0.03em] text-[#F2F1ED]"
        >
          reqo<span style={{ color: '#A78BFA' }}>.</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <a
            href={productHref}
            className="l-nav-link text-[14px] font-medium text-[#A1A1AA] hover:text-[#F2F1ED]"
          >
            Product
          </a>
          <Link
            to="/docs"
            className="l-nav-link text-[14px] font-medium transition-colors hover:text-[#F2F1ED]"
            style={{ color: isDocs ? '#F2F1ED' : '#A1A1AA' }}
          >
            Documentation
          </Link>
          <Link
            to="/workspace"
            className="l-btn inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-[#C4B5FD] px-4 text-[13px] font-semibold text-[#080808] hover:bg-[#D4C8FE]"
          >
            <span>Launch app</span>
            <ArrowUpRight className="l-arrow h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#262626] text-[#F2F1ED] md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#262626] bg-[#080808] px-6 py-5 md:hidden">
          <div className="flex flex-col gap-4 text-[15px] text-[#A1A1AA]">
            <a
              href={productHref}
              onClick={() => setMobileOpen(false)}
              className="hover:text-[#F2F1ED]"
            >
              Product
            </a>
            <Link
              to="/docs"
              onClick={() => setMobileOpen(false)}
              className="hover:text-[#F2F1ED]"
              style={{ color: isDocs ? '#F2F1ED' : undefined }}
            >
              Documentation
            </Link>
            <Link
              to="/workspace"
              onClick={() => setMobileOpen(false)}
              className="l-btn mt-1 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#C4B5FD] text-[14px] font-semibold text-[#080808]"
            >
              Launch app <ArrowUpRight className="l-arrow h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

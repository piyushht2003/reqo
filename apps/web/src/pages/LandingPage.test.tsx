import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LandingPage } from './LandingPage';

// Avoid running Lenis/ScrollTrigger RAF loops inside jsdom
vi.mock('lenis', () => ({
  default: class {
    on() {}
    raf() {}
    destroy() {}
  },
}));

describe('LandingPage', () => {
  it('renders full-screen editorial hero, live demo, FAQ, and working links', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Test your APIs/i)).toBeInTheDocument();
    expect(screen.getByText(/without the clutter\./i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /what apis can i test\?/i })).toBeInTheDocument();

    const openLinks = screen.getAllByRole('link', { name: /open reqo/i });
    expect(openLinks.length).toBeGreaterThanOrEqual(1);
    openLinks.forEach((link) => expect(link).toHaveAttribute('href', '/workspace'));

    const docLinks = screen.getAllByRole('link', { name: /docs|documentation/i });
    expect(docLinks.length).toBeGreaterThanOrEqual(1);
    docLinks.forEach((link) => expect(link).toHaveAttribute('href', '/docs'));
  });
});

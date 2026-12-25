import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { WorkspacePage } from './WorkspacePage';

// Mock Monaco Editor in jsdom tests
vi.mock('@monaco-editor/react', () => ({
  default: ({ value, onChange }: { value: string; onChange?: (v: string) => void }) => (
    <textarea
      data-testid="monaco-editor"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
    />
  ),
}));

describe('WorkspacePage (Phase 1)', () => {
  it('renders core workspace chrome and allows creating tabs', () => {
    render(<WorkspacePage />);

    expect(screen.getByText('reqo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Request URL')).toBeInTheDocument();

    const newTabButton = screen.getByRole('button', { name: /new request tab/i });
    fireEvent.click(newTabButton);

    expect(screen.getAllByRole('tab', { name: /untitled request/i }).length).toBeGreaterThanOrEqual(1);
  });

  it('toggles theme between dark and light', () => {
    render(<WorkspacePage />);

    const toggle = screen.getByRole('button', { name: /toggle theme/i });
    const wasDark = document.documentElement.classList.contains('dark');
    fireEvent.click(toggle);
    expect(document.documentElement.classList.contains('dark')).toBe(!wasDark);
  });

  it('opens and closes command palette with Ctrl+K and Escape', () => {
    render(<WorkspacePage />);

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.getByRole('dialog', { name: /command palette/i })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /command palette/i })).not.toBeInTheDocument();
  });
});

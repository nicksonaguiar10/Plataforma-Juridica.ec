import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { LawyerFoxChatbot } from '../components/ui/LawyerFoxChatbot';

describe('LawyerFoxChatbot (Lexi)', () => {
  it('abre el panel de Lexi, responde a /privacidad y rota sugerencias rápidas', () => {
    vi.useFakeTimers();
    render(
      <MemoryRouter>
        <LawyerFoxChatbot />
      </MemoryRouter>
    );

    const toggleBtn = screen.getByRole('button', { name: /Abrir guía de Lexi/i });
    fireEvent.click(toggleBtn);

    expect(screen.getByText(/Lexi · Zorra Abogada/i)).toBeInTheDocument();

    const privacyPrompt = screen.getByRole('button', { name: /¿Dónde reviso \/privacidad\?/i });
    fireEvent.click(privacyPrompt);

    act(() => {
      vi.advanceTimersByTime(450);
    });

    expect(screen.getByRole('button', { name: /Ir a \/privacidad/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ir a consultar mi caso/i })).toBeInTheDocument();
    vi.useRealTimers();
  });
});

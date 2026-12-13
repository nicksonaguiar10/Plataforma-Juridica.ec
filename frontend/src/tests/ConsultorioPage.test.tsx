import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ConsultorioPage } from '../features/consultations/ConsultorioPage';

describe('ConsultorioPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    }) as unknown as typeof fetch;
  });

  it('renderiza el formulario ciudadano y el aviso de transparencia', () => {
    render(
      <MemoryRouter>
        <ConsultorioPage />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/Describe tu duda jurídica en lenguaje cotidiano/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('note', { name: /Aviso de transparencia/i })).toBeInTheDocument();
  });

  it('valida longitud mínima de consulta antes de enviar', () => {
    render(
      <MemoryRouter>
        <ConsultorioPage />
      </MemoryRouter>
    );

    const submit = screen.getByRole('button', { name: /Consultar orientación jurídica/i });
    fireEvent.click(submit);

    expect(
      screen.getByText(/Describe tu consulta con al menos 8 caracteres/i)
    ).toBeInTheDocument();
  });
});

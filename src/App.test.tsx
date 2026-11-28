import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './test/renderApp';

// Saturday 28 Nov 2026, 15:30 in Berlin.
const NOW = new Date(Date.UTC(2026, 10, 28, 14, 30));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  window.history.replaceState(null, '', '/?demo');
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Stromzeit dashboard (demo data)', () => {
  it('shows the current price and a recommendation in German', async () => {
    renderApp();
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(/Waschmaschine\?/);
    expect(screen.getByText('Strompreis jetzt · 15:00')).toBeInTheDocument();
    expect(screen.getByTestId('current-price')).toHaveTextContent(/\d+/);
    expect(screen.getByText('Demo-Modus mit Beispieldaten.')).toBeInTheDocument();
  });

  it('switches the whole page to English', async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByRole('heading', { level: 1 });
    await user.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Washing machine\?/);
    expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.lang).toBe('en');
  });

  it('re-plans when another appliance is picked', async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByRole('heading', { level: 1 });
    const car = screen.getByRole('button', { name: /E-Auto/ });
    await user.click(car);
    expect(car).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('4 Std. · 20,0 kWh')).toBeInTheDocument();
    expect(screen.getByTestId('best-start')).toHaveTextContent(/^\d\d:00$/);
    expect(screen.getByTestId('best-window')).toBeInTheDocument();
  });

  it('lets keyboard users step through the hours', async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByRole('heading', { level: 1 });
    await user.click(screen.getByRole('button', { name: 'Heute' }));
    const chart = screen.getByRole('group', { name: 'Preis pro Stunde' });
    const current = within(chart).getByRole('button', { pressed: true });
    expect(current).toHaveAccessibleName(/^15:00/);
    current.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('chart-readout')).toHaveTextContent(/^16:00/);
    expect(within(chart).getByRole('button', { pressed: true })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByTestId('chart-readout')).toHaveTextContent(/^00:00/);
  });

  it('updates the solar estimate from the slider', async () => {
    renderApp();
    await screen.findByRole('heading', { level: 1 });
    const before = screen.getByTestId('solar-yield').textContent;
    fireEvent.change(screen.getByLabelText(/Modulleistung/), { target: { value: '400' } });
    expect(screen.getByTestId('solar-yield').textContent).not.toBe(before);
    expect(screen.getByTestId('solar-yield')).toHaveTextContent('340 kWh');
  });
});

describe('when SMARD is unreachable', () => {
  it('falls back to sample data and says so', async () => {
    window.history.replaceState(null, '', '/');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    renderApp();
    await waitFor(() =>
      expect(screen.getByText(/SMARD ist gerade nicht erreichbar/)).toBeInTheDocument(),
    );
    expect(screen.getByText('Beispieldaten', { selector: '.live-badge' })).toBeInTheDocument();
  });
});

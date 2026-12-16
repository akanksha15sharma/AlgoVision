import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import App from './App';
import { preloadPages } from './routes';
import { deferredPage } from './deferredPage';
import { Suspense } from 'react';
import { PageBoundary, PageLoading } from './PageBoundary';
import { useAppearance } from '../lib/appearance';
beforeAll(async () => { await preloadPages(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
it.each([
    ['/', 'A new dimension'], ['/visualizer', ''], ['/structures', 'Data Structures Lab'], ['/networks', 'Trees & Graphs Lab'], ['/recursion', 'Recursion & DP Lab'], ['/compare', 'Algorithm Comparison Studio'], ['/practice', 'Make understanding stick.'], ['/dashboard', 'Your learning dashboard'], ['/roadmap', 'Your DSA learning roadmap'], ['/library', 'A little exploration.'], ['/guide', ''], ['/missing', 'Let’s get you back'],
])('opens %s with a main landmark and meaningful title', async (path, heading) => {
    render(<MemoryRouter initialEntries={[path]}>
    <App />
    </MemoryRouter>);
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    const h1 = screen.getByRole('heading', { level: 1 });
    if (heading)
        expect(h1).toHaveTextContent(heading);
    expect(document.title).not.toBe('');
    if (path === '/structures')
        expect(document.title).toBe('Data Structures Lab — AlgoVision');
    expect(document.querySelectorAll('h1')).toHaveLength(1);
});
it('closes navigation with Escape and restores focus to the toggle', () => {
    render(<MemoryRouter>
    <App />
    </MemoryRouter>);
    const menu = screen.getByLabelText('Open navigation');
    fireEvent.click(menu);
    expect(screen.getByLabelText('Close navigation')).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByLabelText('Open navigation')).toHaveFocus();
});
it('closes navigation on an existing route and moves focus on a new page', () => {
    render(<MemoryRouter initialEntries={['/library']}>
    <App />
    </MemoryRouter>);
    fireEvent.click(screen.getByLabelText('Open navigation'));
    fireEvent.click(screen.getByRole('link', { name: 'Library' }));
    expect(screen.getByLabelText('Open navigation')).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(screen.getByRole('link', { name: 'Progress' }));
    expect(screen.getByRole('main')).toHaveFocus();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your learning dashboard');
});
it('shows a loading state and uses a single cached route request', async () => {
    let finish!: (value: {
        default: () => React.JSX.Element;
    }) => void;
    const loader = vi.fn(() => new Promise<{
        default: () => React.JSX.Element;
    }>(resolve => { finish = resolve; })), page = deferredPage(loader);
    render(<Suspense fallback={<PageLoading />}>
    <page.Page />
    </Suspense>);
    expect(screen.getByRole('status')).toHaveTextContent('Opening your studio');
    await act(async () => { await Promise.resolve(); finish({ default: () => <h1>Loaded studio</h1> }); await page.preload(); });
    expect(screen.getByRole('heading', { name: 'Loaded studio' })).toBeInTheDocument();
    await page.preload();
    expect(loader).toHaveBeenCalledTimes(1);
});
it('catches failed page imports and keeps a recovery link available', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { });
    const page = deferredPage(() => Promise.reject(Error('chunk missing')));
    await page.preload().catch(() => { });
    render(<MemoryRouter>
    <PageBoundary>
    <page.Page />
    </PageBoundary>
    </MemoryRouter>);
    expect(screen.getByRole('alert')).toHaveTextContent('This page couldn’t open');
    expect(screen.getByRole('link', { name: 'Return to overview' })).toHaveAttribute('href', '/');
});
it('keeps all routes usable in dark and reduced-motion preferences', () => {
    useAppearance.setState({ theme: 'dark', effects: false });
    render(<MemoryRouter initialEntries={['/dashboard']}>
    <App />
    </MemoryRouter>);
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(document.documentElement).toHaveAttribute('data-motion', 'reduced');
    fireEvent.click(screen.getByLabelText('Switch to light theme'));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    useAppearance.setState({ theme: 'system', effects: true });
});

import { Component, type ReactNode } from 'react';
import { Link } from 'react-router';
export function PageLoading() {
    return <section className="page-loading" role="status" aria-live="polite">
    <span className="eyebrow">ALGOVISION</span>
    <h1>Opening your studio…</h1>
    <p>The next idea is loading.</p>
    <div className="loading-placeholder" aria-hidden="true"/>
    </section>;
}
export class PageBoundary extends Component<{
    children: ReactNode;
}, {
    failed: boolean;
}> {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    render() {
        return this.state.failed ? <section className="page-error" role="alert">
        <h1>This page couldn’t open.</h1>
        <p>Reload to retry loading it. Your saved progress stays on this device.</p>
        <div className="practice-actions">
        <button className="button primary" onClick={() => window.location.reload()}>Reload page</button>
        <Link className="button outline" to="/">Return to overview</Link>
        </div>
        </section> : this.props.children;
    }
}

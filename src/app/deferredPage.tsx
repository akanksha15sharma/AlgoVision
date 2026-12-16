import { createElement, type ComponentType } from 'react';
/** A cached Suspense resource. Preloading warms the same module used by navigation. */
export function deferredPage(load: () => Promise<{
    default: ComponentType;
}>) {
    let Page: ComponentType | undefined, pending: Promise<void> | undefined, failure: unknown, failed = false;
    const preload = () => pending ??= (Promise.resolve().then(load).then(module => { Page = module.default; }, error => { failed = true; failure = error instanceof Error ? error : new Error("Page loading failed"); throw failure; }));
    function DeferredPage() { if (failed)
        throw failure; if (!Page)
        throw preload(); return createElement(Page); }
    return { Page: DeferredPage, preload };
}

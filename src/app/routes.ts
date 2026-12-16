import { deferredPage } from './deferredPage';
export const pages = {
    Home: deferredPage(() => import('../features/home/Home')),
    Workspace: deferredPage(() => import('../features/algorithms/Workspace')),
    Practice: deferredPage(() => import('../features/practice/Practice')),
    Dashboard: deferredPage(() => import('../features/practice/Dashboard')),
    Roadmap: deferredPage(() => import('../features/practice/Dashboard').then(m => ({ default: m.LearningRoadmap }))),
    Comparison: deferredPage(() => import('../features/comparison/Studio')),
    Recursion: deferredPage(() => import('../features/recursion/Lab')),
    Networks: deferredPage(() => import('../features/networks/Lab')),
    Structures: deferredPage(() => import('../features/structures/Lab')),
    Library: deferredPage(() => import('./pages').then(m => ({ default: m.Library }))),
    Guide: deferredPage(() => import('./pages').then(m => ({ default: m.Guide }))),
};
export const preloadPages = () => Promise.all(Object.values(pages).map(page => page.preload()));

import type { CocpitTracker } from '../tracker';

/** Track pageviews on load and on history API navigation (SPA-friendly). */
export function trackPageviews(tracker: CocpitTracker): () => void {
  const send = () => {
    tracker.enqueue({
      type: 'pageview',
      data: { title: document.title, path: location.pathname },
    });
  };

  send();

  const origPush = history.pushState;
  const origReplace = history.replaceState;
  const onNav = () => send();

  history.pushState = function (...args) {
    origPush.apply(this, args as Parameters<typeof origPush>);
    onNav();
  };
  history.replaceState = function (...args) {
    origReplace.apply(this, args as Parameters<typeof origReplace>);
    onNav();
  };
  window.addEventListener('popstate', onNav);

  return () => {
    history.pushState = origPush;
    history.replaceState = origReplace;
    window.removeEventListener('popstate', onNav);
  };
}

/** Default export matching tracker.enqueue API for single pageview. */
export function trackPageview(tracker: CocpitTracker): () => void {
  return trackPageviews(tracker);
}

import { useLayoutEffect, useState } from 'react';
import { UNSAFE_RouteContext, RouteMatch } from 'react-router';

type RouteContextValue = { matches: RouteMatch[] };

type ReactContextInternals = {
  _currentValue?: RouteContextValue;
  // React <=18 keeps a back-reference to the real context on the Provider; React >=19
  // makes the context its own Provider, so this is absent.
  Provider?: { _context?: { _currentValue?: RouteContextValue } };
};

type Observer = {
  /** The deepest match chain pushed to the context since the decorator first rendered. */
  deepest: RouteMatch[];
  /** Set only while the decorator is mounted, so a render that React discards never gets one. */
  onDeeper?: (matches: RouteMatch[]) => void;
};

/**
 * Every decorator observes every value pushed to the context. The references are weak because
 * the observer of a render that React discards (a story that throws, Strict Mode's extra
 * render) is never unmounted, so nothing would ever remove it.
 */
const observers = new Set<WeakRef<Observer>>();
let interceptorInstalled = false;

function notifyObservers(value: RouteContextValue | undefined) {
  if (value === undefined) {
    return;
  }

  observers.forEach((observerRef) => {
    const observer = observerRef.deref();
    if (observer === undefined) {
      observers.delete(observerRef);
      return;
    }

    if (value.matches.length > observer.deepest.length) {
      observer.deepest = value.matches;
      observer.onDeeper?.(value.matches);
    }
  });
}

/**
 * React writes a context's value to its internal `_currentValue`, but the way to reach
 * that field differs by major version, so we intercept both:
 * - React <=18: the live value lands on `Provider._context._currentValue`: wrap that
 *   object in a Proxy.
 * - React >=19: the context is its own Provider and the value lands on the context's
 *   own `_currentValue`: replace that field with a getter/setter.
 *
 * Installed once: every decorator subscribes to this single interceptor.
 */
function installInterceptor() {
  if (interceptorInstalled) {
    return;
  }
  interceptorInstalled = true;

  const RouteContext = UNSAFE_RouteContext as unknown as ReactContextInternals;

  if (RouteContext.Provider?._context !== undefined) {
    RouteContext.Provider._context = new Proxy(RouteContext.Provider._context, {
      set(target, p: string | symbol, v) {
        if (p === '_currentValue') {
          notifyObservers(v as RouteContextValue | undefined);
        }
        return Reflect.set(target, p, v);
      },
    });
  } else {
    const descriptor = Object.getOwnPropertyDescriptor(RouteContext, '_currentValue');
    const previousSet = descriptor?.set;
    let backingValue = descriptor?.get
      ? (descriptor.get.call(RouteContext) as RouteContextValue | undefined)
      : RouteContext._currentValue;

    Object.defineProperty(RouteContext, '_currentValue', {
      configurable: true,
      get() {
        return backingValue;
      },
      set(value: RouteContextValue | undefined) {
        backingValue = value;
        // Another copy of this module may have installed its own accessor first: defining
        // the property replaces it, so forward to it to keep its observers alive.
        previousSet?.call(RouteContext, value);
        notifyObservers(value);
      },
    });
  }
}

function createObserver() {
  const observer: Observer = { deepest: [] };
  const observerRef = new WeakRef(observer);
  observers.add(observerRef);
  return { observer, observerRef };
}

/**
 * Observes every value pushed to react-router's `RouteContext` (including the deeper
 * contexts created by descendant `<Routes>`, which no public API exposes) and keeps
 * the deepest match chain seen.
 *
 * Only a mounted decorator updates its state. A render that React discards may still be
 * attached to its root: an update scheduled from it would re-render that root, possibly
 * after Storybook unmounted it, and the re-render would empty the element that the next
 * story is rendered into.
 */
export function useRouteContextMatches(): RouteMatch[] {
  installInterceptor();

  // The observer starts recording right away, during this render: the routes below render
  // next and push their matches before any effect runs.
  const [{ observer, observerRef }] = useState(createObserver);
  const [deepRouteMatches, setDeepRouteMatches] = useState(observer.deepest);

  useLayoutEffect(() => {
    // Strict Mode unmounts and mounts again: the cleanup below has removed the observer.
    observers.add(observerRef);
    observer.onDeeper = setDeepRouteMatches;
    // Catch up with the matches that the first render pushed before this effect ran.
    setDeepRouteMatches(observer.deepest);

    return () => {
      observer.onDeeper = undefined;
      observers.delete(observerRef);
    };
  }, [observer, observerRef]);

  return deepRouteMatches;
}

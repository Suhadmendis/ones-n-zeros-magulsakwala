import { lazy } from 'react'

/**
 * React.lazy() with a .preload() hook.
 *
 * Once the chunk has loaded (via preload() or a normal lazy render), the real
 * component is rendered directly — no Suspense fallback. main.jsx preloads the
 * current route's page before the first render, so the page never flashes the
 * loading spinner and the footer doesn't jump (that jump was the homepage's
 * layout shift / CLS problem).
 */
export function lazyWithPreload(factory) {
  let Loaded = null
  let promise = null
  const load = () => {
    promise ??= factory().then((mod) => {
      Loaded = mod.default
      return mod
    })
    return promise
  }
  const Lazy = lazy(load)

  function PreloadableComponent(props) {
    return Loaded ? <Loaded {...props} /> : <Lazy {...props} />
  }
  PreloadableComponent.preload = load
  return PreloadableComponent
}

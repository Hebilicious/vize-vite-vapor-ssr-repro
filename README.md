# vize Vite plugin: a Vapor server build is not Vapor

`@vizejs/vite-plugin` with `vapor: true` compiles the client build as Vapor,
but compiles the server build with the virtual-DOM SSR compiler.

A component with two root nodes then renders this server HTML:

```html
<!--[--><span>first</span><button>0</button><!--]-->
```

Vue 3.6.0-rc.17's Vapor runtime (`createVaporSSRApp`) expects one Vapor
range, `<!--[$-->` … `<!--]-->`. It does not hydrate the HTML above:

```
[Vue warn]: Hydration node mismatch:
Hydration completed but contains mismatches.
```

## Reproduce

```sh
pnpm install
pnpm repro
```

`repro.mjs` builds `MultiRoot.vue` for the server and for the client with
`vize({ vapor: true })`. It renders the server build with
`vue/server-renderer`, then hydrates the HTML with `createVaporSSRApp` in
happy-dom. It exits with code 1 on a hydration mismatch.

## Versions

- `@vizejs/vite-plugin` 0.831.0 (also 0.830.0)
- `vue` 3.6.0-rc.17
- `vite` 8.4.1

## Cause

`npm/builder/vite/src/plugin/state.ts` sets
`vapor: !ssr && (mergedOptions?.vapor ?? false)`. The `!ssr` term was added
when the SSR compiler had no Vapor mode. The SSR compiler has a Vapor mode
now, and `vize build --ssr --vapor` uses it.

With `vapor: mergedOptions?.vapor ?? false`, the server HTML starts with
`<!--[$-->` and hydration completes without a mismatch.

## Links

- Fix: https://github.com/Hebilicious/vize/pull/22 (issue: https://github.com/Hebilicious/vize/issues/21)

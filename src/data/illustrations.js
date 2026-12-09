// Eagerly import every PNG in /src/assets/illustrations/.
// Vite replaces this at build time with a static map of
// { "./path/to/file.png": { default: "<resolved-url>" } }
const modules = import.meta.glob('../assets/illustrations/*.png', { eager: true })

// Re-key by bare filename so callers can do:
//   illustrationMap["001-dress-red-floral-midi.png"]
export const illustrationMap = Object.fromEntries(
  Object.entries(modules).map(([path, mod]) => {
    const filename = path.split('/').at(-1)
    return [filename, mod.default]
  })
)

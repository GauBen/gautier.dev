export const handle = ({ event, resolve }) =>
  resolve(event, {
    // Preloads bypass `unicode-range`, only preload the latin subset of Plex
    preload: ({ type, path }) =>
      type !== "font" ||
      !path.includes("/ibm-plex-sans-") ||
      path.includes("/ibm-plex-sans-latin-wght-"),
  });

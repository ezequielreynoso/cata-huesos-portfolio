const defaultEndpoint = 'https://formspree.io/f/xwlbebkz';
const configuredEndpoint = (import.meta.env.PUBLIC_FORMSPREE_ENDPOINT ?? defaultEndpoint).trim();

export const formEndpoint = /^https:\/\/formspree\.io\/f\/[a-z0-9]+\/?$/i.test(configuredEndpoint)
  ? configuredEndpoint
  : undefined;

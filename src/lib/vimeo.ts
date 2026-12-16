export function getVimeoVideo(value: string | null) {
  if (!value || !/^https:\/\/[^/\s\\][^\s\\]*$/i.test(value) || !URL.canParse(value)) return null;

  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;

  const match = url.hostname === 'player.vimeo.com'
    ? url.pathname.match(/^\/video\/(\d+)\/?$/)
    : ['vimeo.com', 'www.vimeo.com'].includes(url.hostname)
      ? url.pathname.match(/^\/(\d+)(?:\/([a-z0-9]+))?\/?$/i)
      : null;
  if (!match) return null;

  const [, id, pathHash] = match;
  const hash = pathHash ?? url.searchParams.get('h');
  if (hash && !/^[a-z0-9]+$/i.test(hash)) return null;

  const player = new URL(`https://player.vimeo.com/video/${id}`);
  player.searchParams.set('autoplay', '0');
  player.searchParams.set('loop', '0');
  player.searchParams.set('controls', '1');
  if (hash) player.searchParams.set('h', hash);

  return {
    player: player.href,
    watch: `https://vimeo.com/${id}${hash ? `/${hash}` : ''}`,
  };
}

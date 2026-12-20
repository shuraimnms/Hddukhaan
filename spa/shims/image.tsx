type P = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src: string; fill?: boolean; priority?: boolean; sizes?: string; unoptimized?: boolean; quality?: number };
export default function Image({ src, fill, priority, sizes: _s, unoptimized: _u, quality: _q, style, ...rest }: P) {
  let s = src.startsWith('/img/') ? '.' + src : src;
  let tf: React.CSSProperties | undefined;
  const m = s.match(/^(\.\/img\/p\/.+)-([23])\.webp$/);
  if (m) { s = `${m[1]}-1.webp`; tf = m[2] === '2' ? { transform: 'scaleX(-1) rotate(-12deg) scale(0.86)' } : { transform: 'scale(1.38)' }; }
  return <img src={s} loading={priority ? 'eager' : 'lazy'} decoding="async" style={fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%', ...tf, ...style } : { ...tf, ...style }} {...rest} />;
}

import { forwardRef } from 'react';
import { go } from './router';
type P = React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean; replace?: boolean; scroll?: boolean };
const Link = forwardRef<HTMLAnchorElement, P>(function Link({ href, prefetch: _p, replace, scroll: _s, onClick, target, ...rest }, ref) {
  const ext = /^https?:|^mailto:|^tel:/.test(href);
  return <a ref={ref} href={ext ? href : '#' + href} target={ext ? '_blank' : undefined} rel={ext ? 'noreferrer' : undefined} {...rest}
    onClick={(e) => { onClick?.(e); if (e.defaultPrevented || ext || e.metaKey || e.ctrlKey) return; e.preventDefault(); go(href, replace); void target; }} />;
});
export default Link;

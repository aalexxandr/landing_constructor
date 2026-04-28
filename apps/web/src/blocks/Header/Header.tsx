import type { HeaderBlock } from '@workspace/shared';
import styles from './Header.module.css';

interface Props {
  props: HeaderBlock['props'];
}

export function Header({ props }: Props) {
  return (
    <header className={styles.header}>
      <a href="#" className={styles.logo}>
        {props.logoText}
      </a>
      {props.navItems.length > 0 && (
        <ul className={styles.nav}>
          {props.navItems.map((item, i) => (
            <li key={i}>
              <a href={item.href} className={styles.navLink}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      )}
      {props.ctaLabel && props.ctaHref && (
        <a href={props.ctaHref} className={styles.cta}>
          {props.ctaLabel}
        </a>
      )}
    </header>
  );
}

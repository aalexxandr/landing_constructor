import type { FooterBlock } from '@workspace/shared';
import styles from './Footer.module.css';

interface Props {
  props: FooterBlock['props'];
}

export function Footer({ props }: Props) {
  return (
    <footer className={styles.footer}>
      <p className={styles.copyright}>{props.copyright}</p>
      {props.links.length > 0 && (
        <ul className={styles.links}>
          {props.links.map((link, i) => (
            <li key={i}>
              <a href={link.href} className={styles.link}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </footer>
  );
}

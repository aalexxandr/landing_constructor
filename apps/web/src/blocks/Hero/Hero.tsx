import type { HeroBlock } from '@workspace/shared';
import styles from './Hero.module.css';

interface Props {
  props: HeroBlock['props'];
}

export function Hero({ props }: Props) {
  const hasImage = !!props.imageUrl;
  const className = [styles.hero, !hasImage ? styles['hero--noImage'] : '']
    .filter(Boolean)
    .join(' ');

  return (
    <section className={className}>
      <div className={styles.content}>
        <h1 className={styles.title}>{props.title}</h1>
        {props.subtitle && <p className={styles.subtitle}>{props.subtitle}</p>}
        {props.ctaLabel && props.ctaHref && (
          <a href={props.ctaHref} className={styles.cta}>
            {props.ctaLabel}
          </a>
        )}
      </div>
      {hasImage && <img src={props.imageUrl} alt="Hero" className={styles.image} />}
    </section>
  );
}

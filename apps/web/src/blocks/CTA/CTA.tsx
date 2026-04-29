import type { CtaBlock } from '@workspace/shared';
import styles from './CTA.module.css';

interface Props {
  props: CtaBlock['props'];
}

export function CTA({ props }: Props) {
  return (
    <section className={styles.cta}>
      <h2 className={styles.title}>{props.title}</h2>
      {props.description && <p className={styles.description}>{props.description}</p>}
      <a href={props.buttonHref} className={styles.button}>
        {props.buttonLabel}
      </a>
    </section>
  );
}

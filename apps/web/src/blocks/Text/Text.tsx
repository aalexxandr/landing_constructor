import type { TextBlock } from '@workspace/shared';
import styles from './Text.module.css';

interface Props {
  props: TextBlock['props'];
}

export function Text({ props }: Props) {
  return (
    <section className={styles.text}>
      <p className={styles.content}>{props.content}</p>
    </section>
  );
}

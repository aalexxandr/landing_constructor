import type { FeaturesBlock } from '@workspace/shared';
import styles from './Features.module.css';

interface Props {
  props: FeaturesBlock['props'];
}

export function Features({ props }: Props) {
  return (
    <section className={styles.features}>
      <div className={styles.inner}>
        {props.title && <h2 className={styles.heading}>{props.title}</h2>}
        <ul className={styles.grid}>
          {props.items.map((item, i) => (
            <li key={i} className={styles.item}>
              <h3 className={styles.itemTitle}>{item.title}</h3>
              <p className={styles.itemDesc}>{item.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

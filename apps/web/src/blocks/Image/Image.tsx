import type { ImageBlock } from '@workspace/shared';
import styles from './Image.module.css';

interface Props {
  props: ImageBlock['props'];
}

export function Image({ props }: Props) {
  return (
    <figure className={styles.figure}>
      <img src={props.src} alt={props.alt} className={styles.image} />
      {props.caption && <figcaption className={styles.caption}>{props.caption}</figcaption>}
    </figure>
  );
}

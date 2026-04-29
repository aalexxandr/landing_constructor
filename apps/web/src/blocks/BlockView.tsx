import type { Block } from '@workspace/shared';
import { blockUiRegistry } from './registry';

/** Renders one block with props narrowed by discriminant `type` (no `any`). */
export function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'header': {
      const C = blockUiRegistry.header.Component;
      return <C props={block.props} />;
    }
    case 'hero': {
      const C = blockUiRegistry.hero.Component;
      return <C props={block.props} />;
    }
    case 'text': {
      const C = blockUiRegistry.text.Component;
      return <C props={block.props} />;
    }
    case 'image': {
      const C = blockUiRegistry.image.Component;
      return <C props={block.props} />;
    }
    case 'features': {
      const C = blockUiRegistry.features.Component;
      return <C props={block.props} />;
    }
    case 'cta': {
      const C = blockUiRegistry.cta.Component;
      return <C props={block.props} />;
    }
    case 'footer': {
      const C = blockUiRegistry.footer.Component;
      return <C props={block.props} />;
    }
    default: {
      const _exhaustive: never = block;
      return _exhaustive;
    }
  }
}

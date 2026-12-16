import '../public/tokens.css';
import '../public/styles.css';

export default {
  parameters: {
    layout: 'padded',
    a11y: {
      test: 'error',
      options: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } },
    },
  },
};

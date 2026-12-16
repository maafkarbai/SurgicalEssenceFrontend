// Mirrors the production .button CSS contract; EJS routes remain authoritative.
export default {
  title: 'Components/Button',
  args: { label: 'Request a quotation', variant: 'primary', disabled: false },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'outline', 'small'] },
  },
  render: ({ label, variant, disabled }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = variant === 'primary' ? 'button' : `button ${variant}`;
    button.textContent = label;
    button.disabled = disabled;
    return button;
  },
};

export const Primary = {};
export const Outline = { args: { label: 'View instruments', variant: 'outline' } };
export const Small = { args: { label: 'Add to quote list', variant: 'small' } };
export const Disabled = { args: { disabled: true } };

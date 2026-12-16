export default { title: 'Foundations/Tailwind layout' };

export const ExistingActions = {
  render: () => {
    const group = document.createElement('div');
    group.className = 'tw:flex tw:flex-wrap tw:items-center tw:gap-3';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Catalogue actions');
    group.innerHTML = '<button type="button" class="button">Request a quotation</button><button type="button" class="button outline">View instruments</button>';
    return group;
  },
};

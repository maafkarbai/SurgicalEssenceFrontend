export default { title: 'Foundations/Typography' };

export const CatalogueHierarchy = {
  render: () => {
    const main = document.createElement('main');
    main.style.maxWidth = 'var(--measure)';
    main.innerHTML = `
      <h1>Surgical instruments</h1>
      <p class="lead">Find instruments by category or product reference, then add the items you need to your quotation request.</p>
      <h2>Instrument details</h2>
      <h3>Scalpel handle No. 4</h3>
      <p>Reference <code>003-004-00</code></p>
      <p class="muted">Confirm the required quantity and any marking or packaging needs in your enquiry.</p>`;
    return main;
  },
};

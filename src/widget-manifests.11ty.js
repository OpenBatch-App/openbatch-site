/* One manifest for each widget in src/_data/widgets.json. It lets a phone put the widget on its home screen with its own name and icon. */
module.exports = class {
  data() {
    return { pagination: { data: 'widgets', size: 1, alias: 'widget' }, eleventyExcludeFromCollections: true, permalink: d => `/${d.widget.id}/widget.webmanifest` };
  }
  render({ widget: w }) {
    const home = `/${w.id}/`, icon = (file, size, purpose) => ({ src: `${home}${file}.png`, sizes: `${size}x${size}`, type: 'image/png', ...(purpose && { purpose }) });
    return JSON.stringify({ name: w.name, short_name: w.short, description: w.description, id: home, start_url: home, scope: home, display: 'standalone', background_color: '#123B32', theme_color: '#123B32',
      icons: [icon('icon-192', 192), icon('icon-512', 512), icon('icon-maskable', 512, 'maskable')] }, null, 1);
  }
};

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: "https://martpos.app",
  i18n: {
    locales: ["en", "es", "es-CO"],
    defaultLocale: "en",
  },
  transform: async (config, path) => {
    return {
      loc: `${config.siteUrl}${path}`,
      lastmod: new Date().toISOString(),
      alternateRefs: [
        {
          href: `${config.siteUrl}/en${path}`,
          hreflang: "en",
        },
        {
          href: `${config.siteUrl}/es${path}`,
          hreflang: "es",
        },
        {
          href: `${config.siteUrl}/es-CO${path}`,
          hreflang: "es-CO",
        },
      ],
    };
  },
};

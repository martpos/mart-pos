/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: "https://martpos.app",
  generateRobotsTxt: true,
  i18n: {
    locales: ["en", "es"],
    defaultLocale: "en",
  },
  transform: async (config, path) => {
    return {
      loc: `${config.siteUrl}${path}`,
      lastmod: new Date().toISOString(),
      alternateRefs: [
        {
          href: `${config.siteUrl}${path}`,
          hreflang: "en",
        },
        {
          href: `${config.siteUrl}/es${path}`,
          hreflang: "es",
        },
      ],
    };
  },
};

import { useEffect } from 'react';

const HOME_URL = 'https://adventurerecords.web.app/';
const SITE_NAME = 'Adventure Records';

const WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  alternateName: ['Adventure Records Music Distribution', 'AdventureRecords'],
  url: HOME_URL
};

const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: HOME_URL,
  logo: 'https://adventurerecords.web.app/logo.png'
};

/**
 * Adventure Records — Dynamic SEO & Structured Data Head Manager
 * Keeps static WebSite and Organization JSON-LD intact exclusively on the homepage.
 */
const SeoHead = ({
  title = 'Adventure Records | Music Distribution for Independent Artists',
  description = 'Music distribution and release management for independent artists. Release singles, EPs, and albums with transparent pricing and 0% royalty commission.',
  canonicalUrl = HOME_URL,
  ogType = 'website',
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  ogImage = 'https://adventurerecords.web.app/og-image.png',
  ogImageAlt = 'Adventure Records — Music distribution for independent artists',
  structuredData = null,
  breadcrumbs = []
}) => {
  useEffect(() => {
    const isHomepage = canonicalUrl === HOME_URL;

    // 1. Title
    document.title = title;

    // Helper to set meta tag
    const setMeta = (name, content, attr = 'name') => {
      let element = document.querySelector(`meta[${attr}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // 2. Standard Meta & Site Name Tags
    setMeta('description', description);
    setMeta('robots', robots);
    setMeta('site_name', SITE_NAME);
    setMeta('application-name', SITE_NAME);
    setMeta('apple-mobile-web-app-title', SITE_NAME);

    // 3. Open Graph
    setMeta('og:title', title, 'property');
    setMeta('og:description', description, 'property');
    setMeta('og:url', canonicalUrl, 'property');
    setMeta('og:type', ogType, 'property');
    setMeta('og:site_name', SITE_NAME, 'property');
    setMeta('og:image', ogImage, 'property');
    setMeta('og:image:width', '1200', 'property');
    setMeta('og:image:height', '630', 'property');
    setMeta('og:image:alt', ogImageAlt, 'property');

    // 4. Twitter Card
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);
    setMeta('twitter:image', ogImage);

    // 5. Canonical Link Tag
    let canonicalElement = document.querySelector('link[rel="canonical"]');
    if (!canonicalElement) {
      canonicalElement = document.createElement('link');
      canonicalElement.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalElement);
    }
    canonicalElement.setAttribute('href', canonicalUrl);

    // 6. Keep standalone static WebSite & Organization blocks strictly on the homepage.
    // On initial homepage load they stay untouched from static index.html.
    const existingWebsiteLd = document.getElementById('website-json-ld');
    const existingOrgLd = document.getElementById('organization-json-ld');

    if (isHomepage) {
      if (!existingWebsiteLd) {
        const wsScript = document.createElement('script');
        wsScript.id = 'website-json-ld';
        wsScript.type = 'application/ld+json';
        wsScript.text = JSON.stringify(WEBSITE_SCHEMA);
        document.head.appendChild(wsScript);
      }
      if (!existingOrgLd) {
        const orgScript = document.createElement('script');
        orgScript.id = 'organization-json-ld';
        orgScript.type = 'application/ld+json';
        orgScript.text = JSON.stringify(ORGANIZATION_SCHEMA);
        document.head.appendChild(orgScript);
      }
    } else {
      if (existingWebsiteLd) existingWebsiteLd.remove();
      if (existingOrgLd) existingOrgLd.remove();
    }

    // 7. Page-specific schemas (Breadcrumbs / FAQPage) — separate from static WebSite/Org blocks
    let breadcrumbSchema = null;
    if (Array.isArray(breadcrumbs) && breadcrumbs.length > 0) {
      breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          item: item.url
        }))
      };
    }

    const extraSchemas = structuredData
      ? (Array.isArray(structuredData) ? structuredData : [structuredData])
      : [];

    const schemasToInject = [
      ...(breadcrumbSchema ? [breadcrumbSchema] : []),
      ...extraSchemas
    ];

    const existingPageScript = document.getElementById('seo-json-ld');
    if (existingPageScript) existingPageScript.remove();

    if (schemasToInject.length > 0) {
      const script = document.createElement('script');
      script.id = 'seo-json-ld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schemasToInject.length === 1 ? schemasToInject[0] : schemasToInject);
      document.head.appendChild(script);
    }

    return () => {
      const scriptToRemove = document.getElementById('seo-json-ld');
      if (scriptToRemove) scriptToRemove.remove();
    };
  }, [title, description, canonicalUrl, ogType, robots, ogImage, ogImageAlt, structuredData, breadcrumbs]);

  return null;
};

export default SeoHead;

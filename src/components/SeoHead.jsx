import { useEffect } from 'react';

/**
 * Adventure Records — Dynamic SEO & Structured Data Head Manager
 */
const SeoHead = ({ 
  title = 'Adventure Records | Music Distribution for Independent Artists',
  description = 'Music distribution and release management for independent artists. Release singles, EPs, and albums with transparent pricing and 0% royalty commission.',
  canonicalUrl = 'https://adventurerecords.web.app/',
  ogType = 'website',
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  ogImage = 'https://adventurerecords.web.app/og-image.png',
  ogImageAlt = 'Adventure Records — Music distribution for independent artists',
  structuredData = null,
  breadcrumbs = []
}) => {
  useEffect(() => {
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

    // 2. Standard Meta Tags
    setMeta('description', description);
    setMeta('robots', robots);

    // 3. Open Graph
    setMeta('og:title', title, 'property');
    setMeta('og:description', description, 'property');
    setMeta('og:url', canonicalUrl, 'property');
    setMeta('og:type', ogType, 'property');
    setMeta('og:site_name', 'Adventure Records', 'property');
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

    // 6. Breadcrumbs Schema
    let breadcrumbSchema = null;
    if (Array.isArray(breadcrumbs) && breadcrumbs.length > 0) {
      breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': breadcrumbs.map((item, idx) => ({
          '@type': 'ListItem',
          'position': idx + 1,
          'name': item.name,
          'item': item.url
        }))
      };
    }

    // Combine explicit page schemas and breadcrumbs
    const extraSchemas = structuredData 
      ? (Array.isArray(structuredData) ? structuredData : [structuredData]) 
      : [];

    const schemasToInject = [
      ...(breadcrumbSchema ? [breadcrumbSchema] : []),
      ...extraSchemas
    ];

    // Replace or remove JSON-LD script cleanly (prevents duplicate schemas)
    const existingScript = document.getElementById('seo-json-ld');
    if (existingScript) existingScript.remove();

    if (schemasToInject.length > 0) {
      const script = document.createElement('script');
      script.id = 'seo-json-ld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schemasToInject);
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

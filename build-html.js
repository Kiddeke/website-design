const fs = require('fs');
const path = require('path');

const PAGES_DIR = path.join(__dirname, 'src', 'pages');
const PARTIALS_DIR = path.join(__dirname, 'src', 'partials');
const OUTPUT_DIR = path.join(__dirname, 'public');

const partialCache = {};

function getPartial(name) {
  if (!partialCache[name]) {
    const filePath = path.join(PARTIALS_DIR, name);
    // Partials can include other partials.
    partialCache[name] = fs.readFileSync(filePath, 'utf8')
      .replace(/<!-- include:(\S+) -->/g, (_, nested) => getPartial(nested).trim());
  }
  return partialCache[name];
}

function getNavTarget(fileName) {
  if (fileName === 'blog.html') return { href: '/blog', exact: true };
  if (/^blogpost\d+\.html$/.test(fileName) || fileName === 'financialclose.html') {
    return { href: '/blog', exact: false };
  }
  // Named offers (BRAND.md §2.2) sit under Services.
  if (['sounding-line.html', 'rulewright.html', 'taper.html', 'camber.html', 'first-chair.html'].includes(fileName)) {
    return { href: '/consulting', exact: false };
  }
  if (fileName === 'basin-security.html') return { href: '/basin', exact: false };
  const map = {
    'consulting.html': '/consulting',
    'onestream.html': '/onestream',
    'ai.html': '/ai',
    'basin.html': '/basin',
    'about.html': '/about',
    'contact.html': '/contact',
    'partners.html': '/partners',
    'dashboard.html': '/dashboard',
    'privacy.html': '/privacy'
  };
  return map[fileName] ? { href: map[fileName], exact: true } : null;
}

function decorateNavbar(html, fileName) {
  let out = html;
  const target = getNavTarget(fileName);

  if (target) {
    const escapedHref = target.href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(<a\\s+[^>]*class=")([^"]*)("\\s+href="${escapedHref}")`, 'g');
    out = out.replace(regex, (_, prefix, cls, suffix) => {
      if (cls.includes('btn-primary')) return `${prefix}${cls}${suffix}`;
      const activeAttr = target.exact ? ' aria-current="page"' : ' data-active-section="true"';
      return `${prefix}${cls} is-active${suffix}${activeAttr}`;
    });
  }

  // Mark the current offer in the Services menu.
  out = out.replace(`href="/${fileName.replace('.html', '')}" class="menu-offer"`, m => `${m} aria-current="page"`);

  // Carry the partner-audience exception (/partners and /first-chair) into the
  // sticky header CTA (BRAND.md §7).
  if (fileName === 'partners.html' || fileName === 'first-chair.html') {
    out = out.replace(
      /href="\/contact">Book an assessment<\/a>/g,
      'href="/contact?type=c2c#form">Send a role</a>'
    );
  }

  return out;
}

function buildPage(fileName) {
  let content = fs.readFileSync(path.join(PAGES_DIR, fileName), 'utf8');
  content = content.replace(/<!-- include:(\S+) -->/g, (_, partialName) => {
    const partial = getPartial(partialName);
    return partialName === 'navbar.html' ? decorateNavbar(partial, fileName) : partial;
  });
  fs.writeFileSync(path.join(OUTPUT_DIR, fileName), content, 'utf8');
  console.log(`  Built: ${fileName}`);
}

const pages = fs.readdirSync(PAGES_DIR).filter(f => f.endsWith('.html'));
console.log(`Building ${pages.length} pages...`);
pages.forEach(buildPage);
console.log('Done.');

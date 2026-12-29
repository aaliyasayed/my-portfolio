-- Local-dev seed (safe to re-apply via INSERT OR REPLACE).
INSERT OR REPLACE INTO admin_users (username, password) VALUES ('admin', 'admin');

INSERT OR REPLACE INTO portfolio (id, data, updated_at) VALUES (
  'default',
  '{
    "meta": {
      "brandName": "aliya.sayed",
      "ctaLabel": "Let''s Talk ↗",
      "particles": { "enabled": true, "density": "subtle" },
      "navigation": [
        { "id": "home", "label": "Home", "href": "/#home", "visible": true, "showSection": true },
        { "id": "case-studies", "label": "Case Studies", "href": "/case-studies", "visible": true, "showSection": true },
        { "id": "about", "label": "About", "href": "/#about", "visible": true, "showSection": true },
        { "id": "projects", "label": "Projects", "href": "/projects", "visible": true, "showSection": true },
        { "id": "metrics", "label": "Impact", "href": "/#metrics", "visible": false, "showSection": true },
        { "id": "skills", "label": "Skills", "href": "/#skills", "visible": true, "showSection": true },
        { "id": "experience", "label": "Experience", "href": "/#experience", "visible": true, "showSection": true },
        { "id": "education", "label": "Education", "href": "/#education", "visible": false, "showSection": true },
        { "id": "contact", "label": "Contact", "href": "/#contact", "visible": true, "showSection": true }
      ],
      "seo": {
        "title": "Aliya Sayed — Senior Frontend & UX Engineer",
        "description": "Senior Frontend & UX Engineer with 8+ years shipping accessible, high-performance React, Next.js, and Cloudflare Workers web applications.",
        "keywords": ["Aliya Sayed", "Senior Frontend Engineer", "UX Engineer", "React", "Next.js", "TypeScript", "Cloudflare Workers", "WCAG 2.1 AA"],
        "ogImage": "/icons/favicon.svg",
        "ogType": "website",
        "canonicalUrl": "https://aaliyasayed.com",
        "robots": "index, follow",
        "siteName": "aliya.sayed",
        "author": "Aliya Sayed",
        "locale": "en_US"
      }
    },
    "hero": {
      "greeting": "Hi, I''m Aliya",
      "heading": "Aliya Sayed",
      "roleBadge": "Senior Engineer",
      "headlinePrefix": "Designing and shipping interfaces with",
      "flipWords": ["clarity.", "scale.", "precision.", "speed.", "craft."],
      "tagline": "Senior Frontend & UX Engineer",
      "description": "<p>Co-founder at Mentigo.app and former engineer at ACKO, Furlenco, and SigTuple — focused on thoughtful UI systems, smooth interactions, and fast web applications.</p>",
      "summaryButtonText": "Summarise",
      "scrollText": "Scroll Down",
      "stats": ["8+ Years", "React & Next.js", "Cloudflare Workers"],
      "highlighted": true,
      "summaryModal": {
        "kicker": "Quick Summary · Aliya Sayed",
        "titlePrimary": "Work Experience &",
        "titleAccent": "Craft.",
        "lead": "A concise snapshot of the teams I have shipped with and the frontend, design-system, and full-stack products built over {years} years.",
        "ctaLabel": "Read Full Portfolio",
        "projectTypes": [
          {
            "title": "Enterprise SaaS & Workflows",
            "description": "Kanban boards, decision modelers, micro-frontends, and role-based CMS dashboards."
          },
          {
            "title": "Consumer E-Commerce SPAs",
            "description": "High-traffic customer journeys engineered for Core Web Vitals and crisp responsiveness."
          },
          {
            "title": "Design Systems & A11y UI",
            "description": "Token-driven React libraries meeting WCAG 2.1 AA with SCSS and Tailwind theming."
          },
          {
            "title": "Full-Stack Next.js & Edge",
            "description": "End-to-end apps with Next.js App Router, REST APIs, Cloudflare Workers, D1, and R2."
          }
        ]
      }
    },
    "about": {
      "heading": "About",
      "subheading": "Frontend architecture, design systems, and edge performance.",
      "yearsOfExperience": "8+",
      "careerStartYear": "2018",
      "yearsLabel": "Years Experience",
      "badgeText": "Co-Founder · Mentigo.app",
      "manifestoText": "Good frontend engineering goes beyond making interfaces work {years} — it''s about building systems that are thoughtful, consistent, and easy to evolve {highlight} across consumer and enterprise products.",
      "manifestoHighlight": "Full-Stack",
      "imageUrl": "/icons/favicon.svg",
      "contactButtonText": "Contact",
      "resumeUrl": "#",
      "resumeUrlUae": "#",
      "resumeButtonText": "Resume",
      "titleTags": ["React.js", "Next.js 16", "TypeScript", "Design Systems", "WCAG 2.1 AA", "Cloudflare Workers", "Performance Profiling"],
      "aboutContent": "<p>I am a Senior Frontend &amp; UX Engineer building resilient web applications across SaaS, insurtech, e-commerce, and healthcare platforms. I bridge product design and systems engineering to ship accessible interfaces that stay fast under real-world traffic.</p><p>Currently co-founding <strong>Mentigo.app</strong> while advising teams on UI architecture, Core Web Vitals, and design system adoption.</p>",
      "linkedin": "https://linkedin.com",
      "github": "https://github.com",
      "codepen": "https://codepen.io",
      "highlighted": false
    },
    "impactMetrics": {
      "kickerLabel": "Impact Metrics",
      "headingPrimary": "Proven Impact",
      "headingMuted": "In Production.",
      "lead": "Outcomes pulled directly from real shipping history across SaaS platforms, consumer web apps, and Cloudflare edge builds.",
      "items": [
        {
          "value": "{years} yrs",
          "accentValue": false,
          "title": "Frontend & Product Engineering",
          "description": "Shipping resilient React & Next.js products at {companies}.",
          "vizType": "progress",
          "vizLeftLabel": "2018 → Present",
          "vizRightLabel": "Active",
          "vizProgress": 0.92
        },
        {
          "value": "+20%",
          "accentValue": true,
          "title": "Customer Engagement Lift",
          "description": "Contributed to migrating a multi-page user journey to a Single Page Application at Furlenco.",
          "vizType": "comparison",
          "vizCompareBaselineLabel": "Multi-Page Baseline",
          "vizCompareBaselineValue": "100%",
          "vizCompareTargetLabel": "SPA Journey",
          "vizCompareTargetValue": "120%",
          "vizProgress": 0.92
        },
        {
          "value": "100%",
          "accentValue": false,
          "title": "WCAG 2.1 AA Audit Fixes",
          "description": "Unlocked pinch-zoom (1.4.4), replaced aria-hidden with inert, and upgraded semantic mobile controls.",
          "vizType": "sparkline"
        },
        {
          "value": "0",
          "accentValue": false,
          "title": "Build & Type Errors",
          "description": "Clean TypeScript & Next.js 16 + OpenNext deployment on Cloudflare Workers, D1, and R2.",
          "vizType": "status",
          "vizStatusLabel": "next build · cf-typegen",
          "vizStatusBadge": "PASS"
        }
      ]
    },
    "skills": {
      "heading": "Skills",
      "subheading": "Frontend architecture, runtime profiling, and full-stack delivery.",
      "chaosHeadingPrimary": "Scattered Tools",
      "chaosHeadingMuted": "Are Chaos.",
      "orbitHeadingPrimary": "Every Tool, One Stack",
      "orbitHeadingMuted": "In One Orbit.",
      "hubTitle": "UI Engineer",
      "hubSubtitle": "Design × Code",
      "lightHeadingPrimary": "Crafted in",
      "lightHeadingMuted": "Every Layer.",
      "lightLead": "How each core discipline connects — from reusable component systems and runtime profiling to accessible, edge-ready delivery.",
      "orbitSkills": [
        { "id": "react", "name": "React.js", "note": "React.js · Concurrent UI, custom hooks & reusable component systems" },
        { "id": "nextjs", "name": "Next.js", "note": "Next.js · App Router, RSC, streaming & OpenNext edge deployments" },
        { "id": "typescript", "name": "TypeScript", "note": "TypeScript · Strict end-to-end typing & schema-validated APIs" },
        { "id": "javascript", "name": "JavaScript", "note": "JavaScript · ESNext, async architecture & DOM performance" },
        { "id": "redux", "name": "Redux", "note": "Redux · Redux Toolkit, Thunk & scalable client state patterns" },
        { "id": "html5", "name": "HTML5", "note": "HTML5 · Semantic landmarks, SEO structure & native browser APIs" },
        { "id": "css3", "name": "CSS3", "note": "CSS3 · Grid, Subgrid, fluid scales & GPU-composited animations" },
        { "id": "scss", "name": "SCSS", "note": "SCSS · CSS Modules, design tokens & maintainable style systems" },
        { "id": "tailwind", "name": "Tailwind CSS", "note": "Tailwind CSS · Utility-first design systems & responsive layouts" },
        { "id": "wcag", "name": "WCAG 2.1 AA", "note": "WCAG 2.1 AA · Keyboard navigation, ARIA semantics & contrast audits" },
        { "id": "nodejs", "name": "Node.js", "note": "Node.js · Backend runtime, tooling scripts & API integrations" },
        { "id": "express", "name": "Express.js", "note": "Express.js · REST API development, middleware & backend services" },
        { "id": "git", "name": "Git", "note": "Git · Branching workflows, code reviews & clean commit history" },
        { "id": "docker", "name": "Docker", "note": "Docker · Containerized dev environments & repeatable builds" },
        { "id": "playwright", "name": "Playwright", "note": "Playwright · End-to-end browser testing & visual verification" },
        { "id": "jest", "name": "Jest", "note": "Jest · Unit testing, TDD components & regression safety" }
      ],
      "pillars": [
        {
          "title": "1. Frontend & UI Architecture",
          "description": "Token-driven React & Next.js systems, Redux Toolkit state flows, and Webpack Module Federation micro-frontends.",
          "diagramType": "architecture"
        },
        {
          "title": "2. Debugging & Performance",
          "description": "Chrome, React & Redux DevTools profiling focused on sub-second LCP, 60fps rendering, and lean JS bundles.",
          "diagramType": "performance",
          "diagramMetric": "95%"
        },
        {
          "title": "3. UI/UX, QA & Full-Stack",
          "description": "Design systems, WCAG 2.1 AA accessibility, Playwright & Jest testing, and Node/Cloudflare edge APIs.",
          "diagramType": "workflow"
        }
      ],
      "items": [
        {
          "title": "Frontend Architecture",
          "percentage": 96,
          "subtitle": "React.js • Next.js • TypeScript • Redux Toolkit",
          "description": "Designing modular component systems, micro-frontends, and predictable state architecture."
        },
        {
          "title": "Styling & Design Systems",
          "percentage": 94,
          "subtitle": "SCSS Modules • Tailwind CSS • Design Tokens • CSS Grid",
          "description": "Building responsive, fluid layouts with consistent token hierarchies and zero layout shift."
        },
        {
          "title": "Accessibility & Performance",
          "percentage": 92,
          "subtitle": "WCAG 2.1 AA • Core Web Vitals • Lighthouse • Profiling",
          "description": "Keyboard-first flows, ARIA semantics, GPU-only animations, and lean edge delivery."
        },
        {
          "title": "Full-Stack & Tooling",
          "percentage": 84,
          "subtitle": "Node.js • Cloudflare Workers • D1 • Playwright • Jest",
          "description": "End-to-end REST APIs, SQLite schemas, automated browser tests, and CI verification."
        }
      ],
      "highlighted": false
    },
    "experience": {
      "heading": "Work Experience",
      "subheading": "Product teams and platforms shipped since 2018.",
      "displayHeadingPrimary": "Career Journey",
      "displayHeadingMuted": "2018 —",
      "displayHeadingAccent": "Present.",
      "jobs": [
        {
          "title": "Co-Founder & Lead Engineer",
          "company": "Mentigo.app",
          "employmentType": "Full-time",
          "dateRange": "2024 — Present",
          "location": "Remote",
          "description": "<ul><li>Architected the product UI, design system, and edge-deployed Next.js application end to end.</li><li>Built accessible onboarding, scheduling, and dashboard workflows with strict TypeScript contracts.</li></ul>",
          "skills": ["Next.js", "TypeScript", "Cloudflare Workers", "D1", "SCSS"]
        },
        {
          "title": "Senior Frontend Engineer",
          "company": "ACKO",
          "employmentType": "Full-time",
          "dateRange": "2022 — 2024",
          "location": "Bengaluru, India",
          "description": "<ul><li>Built high-trust insurtech quote and policy workflows serving millions of visits.</li><li>Improved frontend reliability and reduced regression overhead through shared React primitives and automated tests.</li></ul>",
          "skills": ["React", "TypeScript", "Redux Toolkit", "Playwright", "Design Systems"]
        },
        {
          "title": "Frontend Engineer",
          "company": "Furlenco",
          "employmentType": "Full-time",
          "dateRange": "2020 — 2022",
          "location": "Bengaluru, India",
          "description": "<ul><li>Contributed to migrating the multi-page consumer checkout into a fast Single Page Application, lifting engagement by 20%.</li><li>Optimized image delivery, code splitting, and responsive layout stability across mobile traffic.</li></ul>",
          "skills": ["React", "JavaScript", "SCSS", "Performance", "SPA"]
        },
        {
          "title": "Software Engineer",
          "company": "SigTuple",
          "employmentType": "Full-time",
          "dateRange": "2018 — 2020",
          "location": "Bengaluru, India",
          "description": "<ul><li>Developed data-dense clinical review interfaces and workflow tools for healthcare specialists.</li><li>Implemented responsive canvas annotations, keyboard shortcuts, and state-synced dashboards.</li></ul>",
          "skills": ["React", "JavaScript", "HTML5", "CSS3", "REST APIs"]
        }
      ],
      "highlighted": false
    },
    "education": {
      "heading": "Education",
      "subheading": "Academic grounding in computer science and systems.",
      "displayHeadingPrimary": "Grounded in",
      "displayHeadingMuted": "Fundamentals.",
      "academics": [
        {
          "level": "Postgraduate",
          "degree": "M.Sc. Computer Science",
          "school": "Example University",
          "dateRange": "2016 — 2018",
          "coursework": ["Distributed Systems", "Human-Computer Interaction", "Algorithms"],
          "highlights": "<p>Focused on web architecture and usable software systems.</p>"
        },
        {
          "level": "Undergraduate",
          "degree": "B.Sc. Computer Science",
          "school": "Example College",
          "dateRange": "2013 — 2016",
          "coursework": ["Data Structures", "Operating Systems", "Database Management"],
          "highlights": "<p>Graduated with honors.</p>"
        }
      ],
      "certifications": [],
      "highlighted": false
    },
    "contact": {
      "heading": "Contact",
      "subheading": "Let''s Talk.",
      "getInTouchHeading": "Get in Touch.",
      "getInTouchText": "<p>Open to senior frontend leadership, product engineering partnerships, and design-system advisory roles.</p>",
      "email": "hello@aaliyasayed.com",
      "phone": "",
      "location": "Bangalore, India",
      "locationUae": "Dubai, UAE",
      "formLabels": {
        "name": "Name",
        "email": "Email",
        "subject": "Subject",
        "message": "Message"
      },
      "formButtons": {
        "submit": "Send Message",
        "sending": "Sending…"
      },
      "formMessages": {
        "success": {
          "title": "Message sent",
          "text": "Thanks for reaching out — I''ll reply shortly."
        },
        "error": {
          "title": "Could not send",
          "text": "Please try again or email directly."
        }
      },
      "footer": {
        "ctaHeadingPrimary": "Let''s Build Something",
        "ctaHeadingMuted": "Scalable",
        "ctaHeadingAccent": "Together.",
        "primaryCtaLabel": "Start a Conversation ↗",
        "secondaryCtaLabel": "Explore Work",
        "secondaryCtaHref": "/projects",
        "telemetryBadge": "Next.js 16 · Cloudflare",
        "wordmarkPrimary": "From Ask to",
        "wordmarkAccent": "Done.",
        "copyrightName": "Aliya Sayed"
      },
      "highlighted": false
    },
    "projects": {
      "visible": true,
      "navLabel": "Projects",
      "heading": "Selected",
      "subheading": "Production applications, design systems, and edge platforms built end to end.",
      "featuredHeadingPrimary": "Selected Work",
      "featuredHeadingMuted": "Built to Scale.",
      "featuredLead": "Real products shipped end-to-end — from SaaS platforms and custom dashboards to accessible web apps.",
      "viewAllLabel": "View all projects →",
      "items": [
        {
          "slug": "mentigo-app",
          "title": "Mentigo.app — Mentorship Platform",
          "tagline": "End-to-end booking, session workflows, and creator analytics.",
          "summary": "Co-founded mentorship platform engineered on Next.js with a modular design system and fast edge delivery.",
          "category": "SaaS Platform",
          "year": "2026",
          "role": "Co-Founder & Lead Engineer",
          "featured": true,
          "liveUrl": "https://mentigo.app",
          "metrics": [
            { "label": "Stack", "value": "Next.js 16" },
            { "label": "Accessibility", "value": "WCAG 2.1 AA" }
          ],
          "techStack": ["Next.js", "TypeScript", "Cloudflare Workers", "D1", "SCSS"],
          "challenge": "<p>Mentors and mentees needed a low-friction workflow for discovery, scheduling, and follow-ups without dashboard clutter.</p>",
          "architecture": "<p>Designed a token-driven component library paired with server-rendered routes and strict API validation contracts.</p>",
          "outcome": "<p>Delivered a responsive, accessible product ready to iterate quickly with small engineering overhead.</p>"
        },
        {
          "slug": "my-portfolio",
          "title": "aliya.sayed — Edge Portfolio CMS",
          "tagline": "Dual-surface portfolio paired with a single-source D1 CMS.",
          "summary": "Scroll-choreographed public portfolio and minimalist /admin dashboard running on Cloudflare Workers, D1, and R2.",
          "category": "Full-Stack CMS",
          "year": "2026",
          "role": "Creator & Architect",
          "featured": true,
          "liveUrl": "https://aaliyasayed.com",
          "metrics": [
            { "label": "API Reads", "value": "1 Query / Load" },
            { "label": "Runtime", "value": "Edge Workers" }
          ],
          "techStack": ["Next.js 16", "React 19", "Cloudflare D1", "R2", "SCSS Modules"],
          "challenge": "<p>Keep 100% of frontend copy, metrics, projects, and case studies editable without duplicating entries across admin screens.</p>",
          "architecture": "<p>Single-row indexed D1 document with React cache(), ETag-enabled public read API, and partial PATCH updates from /admin.</p>",
          "outcome": "<p>Zero hardcoded content, instant partial saves, and 60fps GPU-only scroll choreography.</p>"
        },
        {
          "slug": "furlenco-spa-migration",
          "title": "Furlenco — Checkout SPA Migration",
          "tagline": "Converted multi-page consumer flows into a fast single-page journey.",
          "summary": "Reduced navigation latency and modernized responsive layouts across high-traffic furniture rental flows.",
          "category": "E-Commerce",
          "year": "2022",
          "role": "Frontend Engineer",
          "featured": true,
          "metrics": [
            { "label": "Engagement", "value": "+20%" },
            { "label": "Architecture", "value": "React SPA" }
          ],
          "techStack": ["React", "Redux", "SCSS", "Webpack", "Performance"],
          "challenge": "<p>Multi-page reloads created friction during browsing and checkout, particularly on mobile connections.</p>",
          "architecture": "<p>Incrementally migrated core customer routes to a code-split SPA with shared layout shells and optimistic UI state.</p>",
          "outcome": "<p>Contributed to a 20% lift in customer engagement and noticeably smoother route transitions.</p>"
        }
      ]
    },
    "caseStudies": {
      "visible": true,
      "navLabel": "Case Studies",
      "heading": "Engineering",
      "subheading": "Deep dives into architecture trade-offs, performance profiling, and real-world outcomes.",
      "featuredKicker": "Featured Case Study",
      "featuredSummarySub": "From audit to production",
      "readMoreLabel": "Read full case study →",
      "highlightTerms": ["Cloudflare Workers", "Next.js 16", "Lighthouse", "Performance", "Core Web Vitals", "WCAG", "Accessibility", "React"],
      "items": [
        {
          "slug": "performance-optimization-nextjs-cloudflare",
          "title": "Performance & Accessibility Overhaul on Next.js 16 & Cloudflare Workers",
          "subtitle": "Eliminating main-thread jank, unlocking WCAG 2.1 AA compliance, and achieving 60fps scroll choreography at the edge.",
          "category": "Performance",
          "readTime": "6 min read",
          "publishedAt": "Dec 2026",
          "featured": true,
          "relatedProjectSlug": "aliya-dev-portfolio",
          "metrics": [
            { "label": "Scroll Rate", "value": "60fps" },
            { "label": "A11y Fixes", "value": "100% WCAG AA" },
            { "label": "Build Errors", "value": "0" }
          ],
          "tags": ["Next.js 16", "Cloudflare Workers", "Performance", "WCAG 2.1 AA", "Core Web Vitals"],
          "challenge": "<p>Rich scroll-linked visuals and overlapping SVG animations can easily degrade frame rates and break keyboard/screen-reader accessibility if not strictly constrained to GPU-composited layers.</p>",
          "approach": "<ol><li><strong>Eliminated layout thrashing:</strong> Batched DOM geometry reads ahead of transform writes inside IntersectionObserver-gated requestAnimationFrame loops.</li><li><strong>Split animated SVG paths:</strong> Converted multi-subpath stroke traces into individual single-M path elements so Chromium preserves exact dash offsets.</li><li><strong>GPU-only motion discipline:</strong> Replaced blur filters and animated shadows with transform, opacity, and clip-path transitions honoring prefers-reduced-motion.</li><li><strong>WCAG 2.1 AA remediation:</strong> Unlocked pinch-zoom (1.4.4), replaced aria-hidden on off-screen drawers with inert, and ensured contrast on both dark and light surfaces.</li></ol>",
          "outcome": "<p>Delivered smooth 60fps scroll transitions, clean keyboard focus management, and zero TypeScript or OpenNext build errors on Cloudflare Workers.</p>",
          "bodyHtml": "<p>Full engineering notes cover profiling traces, reduced-motion verification, and D1 query caching strategies that keep SSR payloads fast.</p>"
        }
      ]
    }
  }',
  unixepoch()
);

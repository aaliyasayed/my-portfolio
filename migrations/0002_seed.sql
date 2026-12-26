-- Local-dev seed (used when D1 is not remote). Safe to re-apply via INSERT OR REPLACE.
INSERT OR REPLACE INTO admin_users (username, password) VALUES ('admin', 'admin');

INSERT OR REPLACE INTO portfolio (id, data, updated_at) VALUES (
  'default',
  '{
    "hero": {
      "greeting": "Hi, I''m",
      "heading": "Aliya Sayed",
      "tagline": "Building {products} people love",
      "description": "<p>Portfolio site running against a local D1 database.</p>",
      "scrollText": "Scroll",
      "stats": ["Local dev", "Next.js", "Cloudflare"],
      "highlighted": true
    },
    "about": {
      "heading": "Hi, I''m Aliya Sayed",
      "subheading": "A short intro",
      "imageUrl": "/icons/favicon.svg",
      "contactButtonText": "Contact",
      "resumeUrl": "#",
      "resumeButtonText": "Resume",
      "titleTags": ["Developer", "Designer"],
      "aboutContent": "<p>Replace this content in <strong>/admin</strong> after logging in.</p>",
      "highlighted": false
    },
    "skills": {
      "heading": "Skills",
      "subheading": "What I work with",
      "items": [
        {
          "title": "Frontend",
          "percentage": 90,
          "subtitle": "React / Next.js",
          "description": "Modern UI with TypeScript"
        },
        {
          "title": "Backend",
          "percentage": 75,
          "subtitle": "APIs & data",
          "description": "Workers, D1, Node"
        }
      ],
      "highlighted": false
    },
    "experience": {
      "heading": "Experience",
      "subheading": "Where I''ve worked",
      "jobs": [
        {
          "title": "Software Engineer",
          "company": "Example Co",
          "employmentType": "Full-time",
          "dateRange": "2022 — Present",
          "location": "Remote",
          "description": "<p>Ship features end to end.</p>",
          "skills": ["TypeScript", "React", "Next.js"]
        }
      ],
      "highlighted": false
    },
    "education": {
      "heading": "Education",
      "subheading": "Learning path",
      "academics": [
        {
          "degree": "B.S. Computer Science",
          "school": "Example University",
          "dateRange": "2018 — 2022",
          "coursework": ["Algorithms", "Systems"],
          "highlights": "<p>Dean''s list</p>"
        }
      ],
      "certifications": [],
      "highlighted": false
    },
    "contact": {
      "heading": "Contact",
      "subheading": "Let''s talk",
      "getInTouchHeading": "Get in touch",
      "getInTouchText": "Send a message and I''ll get back to you.",
      "email": "hello@example.com",
      "formLabels": {
        "name": "Name",
        "email": "Email",
        "subject": "Subject",
        "message": "Message"
      },
      "formButtons": {
        "submit": "Send",
        "sending": "Sending…"
      },
      "formMessages": {
        "success": {
          "title": "Sent",
          "text": "Thanks — I''ll reply soon."
        },
        "error": {
          "title": "Something went wrong",
          "text": "Please try again."
        }
      },
      "highlighted": false
    },
    "projects": {
      "visible": true,
      "navLabel": "Projects",
      "heading": "Projects",
      "subheading": "Selected work"
    },
    "meta": {
      "particles": { "enabled": true, "density": "subtle" },
      "navigation": [
        { "id": "home", "label": "Home", "href": "/#home", "visible": true },
        { "id": "about", "label": "About", "href": "/#about", "visible": true },
        { "id": "skills", "label": "Skills", "href": "/#skills", "visible": true },
        { "id": "experience", "label": "Experience", "href": "/#experience", "visible": true },
        { "id": "education", "label": "Education", "href": "/#education", "visible": true },
        { "id": "contact", "label": "Contact", "href": "/#contact", "visible": true }
      ],
      "seo": {
        "title": "Aliya Sayed — Portfolio",
        "description": "Personal portfolio (local development seed).",
        "keywords": ["portfolio", "developer"],
        "siteName": "Aliya Sayed",
        "author": "Aliya Sayed",
        "locale": "en_US"
      }
    }
  }',
  unixepoch()
);

export interface RoleFaq {
  question: string;
  answer: string;
}

export interface RoleSeoProfile {
  slug: string;
  title: string;
  shortLabel: string;
  category: string;
  seoTitle: string;
  metaDescription: string;
  heroSummary: string;
  avgAtsPassRate: string;
  topKeywords: string[];
  weakVsStrong: {
    weak: string;
    strong: string;
  };
  sampleJobTitle: string;
  sampleJobDescription: string;
  sampleWeakCv: string;
  faqs: RoleFaq[];
}

export const ROLE_PROFILES: RoleSeoProfile[] = [
  {
    slug: 'remote-customer-support',
    title: 'Remote Customer Support & Virtual Assistant',
    shortLabel: 'Customer Support & VA',
    category: 'Remote & Operations',
    seoTitle: 'Remote Customer Support & Virtual Assistant Resume ATS Scanner | CareerForge AI',
    metaDescription:
      'Optimize your Remote Customer Support or Virtual Assistant CV to pass ATS filters. Scan keywords like Zendesk, CSAT, SLA, and CRM tools free.',
    heroSummary:
      'Remote support and executive VA roles receive 400+ applications per listing. Recruiters filter strictly on ticket metrics (CSAT, FRT, SLA), async tools, and CRM fluency.',
    avgAtsPassRate: '88% callback lift with CSAT & SLA metrics',
    topKeywords: [
      'Zendesk', 'Intercom', 'CSAT', 'SLA Compliance', 'First Response Time',
      'CRM Management', 'HubSpot', 'Omnichannel Support', 'Escalation Handling',
      'Calendar Management', 'Async Communication', 'SOP Documentation',
    ],
    weakVsStrong: {
      weak: 'Responsible for answering customer emails and helping with admin tasks.',
      strong: 'Resolved 65+ daily Zendesk tickets across email and live chat while maintaining a 98.4% CSAT score and 12-minute First Response Time.',
    },
    sampleJobTitle: 'Remote Customer Support Specialist',
    sampleJobDescription: `We are seeking a Remote Customer Support Specialist to join our distributed SaaS team.
Responsibilities:
- Manage high-volume omnichannel tickets via Zendesk and Intercom while meeting strict SLA targets.
- Maintain 95%+ CSAT and reduce First Response Time (FRT) through clear SOP documentation.
- Troubleshoot tier-1/tier-2 technical issues, log bugs in Jira/Linear, and escalate billing queries in Stripe.
- Collaborate asynchronously with Product and Customer Success teams in Slack and Notion.
Requirements:
- 2+ years in remote customer support or SaaS virtual assistance.
- Proven experience with Zendesk, HubSpot CRM, Intercom, and knowledge base authoring.`,
    sampleWeakCv: `Grace Wanjiku
Email: grace.w@example.com | Nairobi, Kenya (Remote)

Summary:
Hardworking customer service worker looking for a remote support job. Good communication skills and fast learner.

Experience:
Customer Care Representative - SwiftShop Online (2022 - Present)
- Responsible for answering customer emails and phone calls every day.
- Helped customers track orders and handled complaints.
- Worked with the team to keep customers happy.
- Used spreadsheets to track issues.

Admin Assistant - Metro Services (2020 - 2022)
- Assisted manager with schedules and emails.
- Answered front desk inquiries and typed documents.

Education:
Diploma in Business Administration (2019)`,
    faqs: [
      {
        question: 'Which metrics matter most on a Remote Customer Support CV?',
        answer: 'Recruiters look for CSAT (Customer Satisfaction Score), First Response Time (FRT), ticket resolution volume per day/week, and SLA compliance percentages rather than generic phrases like "helped customers."',
      },
      {
        question: 'How do Virtual Assistants pass international ATS screening?',
        answer: 'Name the exact software stack—such as Zendesk, Intercom, HubSpot, Notion, Slack, Asana, Google Workspace, and Stripe—alongside concrete outcomes like inbox zero management or travel coordination.',
      },
      {
        question: 'Should I mention my remote setup and timezone overlap?',
        answer: 'Yes. Include a concise line in your header or summary stating high-speed fiber internet, quiet home office, and overlap availability with US/EU/UK business hours.',
      },
    ],
  },
  {
    slug: 'software-engineer',
    title: 'Software Engineer & Web Developer',
    shortLabel: 'Software Engineer',
    category: 'Engineering & Tech',
    seoTitle: 'Software Engineer & Web Developer ATS Resume Optimizer | CareerForge AI',
    metaDescription:
      'Tailor your Software Engineer resume to pass technical ATS screens. Match stack keywords, system architecture impact, and prepare for behavioral + technical interviews.',
    heroSummary:
      'Engineering hiring pipelines screen out resumes that list languages without production scale, latency improvements, CI/CD ownership, or architectural outcomes.',
    avgAtsPassRate: '94% ATS parseability with quantified system metrics',
    topKeywords: [
      'TypeScript', 'React', 'Node.js', 'REST / GraphQL APIs', 'PostgreSQL',
      'System Architecture', 'CI/CD', 'Docker / Kubernetes', 'Unit & Integration Testing',
      'Performance Optimization', 'Cloud (AWS / GCP)', 'Microservices',
    ],
    weakVsStrong: {
      weak: 'Worked on backend APIs and frontend React components for the company app.',
      strong: 'Architected TypeScript/Node.js REST microservices and React query caching, cutting p95 API latency by 42% for 120K monthly active users.',
    },
    sampleJobTitle: 'Full-Stack Software Engineer (TypeScript / React / Node.js)',
    sampleJobDescription: `We are hiring a Full-Stack Software Engineer to build scalable web applications.
Responsibilities:
- Design and ship resilient frontend features in React, TypeScript, and Tailwind CSS.
- Build and maintain Node.js / Express APIs backed by PostgreSQL and Redis.
- Improve system reliability with automated CI/CD pipelines, Docker, and comprehensive Jest/Playwright test suites.
- Optimize database queries, reduce p95 latency, and mentor junior developers via thorough code reviews.
Requirements:
- 3+ years production experience with TypeScript, React, Node.js, and SQL databases.
- Familiarity with AWS or GCP cloud deployments and observability tooling.`,
    sampleWeakCv: `Daniel Ochieng
daniel.dev@example.com | GitHub: github.com/daniel-dev

Objective:
Looking for a software developer position where I can use my coding skills to grow.

Experience:
Junior Developer - TechWave Solutions (2022 - Present)
- Responsible for writing code in JavaScript and React.
- Worked on fixing bugs and building new pages for clients.
- Helped the backend team connect APIs to the database.
- Participated in daily standup meetings.

IT Intern - City Digital (2021 - 2022)
- Assisted with website updates using HTML, CSS, and WordPress.
- Helped troubleshoot computer issues for staff.

Education:
B.Sc. in Computer Science (2021)`,
    faqs: [
      {
        question: 'Should Software Engineers list every language they ever tried?',
        answer: 'No. Group skills deliberately into Languages, Frameworks, Databases, and Cloud/DevOps, prioritizing exact matches from the job description so keyword density stays high and credible.',
      },
      {
        question: 'How do I quantify engineering work if I lack revenue numbers?',
        answer: 'Use engineering telemetry: API latency reductions (ms or %), test coverage increases, build time reductions, uptime SLAs, bug rate drops, or concurrent user scale.',
      },
      {
        question: 'Do ATS parsers read two-column developer resumes accurately?',
        answer: 'Many legacy ATS parsers scramble multi-column PDFs and sidebar skill bars. CareerForge AI exports a clean single-column ATS resume that parses 100% accurately.',
      },
    ],
  },
  {
    slug: 'nursing-healthcare',
    title: 'Registered Nurse & Healthcare Worker',
    shortLabel: 'Nurse & Healthcare',
    category: 'Healthcare & Clinical',
    seoTitle: 'Registered Nurse & Healthcare Resume ATS Scanner | CareerForge AI',
    metaDescription:
      'Pass hospital and international healthcare ATS filters. Highlight clinical certifications, EHR systems, patient ratios, and triage outcomes with CareerForge AI.',
    heroSummary:
      'Hospital HR portals and international staffing agencies filter clinical CVs for active licensure, EHR proficiency (Epic/Cerner), unit acuity, and patient safety metrics.',
    avgAtsPassRate: '91% compliance pass rate across hospital ATS portals',
    topKeywords: [
      'Patient Assessment', 'EHR (Epic / Cerner)', 'Triage & Acute Care', 'BLS / ACLS Certified',
      'Medication Administration', 'Care Plan Coordination', 'Infection Control',
      'Patient Advocacy', 'HIPAA / Clinical Compliance', 'Telemetry Monitoring',
      'Multidisciplinary Rounds', 'Discharge Planning',
    ],
    weakVsStrong: {
      weak: 'Took care of patients in the medical ward and gave medications on time.',
      strong: 'Delivered direct acute care to 5–6 high-acuity telemetry patients per 12-hour shift in Epic EHR, achieving 99.8% medication safety compliance.',
    },
    sampleJobTitle: 'Registered Nurse — Medical-Surgical / Acute Care',
    sampleJobDescription: `Seeking a compassionate Registered Nurse (RN) for our 36-bed Medical-Surgical Acute Care unit.
Responsibilities:
- Perform comprehensive patient assessments, administer IV medications, and monitor telemetry.
- Document clinical notes accurately in Epic EHR and collaborate during multidisciplinary rounds.
- Lead patient/family discharge education and adhere strictly to infection control and HIPAA protocols.
Requirements:
- Active RN license and current BLS/ACLS certification.
- 2+ years acute care or med-surg hospital experience with EHR systems.`,
    sampleWeakCv: `Faith Mutua, RN
faith.rn@example.com

Summary:
Caring nurse with experience in hospital wards. Good at working with doctors and taking care of sick patients.

Experience:
Staff Nurse - St. Jude General Hospital (2021 - Present)
- Responsible for checking patient vitals and giving medicine.
- Helped doctors during ward rounds and wrote patient notes.
- Assisted patients with daily care and talked to families.

Nursing Intern - Regional Medical Center (2020 - 2021)
- Rotated across maternity, pediatric, and emergency wards.

Education:
B.Sc. in Nursing (2020) | BLS Certificate`,
    faqs: [
      {
        question: 'Where should nursing licenses and BLS/ACLS certifications appear?',
        answer: 'Place active RN license numbers/jurisdictions and BLS/ACLS/PALS certifications right beneath your header or in a dedicated Licensure & Certifications block near the top so ATS filters catch them immediately.',
      },
      {
        question: 'How do nurses show impact on a CV?',
        answer: 'Specify unit bed count, typical nurse-to-patient ratio, EHR platform (Epic, Cerner, Meditech), and safety initiatives such as fall reduction or sepsis protocol adherence.',
      },
    ],
  },
  {
    slug: 'digital-marketing',
    title: 'Digital Marketing & Social Media Manager',
    shortLabel: 'Digital Marketing',
    category: 'Growth & Marketing',
    seoTitle: 'Digital Marketing & Social Media Manager Resume Optimizer | CareerForge AI',
    metaDescription:
      'Build a metrics-driven Digital Marketing CV that passes ATS screening. Highlight ROAS, CAC, SEO growth, Meta/Google Ads, and conversion funnels.',
    heroSummary:
      'Marketing hiring managers reject "managed social media accounts" bullets instantly. High-converting marketing CVs lead with ROAS, pipeline attribution, traffic growth, and CTR.',
    avgAtsPassRate: '92% recruiter shortlist rate with funnel KPIs',
    topKeywords: [
      'SEO / SEM', 'Google Ads', 'Meta Ads Manager', 'ROAS & CAC', 'Google Analytics 4',
      'Conversion Rate Optimization', 'Content Strategy', 'Email Automation (Klaviyo/HubSpot)',
      'A/B Testing', 'Lead Generation', 'Copywriting', 'Paid Social Funnels',
    ],
    weakVsStrong: {
      weak: 'Managed Instagram and Facebook pages and ran paid ads for clients.',
      strong: 'Scaled Meta and Google Ads budgets to $25K/mo at 4.2x ROAS, lifting qualified inbound leads by 118% YoY in GA4.',
    },
    sampleJobTitle: 'Digital Marketing & Growth Manager',
    sampleJobDescription: `We are looking for a data-driven Digital Marketing Manager to lead paid acquisition and organic growth.
Responsibilities:
- Plan and optimize paid campaigns across Google Ads, Meta Ads Manager, and LinkedIn.
- Own technical SEO, landing page CRO (A/B testing), and lifecycle email flows in HubSpot/Klaviyo.
- Track CAC, LTV, ROAS, and attribution dashboards in Google Analytics 4 (GA4).
Requirements:
- 3+ years driving measurable pipeline or e-commerce revenue growth.`,
    sampleWeakCv: `Brian Kamau
brian.marketing@example.com

Summary:
Creative social media person who loves branding, posting content, and digital marketing.

Experience:
Social Media Executive - BrightBrand Agency (2022 - Present)
- Responsible for posting daily content on Instagram, TikTok, and LinkedIn.
- Helped run Facebook ads and wrote captions.
- Worked with designers to create graphics and checked analytics.

Marketing Intern - Urban Retail (2021 - 2022)
- Assisted with newsletter emails and blog posts.`,
    faqs: [
      {
        question: 'What numbers should every Digital Marketing resume include?',
        answer: 'Include ad spend managed, ROAS (Return on Ad Spend), CAC reduction, organic traffic growth %, email open/click rates, and conversion rate improvements.',
      },
      {
        question: 'Should I include campaign tools like GA4 and HubSpot?',
        answer: 'Yes—ATS filters frequently auto-reject candidates missing exact Martech stack terms such as GA4, Meta Ads Manager, SEMrush, Ahrefs, HubSpot, or Klaviyo.',
      },
    ],
  },
  {
    slug: 'project-manager',
    title: 'Project Manager & Operations',
    shortLabel: 'Project Manager',
    category: 'Operations & Leadership',
    seoTitle: 'Project Manager & Operations Resume ATS Scanner | CareerForge AI',
    metaDescription:
      'Optimize your Project Manager CV for PMP, Agile, Scrum, stakeholder alignment, and on-budget delivery metrics. Free ATS scan inside.',
    heroSummary:
      'Operations and PM recruiters scan for delivery methodologies (Agile/Waterfall), budget ownership, cross-functional team sizes, and schedule variance.',
    avgAtsPassRate: '90% ATS match rate with delivery & budget metrics',
    topKeywords: [
      'Agile / Scrum', 'Stakeholder Management', 'Risk Mitigation', 'Budget Ownership',
      'Jira / Asana', 'Cross-Functional Leadership', 'SOP Optimization', 'KPI Tracking',
      'Resource Allocation', 'Change Management', 'Sprint Planning', 'Vendor Management',
    ],
    weakVsStrong: {
      weak: 'Responsible for managing team projects and attending client meetings.',
      strong: 'Directed 14 cross-functional engineers and designers across $480K Agile deliverables in Jira, achieving 96% on-time milestone delivery.',
    },
    sampleJobTitle: 'Project & Operations Manager',
    sampleJobDescription: `Seeking an experienced Project Manager to oversee cross-functional initiatives and operational workflows.
Responsibilities:
- Lead sprint planning, risk mitigation, and stakeholder reporting across Engineering and Operations.
- Manage project budgets, resource allocation, and vendor timelines in Jira and Asana.
- Standardize SOPs to eliminate bottlenecks and improve on-time delivery KPIs.
Requirements:
- 3+ years leading Agile or hybrid projects; PMP or Scrum Master certification is a plus.`,
    sampleWeakCv: `Samuel Mwangi
sam.pm@example.com

Profile:
Organized project coordinator skilled in teamwork and meeting deadlines.

Experience:
Project Coordinator - Nexus Logistics (2021 - Present)
- Responsible for tracking tasks and updating project timelines.
- Helped organize meetings between clients and internal teams.
- Prepared weekly status reports for management.

Operations Assistant - Peak Supplies (2019 - 2021)
- Handled vendor invoices and inventory spreadsheets.`,
    faqs: [
      {
        question: 'How do I showcase leadership without sounding vague?',
        answer: 'State team headcount, project budget size, delivery cadence, and measurable efficiency gains (e.g., "Cut onboarding cycle time from 14 days to 5 days").',
      },
      {
        question: 'Are certifications like PMP or CSM required for ATS?',
        answer: 'Even if listed as preferred, spelling out both the acronym and full name ("Project Management Professional (PMP)" or "Agile Scrum") ensures every ATS query matches your resume.',
      },
    ],
  },
  {
    slug: 'accountant-finance',
    title: 'Accountant & Financial Analyst',
    shortLabel: 'Accountant & Finance',
    category: 'Finance & Accounting',
    seoTitle: 'Accountant & Financial Analyst ATS Resume Scanner | CareerForge AI',
    metaDescription:
      'Tailor your Accountant or Financial Analyst CV for GAAP/IFRS, month-end close, variance analysis, QuickBooks, SAP, and Excel modeling.',
    heroSummary:
      'Finance ATS systems reject resumes missing accounting standards (GAAP/IFRS), ERP platforms, and concrete close-cycle or cost-saving outcomes.',
    avgAtsPassRate: '93% shortlist improvement with close-cycle & ERP keywords',
    topKeywords: [
      'GAAP / IFRS', 'Month-End Close', 'Financial Modeling', 'Variance Analysis',
      'General Ledger Reconciliation', 'QuickBooks / Xero', 'SAP / NetSuite',
      'Accounts Payable / Receivable', 'Tax Compliance', 'Budget Forecasting',
      'Audit Preparation', 'Advanced Excel (Pivot/XLOOKUP)',
    ],
    weakVsStrong: {
      weak: 'Handled bookkeeping, invoices, and monthly financial reports.',
      strong: 'Executed month-end close and 3-statement variance analysis under IFRS in NetSuite, shortening close turnaround from 9 days to 4 days.',
    },
    sampleJobTitle: 'Senior Accountant & Financial Analyst',
    sampleJobDescription: `We are hiring an Accountant & Financial Analyst to own month-end close and FP&A reporting.
Responsibilities:
- Lead month-end and year-end close, general ledger reconciliations, and IFRS/GAAP compliance.
- Build dynamic budget vs. actual variance models in Excel and NetSuite/QuickBooks.
- Coordinate external audits, tax filings, and cash-flow forecasting for leadership.
Requirements:
- CPA / ACCA (or finalist) with 3+ years accounting and financial analysis experience.`,
    sampleWeakCv: `Esther Njeri
esther.finance@example.com

Summary:
Detail-oriented accountant with knowledge of bookkeeping, tax, and Excel.

Experience:
Accounts Assistant - Horizon Trading Ltd (2021 - Present)
- Responsible for entering invoices and reconciling bank statements.
- Helped prepare monthly reports and payroll.
- Assisted auditors with documents every year.

Education:
Bachelor of Commerce (Accounting) - 2020`,
    faqs: [
      {
        question: 'What technical terms do finance ATS scanners prioritize?',
        answer: 'Exact standards (IFRS, GAAP), ERP names (SAP, Oracle NetSuite, QuickBooks, Xero, Sage), and close/FP&A processes (GL reconciliation, AP/AR, EBITDA modeling, variance analysis).',
      },
      {
        question: 'How should I format CPA or ACCA credentials?',
        answer: 'Place your credential or stage right beside your name and in Certifications (e.g., "CPA (K) | ACCA Finalist") so recruiters spot compliance readiness in 3 seconds.',
      },
    ],
  },
  {
    slug: 'data-analyst',
    title: 'Data Analyst & Business Intelligence',
    shortLabel: 'Data Analyst & BI',
    category: 'Data & Analytics',
    seoTitle: 'Data Analyst & BI Resume ATS Optimizer | CareerForge AI',
    metaDescription:
      'Optimize your Data Analyst CV with SQL, Python, Power BI, Tableau, ETL pipelines, and business revenue impact metrics.',
    heroSummary:
      'Data hiring managers look past tool lists—they hire analysts who connect SQL/Python/BI dashboards directly to executive decisions and revenue or cost outcomes.',
    avgAtsPassRate: '92% ATS alignment with SQL + BI outcome bullets',
    topKeywords: [
      'SQL (PostgreSQL / BigQuery)', 'Python (Pandas / NumPy)', 'Power BI / Tableau',
      'ETL Pipelines', 'Data Modeling', 'A/B Experimentation', 'Cohort & Funnel Analysis',
      'KPI Dashboards', 'Data Cleaning', 'Looker Studio', 'Statistical Forecasting', 'Stakeholder Storytelling',
    ],
    weakVsStrong: {
      weak: 'Created Power BI dashboards and wrote SQL queries for business teams.',
      strong: 'Engineered automated BigQuery SQL pipelines and executive Power BI cohort dashboards, uncovering churn drivers that saved $140K annually.',
    },
    sampleJobTitle: 'Data Analyst & Business Intelligence Specialist',
    sampleJobDescription: `Seeking a Data Analyst to turn product and financial data into actionable executive insights.
Responsibilities:
- Write complex SQL queries (BigQuery/PostgreSQL) and Python scripts to clean and model multi-source datasets.
- Design self-serve KPI dashboards in Power BI or Tableau for Sales, Finance, and Product leaders.
- Run cohort retention, funnel drop-off, and A/B test analyses to guide growth strategy.
Requirements:
- 2+ years in Data Analytics / BI with strong SQL, Excel, and Power BI/Tableau fluency.`,
    sampleWeakCv: `Kevin Otieno
kevin.data@example.com

Summary:
Aspiring data analyst good with Excel, SQL, and charts.

Experience:
Reporting Analyst - FinServe Group (2022 - Present)
- Responsible for pulling weekly reports from the database.
- Made charts in Excel and Power BI for managers.
- Helped clean spreadsheet data for monthly meetings.

Education:
B.Sc. in Statistics (2021)`,
    faqs: [
      {
        question: 'How should Data Analysts structure their technical skills section?',
        answer: 'Split into Querying & Languages (SQL, Python, R), BI & Visualization (Power BI, Tableau, Looker), and Warehousing/Stats (BigQuery, Snowflake, A/B Testing).',
      },
      {
        question: 'Should I link a portfolio or GitHub on a Data Analyst CV?',
        answer: 'Yes. Include 1–2 clickable links to clean case studies or dashboards showing business questions answered, SQL/Python approach, and measurable impact.',
      },
    ],
  },
  {
    slug: 'sales-executive',
    title: 'Sales Executive & Account Manager',
    shortLabel: 'Sales & Account Mgr',
    category: 'Revenue & Sales',
    seoTitle: 'Sales Executive & Account Manager Resume Optimizer | CareerForge AI',
    metaDescription:
      'Get past ATS filters for B2B Sales, SDR, AE, and Account Management roles. Highlight quota attainment, ARR closed, pipeline generation, and CRM mastery.',
    heroSummary:
      'Sales CVs without quota attainment percentages, deal sizes, or ARR figures get skipped immediately. Recruiters want proof of pipeline discipline and closing velocity.',
    avgAtsPassRate: '95% recruiter response boost with quota & ARR metrics',
    topKeywords: [
      'Quota Attainment', 'B2B Consultative Selling', 'Pipeline Generation', 'Salesforce / HubSpot CRM',
      'ARR / MRR Growth', 'Cold Outreach', 'Contract Negotiation', 'Account Retention',
      'Upsell & Cross-Sell', 'MEDDIC / SPIN Selling', 'Executive Demos', 'Forecasting',
    ],
    weakVsStrong: {
      weak: 'Sold software to business clients and kept good relationships with accounts.',
      strong: 'Exceeded annual B2B SaaS quota at 124% attainment ($620K new ARR) across 35 mid-market accounts using MEDDIC in Salesforce.',
    },
    sampleJobTitle: 'B2B Account Executive / Sales Manager',
    sampleJobDescription: `Looking for a quota-crushing Account Executive to drive net-new B2B revenue and account expansion.
Responsibilities:
- Own full-cycle sales from outbound prospecting and discovery demos to contract negotiation and close.
- Consistently achieve quarterly ARR targets while maintaining clean pipeline forecasting in Salesforce/HubSpot.
- Partner with Customer Success to drive renewals, upsells, and 110%+ net dollar retention.
Requirements:
- 2+ years B2B closing or Account Management experience with documented quota attainment.`,
    sampleWeakCv: `Lilian Chebet
lilian.sales@example.com

Summary:
Energetic salesperson who enjoys talking to clients and closing deals.

Experience:
Sales Representative - CloudBiz Africa (2021 - Present)
- Responsible for calling new clients and pitching company services.
- Managed existing customer accounts and answered pricing questions.
- Updated CRM records after client meetings.`,
    faqs: [
      {
        question: 'What if I exceeded targets without a formal ARR number?',
        answer: 'Use percentage over target (e.g., "118% of quarterly sales target"), total deals closed per quarter, average deal size, or ranking within your team (e.g., "#2 of 18 reps").',
      },
      {
        question: 'Should I mention sales methodologies like MEDDIC or SPIN?',
        answer: 'Yes—enterprise sales teams explicitly filter ATS queues for MEDDIC, Challenger, SPIN, and CRM platforms like Salesforce and HubSpot.',
      },
    ],
  },
  {
    slug: 'ui-ux-designer',
    title: 'UI/UX & Graphic Designer',
    shortLabel: 'UI/UX Designer',
    category: 'Design & Product',
    seoTitle: 'UI/UX & Product Designer ATS Resume Scanner | CareerForge AI',
    metaDescription:
      'Make your UI/UX or Graphic Design CV ATS-readable while proving conversion and usability impact. Match Figma, Design Systems, and UX Research keywords.',
    heroSummary:
      'Designers often fail ATS screening by exporting visual Canva/Figma PDFs with unselectable text. Pair an ATS-clean CV with UX metrics like task completion and conversion lift.',
    avgAtsPassRate: '89% ATS parse recovery vs graphic-heavy PDFs',
    topKeywords: [
      'Figma', 'Design Systems', 'User Research & Usability Testing', 'Wireframing & Prototyping',
      'Information Architecture', 'WCAG Accessibility', 'Interaction Design',
      'Conversion Optimization', 'Responsive Web / Mobile UI', 'Adobe Creative Suite',
      'Cross-Functional Handoff', 'Design Tokens',
    ],
    weakVsStrong: {
      weak: 'Designed mobile app screens in Figma and made brand graphics.',
      strong: 'Redesigned checkout UX and Figma component library across web/iOS, lifting onboarding completion by 31% and cutting engineering handoff time by 40%.',
    },
    sampleJobTitle: 'Product UI/UX Designer',
    sampleJobDescription: `Hiring a Product UI/UX Designer to craft intuitive SaaS workflows and scalable design systems.
Responsibilities:
- Lead end-to-end UX research, user flows, wireframes, and interactive Figma prototypes.
- Maintain our multi-product Figma Design System with WCAG AA accessibility standards.
- Partner closely with Product Managers and Frontend Engineers during sprint delivery.
Requirements:
- Portfolio demonstrating shipped web/mobile products and measurable usability or conversion impact.`,
    sampleWeakCv: `Toby Adebayo
toby.design@example.com

Summary:
Passionate designer who creates clean UI screens and logos.

Experience:
Graphic & UI Designer - PixelCraft Studio (2022 - Present)
- Responsible for designing app screens and website mockups in Figma.
- Created social media banners and brochures in Photoshop.
- Worked with developers to explain design layouts.`,
    faqs: [
      {
        question: 'Why do designer resumes often score low on ATS scanners?',
        answer: 'Visual multi-column layouts, icons replacing text, and exported vector PDFs frequently break text extraction. Submit a clean single-column ATS resume while linking to your visual portfolio.',
      },
      {
        question: 'How do UX designers quantify design work?',
        answer: 'Reference usability test success rates, checkout/signup conversion lift, support ticket reductions, or design-system adoption speed across engineering squads.',
      },
    ],
  },
  {
    slug: 'human-resources',
    title: 'Human Resources & Recruiter',
    shortLabel: 'HR & Recruiter',
    category: 'People & Talent',
    seoTitle: 'Human Resources & Talent Recruiter ATS Resume Scanner | CareerForge AI',
    metaDescription:
      'Optimize your HR Generalist or Technical Recruiter CV for Workday, Greenhouse, time-to-hire metrics, employee relations, and compliance.',
    heroSummary:
      'HR leaders screen People & Talent candidates for concrete hiring funnel metrics (time-to-fill, offer acceptance rate), HRIS fluency, and labor compliance expertise.',
    avgAtsPassRate: '91% ATS match with HRIS & hiring velocity metrics',
    topKeywords: [
      'Full-Cycle Recruiting', 'HRIS (Workday / BambooHR)', 'Applicant Tracking Systems (Greenhouse)',
      'Time-to-Fill Reduction', 'Employee Relations', 'Onboarding & Retention',
      'Performance Management', 'Compensation & Benefits', 'Labor Law Compliance',
      'Employer Branding', 'Diversity Sourcing', 'Policy Administration',
    ],
    weakVsStrong: {
      weak: 'Handled hiring, interviews, and employee onboarding for the company.',
      strong: 'Led full-cycle recruiting across 42 technical and commercial hires in Greenhouse, cutting average time-to-fill by 28% with a 92% offer acceptance rate.',
    },
    sampleJobTitle: 'HR Generalist & Talent Acquisition Partner',
    sampleJobDescription: `Seeking an HR & Talent Partner to scale high-performing teams and streamline people operations.
Responsibilities:
- Manage full-cycle recruiting in Greenhouse/Lever from sourcing and structured interviews to offer closing.
- Administer HRIS records (BambooHR/Workday), onboarding workflows, and performance review cycles.
- Advise managers on employee relations, retention programs, and local labor law compliance.`,
    sampleWeakCv: `Miriam Hassan
miriam.hr@example.com

Objective:
HR professional looking to join a growing company to help with hiring and staff welfare.

Experience:
HR Officer - EastCoast Enterprises (2021 - Present)
- Responsible for posting job ads and scheduling interviews.
- Helped onboard new staff and kept employee files updated.
- Handled leave requests and staff queries.`,
    faqs: [
      {
        question: 'What numbers stand out on an HR or Recruiter resume?',
        answer: 'Total hires closed per quarter/year, reduction in time-to-hire, offer acceptance rate, 90-day new-hire retention rate, and headcount supported.',
      },
      {
        question: 'Which HR software names should be included?',
        answer: 'Include the exact ATS and HRIS systems you have used—such as Greenhouse, Lever, Workday, BambooHR, LinkedIn Recruiter, or Rippling.',
      },
    ],
  },
  {
    slug: 'executive-assistant',
    title: 'Executive Assistant & Admin',
    shortLabel: 'Executive Assistant',
    category: 'Administration & Support',
    seoTitle: 'Executive Assistant & Admin Resume ATS Optimizer | CareerForge AI',
    metaDescription:
      'Upgrade your Executive Assistant or Office Admin CV for C-suite calendar management, board prep, travel logistics, and expense reporting.',
    heroSummary:
      'C-suite Executive Assistants are selected for discretion, multi-timezone scheduling precision, board deck preparation, and proactive operational ownership.',
    avgAtsPassRate: '90% executive shortlist rate with C-suite & ops metrics',
    topKeywords: [
      'C-Suite Calendar Management', 'Board Meeting Preparation', 'International Travel Logistics',
      'Expense Reconciliation', 'Executive Communications', 'Confidentiality & Discretion',
      'Google Workspace / Microsoft 365', 'Notion / Slack / Asana', 'Vendor Coordination',
      'Event Planning', 'Gatekeeping & Prioritization', 'Minutes & Action Tracking',
    ],
    weakVsStrong: {
      weak: 'Managed the CEO calendar, booked flights, and organized office meetings.',
      strong: 'Managed complex multi-timezone calendars and international travel for 3 C-suite executives, reclaiming 10+ leadership hours weekly and coordinating quarterly board packets.',
    },
    sampleJobTitle: 'Executive Assistant to CEO & Leadership Team',
    sampleJobDescription: `Seeking a proactive Executive Assistant to support our CEO and Executive Leadership Team.
Responsibilities:
- Own complex multi-timezone calendar orchestration, inbox triage, and global travel itineraries.
- Prepare board meeting decks, take executive minutes, and drive follow-ups in Notion and Asana.
- Reconcile corporate expenses, coordinate offsites, and manage confidential stakeholder communications.`,
    sampleWeakCv: `Beatrice Mensah
beatrice.ea@example.com

Summary:
Reliable and organized executive assistant with strong typing and office skills.

Experience:
Admin & PA - Zenith Holdings (2020 - Present)
- Responsible for answering calls and scheduling meetings for the director.
- Booked hotels and flights for staff trips.
- Typed letters and managed office stationery.`,
    faqs: [
      {
        question: 'How do Executive Assistants quantify administrative work?',
        answer: 'Highlight the number of executives supported, budget/expense volume managed, hours saved weekly via inbox/calendar triage, and scale of offsites or board meetings coordinated.',
      },
      {
        question: 'What tools do remote EA roles screen for?',
        answer: 'Google Workspace, Microsoft 365, Calendly, Notion, Slack, Zoom, Expensify/Brex, and travel portals.',
      },
    ],
  },
  {
    slug: 'entry-level-graduate',
    title: 'Fresh Graduate & Entry-Level CV',
    shortLabel: 'Fresh Graduate CV',
    category: 'Early Career',
    seoTitle: 'Fresh Graduate & Entry-Level CV ATS Scanner | CareerForge AI',
    metaDescription:
      'Turn internships, university projects, and volunteer leadership into an ATS-winning Fresh Graduate CV that lands interviews without years of experience.',
    heroSummary:
      'Graduates fail ATS filters because they leave out transferable coursework, capstone projects, internships, and measurable student leadership achievements.',
    avgAtsPassRate: '87% callback boost for entry-level & graduate applicants',
    topKeywords: [
      'Capstone & Academic Projects', 'Internship Experience', 'Cross-Functional Teamwork',
      'Research & Data Analysis', 'Client / Stakeholder Communication', 'Process Improvement',
      'Microsoft Excel / Google Workspace', 'Presentation & Reporting', 'Problem Solving',
      'Leadership & Volunteering', 'Fast Onboarding', 'Relevant Coursework',
    ],
    weakVsStrong: {
      weak: 'Recent graduate looking for an entry-level job to learn and gain experience.',
      strong: 'B.Sc. Economics graduate with internship experience automating weekly Excel sales trackers, cutting reporting prep by 4 hours weekly across a 6-person team.',
    },
    sampleJobTitle: 'Junior Business & Operations Associate (Entry-Level)',
    sampleJobDescription: `We welcome ambitious Fresh Graduates for our Junior Business & Operations Associate program.
Responsibilities:
- Support daily operational reporting, spreadsheet modeling, and client onboarding tasks.
- Analyze workflow bottlenecks and assist senior managers with research and presentation decks.
- Communicate clearly across internal teams and document standard operating procedures.
Requirements:
- Bachelor's degree in Business, Economics, STEM, or related field; internship or campus project experience.`,
    sampleWeakCv: `Josephine Karanja
josephine.grad@example.com

Career Objective:
A motivated fresh graduate seeking an entry-level opportunity to utilize my skills and grow professionally in a reputable organization.

Education:
B.A. in Business Studies - State University (2025)

Experience:
Attachment Student - County Trade Office (3 months, 2024)
- Helped staff with filing and data entry.
- Attended meetings and learned office procedures.

Skills:
Teamwork, Communication, Microsoft Word, Hardworking`,
    faqs: [
      {
        question: 'How can a fresh graduate beat ATS filters with minimal work history?',
        answer: 'Treat university capstone projects, attachments, internships, and student club leadership like real work entries—starting every bullet with an action verb and measurable outcome.',
      },
      {
        question: 'Should I keep "References available upon request" on my graduate CV?',
        answer: 'No. That line wastes valuable space and adds zero ATS keywords. Use that space for technical tools, certifications, or concrete project metrics.',
      },
    ],
  },
];

export function getRoleBySlug(slug?: string): RoleSeoProfile | undefined {
  if (!slug) return undefined;
  return ROLE_PROFILES.find((r) => r.slug === slug);
}

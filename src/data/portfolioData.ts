export interface SkillCategory {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
}

export interface SqlExample {
  id: string;
  title: string;
  purpose: string;
  concepts: string[];
  query: string;
}

export interface SchemaTableSummary {
  name: string;
  role: string;
  keys: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  technologies: string[];
  summary: string;
  overview: string;
  keyContributions: string[];
  businessQuestions: string[];
  analysisMethodology: string[];
  keyLearnings: string[];
  schemaTitle: string;
  schemaSummary: string;
  schemaTables: SchemaTableSummary[];
  sqlExamples: SqlExample[];
  galleryTitle: string;
  galleryNote: string;
  repoUrl: string;
  videoUrl?: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  focus: string;
}

export interface AchievementItem {
  id: string;
  award: string;
  event: string;
  date: string;
  description: string;
  host: string;
}

export interface RoleFocusProfile {
  id: string;
  label: string;
  headline: string;
  summary: string;
  coreTools: string[];
  skillCategoryIds: string[];
  projectIds: string[];
}

export interface ProfileInfo {
  brandName: string;
  fullName: string;
  tagline: string;
  title: string;
  intro: string;
  location: string;
  email: string;
  linkedin: string;
  github: string;
  targetRoles: string[];
  education: {
    degree: string;
    college: string;
    university: string;
    period: string;
    cgpa: string;
    location: string;
  };
  aboutText: string;
}

export const PROFILE_INFO: ProfileInfo = {
  brandName: 'ANTONY ALBERT SELVAM',
  fullName: 'Antony Albert Selvam',
  tagline: 'Turning Data into Meaningful Insights.',
  title: 'Data Analyst · MIS Analyst · Power BI Developer · SQL Developer · Business Analyst',
  intro:
    'I transform raw operational data into clear business insights through SQL, relational database modeling, Excel, and interactive Power BI dashboards. Trained across Data Analytics, MIS reporting, Power BI development, SQL querying, and Business Analysis to support confident, data-driven decisions.',
  location: 'Chennai, Tamil Nadu, India',
  email: 'antonyalbert770@gmail.com',
  linkedin: 'https://www.linkedin.com/in/antonyalbertselvam7/',
  github: 'https://github.com/Anto-143',
  targetRoles: [
    'Data Analyst',
    'MIS Analyst',
    'Power BI Developer',
    'SQL Developer',
    'Business Analyst',
    'Reporting Analyst',
    'SQL Analyst',
    'Data Operations Analyst',
  ],
  education: {
    degree: 'Bachelor of Computer Science',
    college: 'Tagore College of Arts and Science',
    university: 'University of Madras',
    period: 'June 2023 – May 2026',
    cgpa: '7.3',
    location: 'Chennai, Tamil Nadu, India',
  },
  aboutText:
    'I am a Computer Science graduate prepared for entry-level roles across Data Analytics, MIS Reporting, Power BI Development, SQL Development, and Business Analysis. Through academic and hands-on projects, I have developed practical skills in relational database design, complex SQL querying, MySQL, Microsoft Excel, Power BI, and DAX. My work spans data cleaning, validation, KPI tracking, business requirement analysis, and interactive dashboard reporting to help teams turn raw records into actionable decisions.',
};

export const ROLE_PROFILES: RoleFocusProfile[] = [
  {
    id: 'all',
    label: 'All Roles',
    headline: 'Versatile Entry-Level Analytics & BI Specialist',
    summary:
      'Equipped for Data Analyst, MIS Analyst, Power BI Developer, SQL Developer, and Business Analyst roles—bridging clean relational data with executive-ready reporting.',
    coreTools: ['SQL & MySQL', 'Power BI & DAX', 'Microsoft Excel', 'KPI Reporting', 'EDA & Validation'],
    skillCategoryIds: ['sql-databases', 'power-bi', 'excel', 'data-analytics', 'statistics', 'python-viz'],
    projectIds: ['food-delivery-analytics', 'smart-drone-delivery'],
  },
  {
    id: 'data-analyst',
    label: 'Data Analyst',
    headline: 'Exploratory Analysis, Cleaning & Quantitative Insights',
    summary:
      'Skilled in end-to-end exploratory data analysis (EDA), data quality checks, descriptive statistics, SQL extraction, and visual storytelling to uncover trends and anomalies.',
    coreTools: ['SQL', 'Power BI', 'Excel', 'Python (Basic)', 'Statistics'],
    skillCategoryIds: ['data-analytics', 'sql-databases', 'statistics', 'power-bi', 'python-viz'],
    projectIds: ['food-delivery-analytics', 'smart-drone-delivery'],
  },
  {
    id: 'mis-analyst',
    label: 'MIS Analyst',
    headline: 'Structured Management Reporting & Spreadsheet Automation',
    summary:
      'Experienced in building recurring operational trackers, KPI scorecards, Pivot Tables, Power Pivot, VLOOKUP/XLOOKUP workflows, and standardized data validation checks.',
    coreTools: ['Microsoft Excel', 'Power Pivot', 'KPI Reporting', 'SQL', 'Power BI'],
    skillCategoryIds: ['excel', 'power-bi', 'data-analytics', 'sql-databases'],
    projectIds: ['food-delivery-analytics', 'smart-drone-delivery'],
  },
  {
    id: 'power-bi-developer',
    label: 'Power BI Developer',
    headline: 'Star Schema Modeling, DAX Measures & Interactive Dashboards',
    summary:
      'Focused on Power Query ETL shaping, star-schema relational modeling, reusable DAX calculations, Row-Level Security concepts, and clean executive dashboards.',
    coreTools: ['Power BI Desktop', 'DAX', 'Power Query', 'Star Schema', 'Power BI Service'],
    skillCategoryIds: ['power-bi', 'sql-databases', 'data-analytics'],
    projectIds: ['food-delivery-analytics'],
  },
  {
    id: 'sql-developer',
    label: 'SQL Developer',
    headline: 'Normalized Relational Schemas & Analytical Querying',
    summary:
      'Hands-on experience designing multi-table MySQL schemas (6 to 16 tables) with PK/FK integrity and writing 35+ queries using JOINs, CTEs, subqueries, window functions, and stored procedures.',
    coreTools: ['MySQL', 'CTEs & Window Functions', 'JOINs & Subqueries', 'Stored Procedures', 'Normalization'],
    skillCategoryIds: ['sql-databases', 'data-analytics'],
    projectIds: ['smart-drone-delivery', 'food-delivery-analytics'],
  },
  {
    id: 'business-analyst',
    label: 'Business Analyst',
    headline: 'Translating Business Questions into Actionable Metrics',
    summary:
      'Bridges business objectives and data systems by defining stakeholder questions, tracking cancellation rates and operational bottlenecks, and summarizing findings for decision-makers.',
    coreTools: ['Business Insights', 'KPI Definition', 'Trend Analysis', 'Power BI', 'Excel & SQL'],
    skillCategoryIds: ['data-analytics', 'power-bi', 'excel', 'statistics'],
    projectIds: ['food-delivery-analytics', 'smart-drone-delivery'],
  },
];

export const HERO_HIGHLIGHTS = [
  {
    label: 'Academic Background',
    value: 'B.Sc. Computer Science',
    detail: '2026 Graduate · CGPA 7.3',
  },
  {
    label: 'Database Engineering',
    value: 'SQL & MySQL',
    detail: 'Relational Modeling · CTEs & Windows',
  },
  {
    label: 'BI & Reporting',
    value: 'Power BI, DAX & Excel',
    detail: 'Star Schema · MIS & KPI Dashboards',
  },
  {
    label: 'Open Target Roles',
    value: 'Data · MIS · BI · SQL · BA',
    detail: 'Data, MIS, Power BI, SQL & Business Analyst',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'sql-databases',
    title: 'SQL and Databases',
    subtitle: 'Querying, relational modeling, and data integrity',
    items: [
      'MySQL',
      'SELECT, WHERE',
      'GROUP BY, HAVING',
      'JOINs',
      'Subqueries',
      'CTEs',
      'Window Functions',
      'CASE Statements',
      'Aggregate Functions',
      'Stored Procedures',
      'Relational Data Modeling',
      'Primary and Foreign Keys',
      'Normalization',
    ],
  },
  {
    id: 'power-bi',
    title: 'Power BI and Visualization',
    subtitle: 'Semantic modeling, DAX measures, and executive reporting',
    items: [
      'Power BI Desktop',
      'Power BI Service',
      'Power Query',
      'DAX',
      'Data Modeling',
      'Star Schema',
      'KPI Reporting',
      'Interactive Dashboards',
      'Row-Level Security',
      'Data Visualization',
    ],
  },
  {
    id: 'excel',
    title: 'Microsoft Excel',
    subtitle: 'Spreadsheet modeling, lookups, and data hygiene',
    items: [
      'Pivot Tables',
      'Power Pivot',
      'VLOOKUP',
      'XLOOKUP',
      'IF',
      'COUNTIF',
      'SUMIF',
      'Data Cleaning',
      'Data Validation',
    ],
  },
  {
    id: 'python-viz',
    title: 'Python and Visualization Tools',
    subtitle: 'Foundational familiarity for tabular exploration and BI',
    items: [
      'Python (Basic Knowledge)',
      'NumPy (Basic Knowledge)',
      'Pandas (Basic Knowledge)',
      'Tableau (Basic Knowledge)',
    ],
  },
  {
    id: 'data-analytics',
    title: 'Data Analytics',
    subtitle: 'End-to-end analytical preparation and decision support',
    items: [
      'Data Cleaning',
      'Data Validation',
      'Data Quality Checks',
      'Exploratory Data Analysis',
      'Trend Analysis',
      'ETL',
      'Business Analysis',
      'Business Insights',
      'Report Preparation',
    ],
  },
  {
    id: 'statistics',
    title: 'Statistics',
    subtitle: 'Quantitative summaries and relationship analysis',
    items: [
      'Mean',
      'Median',
      'Mode',
      'Variance',
      'Correlation',
      'Linear Regression',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'food-delivery-analytics',
    title: 'Food Delivery Analytics Dashboard',
    category: 'End-to-End BI & Relational Database',
    technologies: ['MySQL', 'SQL', 'Power BI', 'DAX'],
    summary:
      'Developed an end-to-end reporting solution using MySQL and Power BI to analyze orders, customers, restaurants, and payments data.',
    overview:
      'Designed and connected a six-table relational MySQL schema directly to Power BI Desktop to evaluate order lifecycle behavior, payment reliability, restaurant revenue concentration, and delivery trends through structured KPI cards and DAX measures.',
    keyContributions: [
      'Designed a six-table relational database.',
      'Created relationships using primary and foreign keys.',
      'Analyzed order status, payments, revenue, and delivery trends.',
      'Developed interactive Power BI dashboards.',
      'Created KPI cards and DAX measures.',
      'Analyzed revenue, order count, and cancellation rate.',
    ],
    businessQuestions: [
      'How do completed orders compare against cancelled orders across time periods and payment methods?',
      'Which restaurant partners and cuisine segments generate the largest share of order volume and net revenue?',
      'What payment statuses or checkout stages correlate with incomplete or failed transactions?',
      'How do customer repeat order patterns vary across order timestamps and delivery zones?',
    ],
    analysisMethodology: [
      'Normalized raw operational entities into six linked MySQL tables with enforced primary and foreign key constraints.',
      'Validated record integrity with SQL checks for orphaned keys, null payment amounts, and inconsistent order statuses.',
      'Connected MySQL tables to Power BI, shaped fields in Power Query, and organized a clean analytical model.',
      'Authored reusable DAX measures for Total Revenue, Total Orders, Completed Orders, and Cancellation Rate (%).',
    ],
    keyLearnings: [
      'Structuring clean primary-foreign key relationships in MySQL simplifies Power BI model cardinality and reduces DAX filter ambiguity.',
      'Separating explicit base measures (Order Count, Cancelled Orders) makes KPI ratios like Cancellation Rate transparent and easy to audit.',
      'Consistent date and status formatting during SQL/Power Query preparation prevents broken visual slicers.',
    ],
    schemaTitle: 'Six-Table Relational Database Structure',
    schemaSummary:
      'Relational MySQL schema linking customers, restaurants, menu items, orders, order items, and payments with referential integrity.',
    schemaTables: [
      { name: 'customers', role: 'Customer profiles & city segments', keys: 'PK: customer_id' },
      { name: 'restaurants', role: 'Partner restaurants & cuisine types', keys: 'PK: restaurant_id' },
      { name: 'menu_items', role: 'Dish catalog & unit pricing', keys: 'PK: item_id · FK: restaurant_id' },
      { name: 'orders', role: 'Order timestamps, totals & statuses', keys: 'PK: order_id · FK: customer_id, restaurant_id' },
      { name: 'order_items', role: 'Line-item quantities per order', keys: 'PK: order_item_id · FK: order_id, item_id' },
      { name: 'payments', role: 'Payment methods, amounts & status', keys: 'PK: payment_id · FK: order_id' },
    ],
    sqlExamples: [
      {
        id: 'fd-kpi-summary',
        title: 'Order Volume, Revenue & Cancellation Rate Summary',
        purpose: 'Aggregate monthly order totals, completed revenue, and cancellation rate using conditional aggregation.',
        concepts: ['JOIN', 'CASE Statements', 'Aggregate Functions', 'GROUP BY'],
        query: `SELECT
  DATE_FORMAT(o.order_date, '%Y-%m') AS order_month,
  COUNT(o.order_id) AS total_orders,
  SUM(CASE WHEN o.order_status = 'Delivered' THEN 1 ELSE 0 END) AS delivered_orders,
  SUM(CASE WHEN o.order_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_orders,
  ROUND(
    100.0 * SUM(CASE WHEN o.order_status = 'Cancelled' THEN 1 ELSE 0 END) / COUNT(o.order_id),
    2
  ) AS cancellation_rate_pct,
  COALESCE(SUM(CASE WHEN p.payment_status = 'Paid' THEN p.amount ELSE 0 END), 0) AS realized_revenue
FROM orders o
LEFT JOIN payments p ON o.order_id = p.order_id
GROUP BY DATE_FORMAT(o.order_date, '%Y-%m')
ORDER BY order_month;`,
      },
      {
        id: 'fd-restaurant-ranking',
        title: 'Restaurant Revenue Ranking by Cuisine',
        purpose: 'Rank restaurants within each cuisine category by completed order revenue.',
        concepts: ['CTEs', 'JOINs', 'Window Functions', 'HAVING'],
        query: `WITH restaurant_revenue AS (
  SELECT
    r.restaurant_id,
    r.restaurant_name,
    r.cuisine_type,
    COUNT(o.order_id) AS completed_orders,
    SUM(p.amount) AS total_revenue
  FROM restaurants r
  INNER JOIN orders o ON r.restaurant_id = o.restaurant_id
  INNER JOIN payments p ON o.order_id = p.order_id
  WHERE o.order_status = 'Delivered'
    AND p.payment_status = 'Paid'
  GROUP BY r.restaurant_id, r.restaurant_name, r.cuisine_type
  HAVING COUNT(o.order_id) >= 1
)
SELECT
  cuisine_type,
  restaurant_name,
  completed_orders,
  total_revenue,
  DENSE_RANK() OVER (PARTITION BY cuisine_type ORDER BY total_revenue DESC) AS cuisine_rank
FROM restaurant_revenue
ORDER BY cuisine_type, cuisine_rank;`,
      },
    ],
    galleryTitle: 'Dashboard Screenshots & Schema Visuals',
    galleryNote:
      'Upload actual Power BI dashboard exports or MySQL Workbench ER diagrams below to display them in this gallery.',
    repoUrl: 'https://github.com/Anto-143',
  },
  {
    id: 'smart-drone-delivery',
    title: 'Smart Drone Delivery Analytics',
    category: 'Relational SQL & Operational Analysis',
    technologies: ['MySQL', 'SQL'],
    summary:
      'Analyzed a 16-table relational MySQL database to evaluate delivery operations, resource utilization, and operational performance.',
    overview:
      'Conducted a comprehensive SQL-based operational study across a normalized 16-table MySQL database covering drone fleets, battery health, hub dispatch, weather logs, flight telemetry, and delivery fulfillment.',
    keyContributions: [
      'Analyzed a 16-table relational database.',
      'Wrote 35+ SQL queries.',
      'Used JOINs, CTEs, subqueries, aggregate functions, CASE statements, and window functions.',
      'Identified delivery patterns, operational bottlenecks, and trends.',
      'Applied database normalization and relational modeling.',
      'Used primary keys, foreign keys, and constraints to maintain data integrity.',
    ],
    businessQuestions: [
      'Which dispatch hubs experience recurring turnaround delays or queue bottlenecks during peak delivery windows?',
      'How is flight utilization distributed across drone models, battery cycles, and maintenance schedules?',
      'Which route segments or payload weight tiers show higher incidence of delayed or aborted deliveries?',
      'Are there referential integrity gaps or anomalous telemetry timestamps across operational tables?',
    ],
    analysisMethodology: [
      'Mapped entity relationships across 16 normalized tables grouped into Fleet, Dispatch, Order Fulfillment, and Maintenance domains.',
      'Enforced data integrity rules using primary keys, foreign keys, NOT NULL, and CHECK constraints.',
      'Authored 35+ progressive analytical queries combining multi-table JOINs, CTEs, correlated subqueries, CASE bucketing, and window functions.',
      'Segmented delivery durations and hub utilization to isolate operational bottlenecks without relying on superficial summary averages.',
    ],
    keyLearnings: [
      'Breaking complex operational questions into multi-step CTEs keeps 16-table SQL queries readable, modular, and easy to validate.',
      'Window functions such as LAG() and ROW_NUMBER() are essential for spotting sequential turnaround delays between consecutive drone dispatches.',
      'Strict foreign key and domain constraints prevent silent aggregation errors across maintenance and flight logs.',
    ],
    schemaTitle: '16-Table Normalized MySQL Architecture',
    schemaSummary:
      'Multi-domain relational architecture spanning hub infrastructure, fleet assets, delivery missions, and operational telemetry.',
    schemaTables: [
      { name: 'hubs & zones & weather_logs', role: 'Regional dispatch centers, service zones & conditions', keys: 'PK: hub_id, zone_id · FK: hub_id' },
      { name: 'drones & drone_models & batteries', role: 'Fleet specifications, battery cycles & assignments', keys: 'PK: drone_id, model_id · FK: hub_id' },
      { name: 'customers & orders & packages', role: 'Customer requests, payload weights & priorities', keys: 'PK: order_id, package_id · FK: customer_id' },
      { name: 'flights & flight_routes & waypoints', role: 'Flight legs, route distances & transit durations', keys: 'PK: flight_id, route_id · FK: drone_id, hub_id' },
      { name: 'maintenance_logs & incidents', role: 'Scheduled servicing, fault codes & downtime', keys: 'PK: log_id, incident_id · FK: drone_id' },
      { name: 'operators & shift_schedules', role: 'Ground controller assignments & shift coverage', keys: 'PK: operator_id, shift_id · FK: hub_id' },
    ],
    sqlExamples: [
      {
        id: 'drone-bottleneck-cte',
        title: 'Hub Turnaround & Delay Classification Analysis',
        purpose: 'Evaluate hub dispatch volume, average transit duration, and delay tiers using CTEs and CASE logic.',
        concepts: ['CTEs', 'Multi-Table JOINs', 'CASE Statements', 'Aggregate Functions'],
        query: `WITH flight_metrics AS (
  SELECT
    h.hub_id,
    h.hub_name,
    f.flight_id,
    TIMESTAMPDIFF(MINUTE, f.scheduled_departure, f.actual_departure) AS dispatch_delay_mins,
    TIMESTAMPDIFF(MINUTE, f.actual_departure, f.actual_arrival) AS flight_duration_mins,
    CASE
      WHEN TIMESTAMPDIFF(MINUTE, f.scheduled_departure, f.actual_departure) > 15 THEN 'High Delay'
      WHEN TIMESTAMPDIFF(MINUTE, f.scheduled_departure, f.actual_departure) > 5 THEN 'Moderate Delay'
      ELSE 'On Time'
    END AS dispatch_tier
  FROM flights f
  INNER JOIN hubs h ON f.origin_hub_id = h.hub_id
)
SELECT
  hub_name,
  COUNT(flight_id) AS total_flights,
  ROUND(AVG(dispatch_delay_mins), 1) AS avg_dispatch_delay_mins,
  ROUND(AVG(flight_duration_mins), 1) AS avg_flight_duration_mins,
  SUM(CASE WHEN dispatch_tier = 'High Delay' THEN 1 ELSE 0 END) AS high_delay_flights
FROM flight_metrics
GROUP BY hub_id, hub_name
ORDER BY avg_dispatch_delay_mins DESC;`,
      },
      {
        id: 'drone-utilization-window',
        title: 'Drone Fleet Utilization & Turnaround Gap Window Analysis',
        purpose: 'Compare consecutive flights per drone using LAG() and rank fleet utilization within each hub.',
        concepts: ['Window Functions (LAG, RANK)', 'Subqueries', 'JOINs'],
        query: `WITH drone_turnaround AS (
  SELECT
    d.drone_id,
    d.hub_id,
    dm.model_name,
    f.flight_id,
    f.actual_departure,
    LAG(f.actual_arrival) OVER (
      PARTITION BY d.drone_id
      ORDER BY f.actual_departure
    ) AS previous_arrival
  FROM drones d
  INNER JOIN drone_models dm ON d.model_id = dm.model_id
  INNER JOIN flights f ON d.drone_id = f.drone_id
)
SELECT
  hub_id,
  drone_id,
  model_name,
  COUNT(flight_id) AS completed_flights,
  ROUND(AVG(TIMESTAMPDIFF(MINUTE, previous_arrival, actual_departure)), 1) AS avg_turnaround_mins,
  RANK() OVER (PARTITION BY hub_id ORDER BY COUNT(flight_id) DESC) AS hub_utilization_rank
FROM drone_turnaround
GROUP BY hub_id, drone_id, model_name
ORDER BY hub_id, hub_utilization_rank;`,
      },
    ],
    galleryTitle: 'Architecture Diagrams & Query Outputs',
    galleryNote:
      'Upload actual ER diagrams or MySQL query output screenshots below to attach visual evidence.',
    repoUrl: 'https://github.com/Anto-143',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'cert-python-pandas',
    title: 'Data Analysis with Python and Pandas',
    issuer: 'LinkedIn Learning',
    date: 'November 2026',
    focus: 'Tabular data manipulation, DataFrames, and foundational exploratory analysis in Python.',
  },
  {
    id: 'cert-sql-business',
    title: 'SQL for Data Analysis: Solve Business Problems',
    issuer: 'LinkedIn Learning',
    date: 'November 2026',
    focus: 'Translating business questions into structured SQL aggregations, joins, and analytical queries.',
  },
  {
    id: 'cert-learning-da-1',
    title: 'Learning Data Analytics: 1 Foundations',
    issuer: 'LinkedIn Learning',
    date: 'November 2026',
    focus: 'Data analytics lifecycle, cleaning standards, stakeholder reporting, and analytical reasoning.',
  },
  {
    id: 'cert-tata-forage',
    title: 'Tata – Data Visualisation: Empowering Business with Effective Insights',
    issuer: 'Forage',
    date: 'September 2026',
    focus: 'Framing executive business questions and designing clear, decision-oriented visual reports.',
  },
  {
    id: 'cert-deloitte-forage',
    title: 'Deloitte Australia – Data Analytics Job Simulation',
    issuer: 'Forage',
    date: 'September 2026',
    focus: 'Practical data analysis, forensic/quality review, and structured insight communication.',
  },
  {
    id: 'cert-besant',
    title: 'Data Analytics Certification',
    issuer: 'Besant Technologies',
    date: 'June 2026',
    focus: 'Comprehensive training across SQL, Microsoft Excel, Power BI, and core analytics workflows.',
  },
  {
    id: 'cert-ict-academy',
    title: 'Data Analytics Trainee',
    issuer: 'ICT Academy',
    date: 'July 2025',
    focus: 'Foundational data handling, structured querying, and analytical reporting practice.',
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'bitsync-prompt-battle',
    award: '3rd Prize – Prompt Battle',
    event: 'BITSYNC 3.0 Inter-Collegiate Fest 2025–26',
    date: 'February 2026',
    description: 'Applied prompt engineering and AI tools.',
    host: 'Hosted by Agurchand Manmull Jain College, Chennai.',
  },
];

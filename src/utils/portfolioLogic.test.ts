import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  PROFILE_INFO,
  PROJECTS,
  ROLE_PROFILES,
  SKILL_CATEGORIES,
} from '../data/portfolioData';
import {
  buildMailtoHref,
  calculateChunkRanges,
  calculateUploadProgressPercent,
  filterCertificationsByIssuer,
  filterProjectsByTech,
  getAvailableCertIssuers,
  getAvailableProjectFilters,
  getInitials,
  getRoleProfileById,
  getSchemaDiagramNodes,
  isProjectMatchedForRole,
  isSkillCategoryMatchedForRole,
  parsePortfolioBackup,
  sanitizeExternalUrl,
  slugifyId,
  validateCertificationInput,
  validateContactForm,
  validateProjectInput,
  validateUploadFile,
} from './portfolioLogic';
import { serverVideoToStoredAsset } from './videoApi';

test('getAvailableProjectFilters returns unique ordered filter labels starting with All', () => {
  const filters = getAvailableProjectFilters(PROJECTS);
  assert.deepEqual(filters, ['All', 'MySQL', 'SQL', 'Power BI', 'DAX']);
});

test('filterProjectsByTech filters projects accurately without mutating source list', () => {
  assert.equal(filterProjectsByTech(PROJECTS, 'All').length, 2);
  const powerBiProjects = filterProjectsByTech(PROJECTS, 'Power BI');
  assert.equal(powerBiProjects.length, 1);
  assert.equal(powerBiProjects[0]?.id, 'food-delivery-analytics');

  const mysqlProjects = filterProjectsByTech(PROJECTS, 'mysql');
  assert.equal(mysqlProjects.length, 2);
});

test('getAvailableCertIssuers and filterCertificationsByIssuer group and filter certificates', () => {
  const issuers = getAvailableCertIssuers(CERTIFICATIONS);
  assert.deepEqual(issuers, [
    'All',
    'LinkedIn Learning',
    'Forage',
    'Besant Technologies',
    'ICT Academy',
  ]);
  assert.equal(filterCertificationsByIssuer(CERTIFICATIONS, 'All').length, 7);
  assert.equal(filterCertificationsByIssuer(CERTIFICATIONS, 'Forage').length, 2);
  assert.equal(filterCertificationsByIssuer(CERTIFICATIONS, 'linkedin learning').length, 3);
});

test('role focus matching highlights relevant skills and projects for specific roles', () => {
  const pbiRole = getRoleProfileById(ROLE_PROFILES, 'power-bi-developer');
  assert.ok(pbiRole);
  assert.equal(pbiRole?.label, 'Power BI Developer');
  assert.equal(isSkillCategoryMatchedForRole('power-bi', pbiRole), true);
  assert.equal(isSkillCategoryMatchedForRole('statistics', pbiRole), false);
  assert.equal(isProjectMatchedForRole('food-delivery-analytics', pbiRole), true);
  assert.equal(isProjectMatchedForRole('smart-drone-delivery', pbiRole), false);

  const allRole = getRoleProfileById(ROLE_PROFILES, 'all');
  assert.equal(isSkillCategoryMatchedForRole('statistics', allRole), true);
  assert.equal(isProjectMatchedForRole('smart-drone-delivery', allRole), true);
});

test('validateContactForm catches invalid and empty fields', () => {
  const invalidResult = validateContactForm({
    name: 'A',
    email: 'not-an-email',
    subject: 'Hi',
    message: 'Short',
  });

  assert.equal(invalidResult.isValid, false);
  assert.ok(invalidResult.errors.name);
  assert.ok(invalidResult.errors.email);
  assert.ok(invalidResult.errors.subject);
  assert.ok(invalidResult.errors.message);

  const validResult = validateContactForm({
    name: 'Recruiter Name',
    email: 'recruiter@example.com',
    subject: 'Data Analyst Opportunity',
    message: 'Hello Antony, we would like to discuss an entry-level SQL and Power BI role.',
  });

  assert.equal(validResult.isValid, true);
  assert.deepEqual(validResult.errors, {});
});

test('buildMailtoHref encodes subject and body properly', () => {
  const href = buildMailtoHref('antonyalbert770@gmail.com', {
    name: 'Priya',
    email: 'priya@company.com',
    subject: 'Interview Request',
    message: 'Let us schedule a call this week.',
  });

  assert.ok(href.startsWith('mailto:antonyalbert770@gmail.com?'));
  assert.ok(href.includes('subject=Interview+Request'));
  assert.ok(href.includes('Priya'));
});

test('sanitizeExternalUrl accepts https/http and blocks javascript/data schemes', () => {
  assert.equal(
    sanitizeExternalUrl('https://www.linkedin.com/in/antonyalbertselvam7/'),
    'https://www.linkedin.com/in/antonyalbertselvam7/'
  );
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('not-a-url'), null);
});

test('validateUploadFile validates PDF, image, and video types and sizes', () => {
  assert.equal(
    validateUploadFile({ name: 'resume.pdf', type: 'application/pdf', size: 1024 }, 'pdf').valid,
    true
  );
  assert.equal(
    validateUploadFile({ name: 'notes.txt', type: 'text/plain', size: 1024 }, 'pdf').valid,
    false
  );
  assert.equal(
    validateUploadFile({ name: 'dashboard.png', type: 'image/png', size: 2048 }, 'image').valid,
    true
  );
  assert.equal(
    validateUploadFile({ name: 'huge.png', type: 'image/png', size: 20 * 1024 * 1024 }, 'image')
      .valid,
    false
  );
  assert.equal(
    validateUploadFile({ name: 'walkthrough_300mb.mp4', type: 'video/mp4', size: 300 * 1024 * 1024 }, 'video')
      .valid,
    true
  );
  assert.equal(
    validateUploadFile({ name: 'walkthrough.txt', type: 'text/plain', size: 1024 }, 'video').valid,
    false
  );
  assert.equal(
    validateUploadFile({ name: 'huge.mp4', type: 'video/mp4', size: 600 * 1024 * 1024 }, 'video')
      .valid,
    false
  );
});

test('calculateChunkRanges and calculateUploadProgressPercent split large videos accurately', () => {
  const chunkSize = 4 * 1024 * 1024;
  const tenMb = 10 * 1024 * 1024;
  const ranges = calculateChunkRanges(tenMb, chunkSize);
  assert.equal(ranges.length, 3);
  assert.deepEqual(ranges[0], { index: 0, start: 0, end: 4 * 1024 * 1024 });
  assert.deepEqual(ranges[1], { index: 1, start: 4 * 1024 * 1024, end: 8 * 1024 * 1024 });
  assert.deepEqual(ranges[2], { index: 2, start: 8 * 1024 * 1024, end: tenMb });

  assert.equal(calculateUploadProgressPercent(50, 100), 50);
  assert.equal(calculateUploadProgressPercent(150, 100), 100);
  assert.equal(calculateUploadProgressPercent(0, 0), 0);
});

test('validateCertificationInput and validateProjectInput validate dynamic entries', () => {
  const badCert = validateCertificationInput({
    title: 'A',
    issuer: '',
    date: '26',
    focus: 'No',
    credentialUrl: 'javascript:bad()',
  });
  assert.equal(badCert.valid, false);
  assert.ok(badCert.errors.title);
  assert.ok(badCert.errors.issuer);
  assert.ok(badCert.errors.credentialUrl);

  const goodCert = validateCertificationInput({
    title: 'Power BI Data Modeling',
    issuer: 'Microsoft Learn',
    date: 'December 2026',
    focus: 'Star schema design, DAX measures, and interactive executive dashboards.',
    credentialUrl: 'https://learn.microsoft.com/cert',
  });
  assert.equal(goodCert.valid, true);

  const badProj = validateProjectInput({
    title: 'BI',
    category: '',
    technologies: [],
    summary: 'Short',
    videoUrl: 'javascript:alert(1)',
  });
  assert.equal(badProj.valid, false);
  assert.ok(badProj.errors.videoUrl);

  const goodProj = validateProjectInput({
    title: 'Retail Sales KPI Tracker',
    category: 'MIS & Power BI Dashboard',
    technologies: ['Power BI', 'Excel', 'SQL'],
    summary: 'Built a dynamic MIS and Power BI tracker monitoring regional revenue and margins.',
    videoUrl: 'https://www.linkedin.com/posts/antonyalbertselvam7_demo',
  });
  assert.equal(goodProj.valid, true);
  assert.equal(slugifyId('Retail Sales KPI Tracker!'), 'retail-sales-kpi-tracker');
});

test('parsePortfolioBackup validates exported JSON bundles and rejects malformed payloads', () => {
  const payload = JSON.stringify({
    version: 1,
    exportedAt: 1700000000000,
    content: {
      profile: PROFILE_INFO,
      skillCategories: SKILL_CATEGORIES,
      projects: PROJECTS,
      certifications: CERTIFICATIONS,
      achievements: ACHIEVEMENTS,
    },
  });
  const ok = parsePortfolioBackup(payload);
  assert.equal(ok.valid, true);
  assert.equal(ok.bundle?.content.projects.length, 2);

  const bad = parsePortfolioBackup('{"broken": true}');
  assert.equal(bad.valid, false);
  assert.ok(bad.error);
});

test('getInitials and getSchemaDiagramNodes extract executive monogram and architecture nodes', () => {
  assert.equal(getInitials('Antony Albert Selvam'), 'AAS');
  assert.equal(getInitials('Single'), 'SI');
  assert.equal(getInitials(''), 'DA');

  const foodNodes = getSchemaDiagramNodes(PROJECTS[0]);
  assert.equal(foodNodes.length, 6);
  assert.equal(foodNodes[0]?.label, 'customers');
  assert.equal(foodNodes.some((n) => n.label === 'orders' && n.isFactOrCore), true);

  const droneNodes = getSchemaDiagramNodes(PROJECTS[1]);
  assert.equal(droneNodes.length, 6);
  assert.equal(droneNodes[0]?.label, 'hubs');
});

test('serverVideoToStoredAsset converts Express backend record into client video asset', () => {
  const mapped = serverVideoToStoredAsset({
    projectId: 'food-delivery-analytics',
    fileName: 'food_demo.mp4',
    mimeType: 'video/mp4',
    size: 2048000,
    streamUrl: '/api/projects/food-delivery-analytics/video/stream?v=123',
    updatedAt: 123,
  });

  assert.equal(mapped.key, 'project-vid:food-delivery-analytics:server');
  assert.equal(mapped.name, 'food_demo.mp4');
  assert.equal(mapped.type, 'video/mp4');
  assert.equal(mapped.dataUrl, '/api/projects/food-delivery-analytics/video/stream?v=123');
  assert.equal(mapped.updatedAt, 123);
});




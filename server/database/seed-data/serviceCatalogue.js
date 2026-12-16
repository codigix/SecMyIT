/**
 * SecMyIT service catalogue, built from the service pages on secmyit.com.
 * The site publishes no prices: `rate` is an indicative default only and is
 * always editable on the Customer PO line.
 *
 * SAC (GST services code): 997331 software licensing · 998313 IT consulting & support · 998316 IT infrastructure
 * & network management · 998319 other IT services · 999293 commercial training.
 */
const CAT = {
  TESTING: 'Cybersecurity Services',
  MSS: 'Managed Security Services',
  GRC: 'Governance, Risk & Compliance',
  DPDP: 'DPDP Act & Privacy',
  CLOUD: 'Cloud Security',
  INDUSTRY: 'Industry-Specific Solutions',
  TRAINING: 'Security Awareness & Training',
  PRODUCTS: 'Security Products (Licence + Support)',
  MANAGED_IT: 'Managed IT Infrastructure',
};

/** kind: 'service' → the rate is a service fee (Management & Support, C); 'product' → licence cost (A). */
const svc = (id, name, category, billing, unit, rate, sac = '998313', extra = {}) => ({
  id, code: id.toUpperCase(), name, category, billing, unit, rate, sac, taxPercent: 18, kind: 'service', oem: '', otc: 0, support: 0, ...extra,
});

/** OEM product resold with one-time implementation (OTC) and multi-year management & support, as on bank POs. */
const product = (id, name, oem, licence) =>
  svc(id, name, CAT.PRODUCTS, 'Product + Managed Service (Multi-year)', 'Licence', licence, '997331', { kind: 'product', oem, otc: 25000, support: 25000 });

export const serviceCatalogue = [
  // Security products with licence + OTC + 3-year management & support (bank POs)
  product('prd-antiphishing', 'Anti-Phishing & Anti-Rogue Protection', 'TIKAJ Essential Guard', 700000),
  product('prd-patch', 'Patch Management System', 'ManageEngine Patch Manager Plus', 549998),
  product('prd-asset', 'Asset Management System', 'ManageEngine IT Asset Management', 570449),
  product('prd-servicedesk', 'Incident & Service Management', 'ManageEngine ServiceDesk Plus', 530149),
  product('prd-dlp', 'Data Loss Prevention (DLP)', 'ManageEngine Endpoint DLP Plus', 545897),
  product('prd-dct', 'Data Classification & Tagging (DCT)', 'Klassify Data Classification Suite', 553507),
  product('prd-phish', 'Email Phishing Simulation', 'Sophos Phish Threat', 150000),
  product('prd-pam', 'Privileged Access Management (PAM)', 'Sectona PAM', 836000),

  // Managed IT infrastructure (recurring)
  svc('mit-noc', 'NOC Monitoring Service (24x7)', CAT.MANAGED_IT, 'Managed Service (Recurring)', 'Month', 24000, '998316'),
  svc('mit-network', 'Network & Firewall Management', CAT.MANAGED_IT, 'Managed Service (Recurring)', 'Month', 17500, '998316'),
  svc('mit-server', 'Managed Server Services', CAT.MANAGED_IT, 'Managed Service (Recurring)', 'Month', 20000, '998316'),
  svc('mit-ad', 'Active Directory & File Server Management', CAT.MANAGED_IT, 'Managed Service (Recurring)', 'Month', 15000, '998316'),
  svc('mit-backup', 'Backup & Disaster Recovery Management', CAT.MANAGED_IT, 'Managed Service (Recurring)', 'Month', 18000, '998316'),

  // Cybersecurity Services: assessment, offensive and threat-centric testing
  svc('svc-vapt-web', 'Web Application VAPT', CAT.TESTING, 'One-time Project', 'Application', 140000),
  svc('svc-vapt-mobile', 'Mobile Application VAPT (Android / iOS)', CAT.TESTING, 'One-time Project', 'Application', 160000),
  svc('svc-vapt-api', 'API Security Testing', CAT.TESTING, 'One-time Project', 'Application', 90000),
  svc('svc-vapt-network', 'Network VAPT (External & Internal)', CAT.TESTING, 'One-time Project', 'IP / Host', 1500),
  svc('svc-wireless', 'Wireless & Internal Network Testing', CAT.TESTING, 'One-time Project', 'Project', 120000),
  svc('svc-config', 'Configuration & Hardening Review', CAT.TESTING, 'One-time Project', 'IP / Host', 2500),
  svc('svc-redteam', 'Red Team Exercise', CAT.TESTING, 'One-time Project', 'Project', 750000),
  svc('svc-phishing', 'Phishing Simulation Campaign', CAT.TESTING, 'One-time Project', 'Campaign', 85000),
  svc('svc-code-review', 'Secure Code Review (SAST / DAST)', CAT.TESTING, 'Time & Material', 'Man-day', 22000),
  svc('svc-threat-model', 'Threat Modeling & MITRE ATT&CK Gap Analysis', CAT.TESTING, 'One-time Project', 'Project', 260000),

  // Managed Security Services: recurring
  svc('svc-soc', 'SOC Monitoring Service (24x7)', CAT.MSS, 'Managed Service (Recurring)', 'Month', 275000, '998316'),
  svc('svc-siem', 'SIEM Implementation & Management', CAT.MSS, 'Managed Service (Recurring)', 'Month', 120000, '998316'),
  svc('svc-edr', 'EDR / XDR Management', CAT.MSS, 'Managed Service (Recurring)', 'Endpoint', 350, '998316'),
  svc('svc-mdr', 'Managed Detection & Response (MDR)', CAT.MSS, 'Managed Service (Recurring)', 'Month', 180000, '998316'),
  svc('svc-threat-intel', 'Threat Intelligence & Threat Hunting', CAT.MSS, 'Managed Service (Recurring)', 'Month', 95000, '998316'),
  svc('svc-ir', 'Incident Response & Digital Forensics (DFIR)', CAT.MSS, 'Time & Material', 'Man-day', 35000),

  // Governance, Risk & Compliance
  svc('svc-iso27001', 'ISO 27001 Implementation & Certification Support', CAT.GRC, 'One-time Project', 'Project', 850000),
  svc('svc-iso27701', 'ISO 27701 (Privacy) Implementation', CAT.GRC, 'One-time Project', 'Project', 450000),
  svc('svc-iso22301', 'ISO 22301 (BCMS) Implementation', CAT.GRC, 'One-time Project', 'Project', 520000),
  svc('svc-soc2', 'SOC 2 Readiness & Audit Support', CAT.GRC, 'One-time Project', 'Project', 650000),
  svc('svc-pcidss', 'PCI DSS Compliance', CAT.GRC, 'One-time Project', 'Project', 700000),
  svc('svc-internal-audit', 'Internal / External IS Audit', CAT.GRC, 'One-time Project', 'Audit', 240000),
  svc('svc-tprm', 'Third-Party / Vendor Risk Assessment', CAT.GRC, 'One-time Project', 'Project', 18000),
  svc('svc-vciso', 'Virtual CISO (vCISO)', CAT.GRC, 'Retainer / Advisory', 'Month', 175000),
  svc('svc-policy', 'Policy Development & Lifecycle Management', CAT.GRC, 'One-time Project', 'Project', 120000),

  // DPDP Act & Privacy
  svc('svc-dpdp-gap', 'DPDP Readiness & Gap Assessment', CAT.DPDP, 'One-time Project', 'Project', 350000),
  svc('svc-dpdp-impl', 'DPDP Implementation (Consent, Rights, Breach Process)', CAT.DPDP, 'One-time Project', 'Project', 480000),
  svc('svc-dpo', 'DPO-as-a-Service (DPDP aligned)', CAT.DPDP, 'Retainer / Advisory', 'Month', 45000),

  // Cloud Security
  svc('svc-cloud-review', 'AWS / Azure / GCP Security Review', CAT.CLOUD, 'One-time Project', 'Project', 220000),
  svc('svc-saas-security', 'SaaS Security Review (M365 / Google Workspace)', CAT.CLOUD, 'One-time Project', 'Project', 110000),
  svc('svc-cspm', 'Cloud Security Posture Management (CSPM)', CAT.CLOUD, 'Managed Service (Recurring)', 'Month', 85000, '998316'),
  svc('svc-devsecops', 'DevSecOps & Kubernetes Security', CAT.CLOUD, 'Time & Material', 'Man-day', 24000),

  // Industry-specific
  svc('svc-rbi-csf', 'RBI Cybersecurity Framework Implementation', CAT.INDUSTRY, 'One-time Project', 'Project', 900000),
  svc('svc-swift', 'SWIFT Security Compliance (CSCF)', CAT.INDUSTRY, 'One-time Project', 'Audit', 380000),
  svc('svc-tisax', 'TISAX Compliance', CAT.INDUSTRY, 'One-time Project', 'Project', 950000),
  svc('svc-ot', 'OT / ICS & SCADA Security Assessment', CAT.INDUSTRY, 'One-time Project', 'Project', 380000),

  // Security Awareness & Training
  svc('svc-awareness', 'Security Awareness Training', CAT.TRAINING, 'Training & Awareness', 'Seat', 1200, '999293'),
  svc('svc-exec-workshop', 'Board / Executive Cyber Workshop', CAT.TRAINING, 'Training & Awareness', 'Project', 150000, '999293'),
];

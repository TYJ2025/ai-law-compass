import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));

test("December workplace AI, platform competition, and child safety records distinguish legal force", async () => {
  const regulations = await readJson("data/regulations-research.json");
  const updates = await readJson("data/updates.json");
  const taiwan = regulations.find(({ id }) => id === "taiwan-mol-workplace-ai-labour-rights-2026");
  const cma = regulations.find(({ id }) => id === "uk-cma-meta-whatsapp-ai-interim-directions-2026");
  const anpd = regulations.find(({ id }) => id === "brazil-anpd-eca-digital-age-assurance-2026");
  const gemini = updates.find(({ id }) => id === "us-ftc-google-gemini-coppa-proposed-order-2026");

  assert.equal(taiwan.statusGroup, "指引");
  assert.match(taiwan.effectiveDate, /沒有獨立法定生效日/);
  assert.match(taiwan.structure, /7 份檢核表/);
  assert.equal(cma.statusGroup, "生效");
  assert.match(cma.scope, /\+44/);
  assert.match(cma.transition, /5 個工作日.*15 個工作日/);
  assert.equal(anpd.statusGroup, "指引");
  assert.match(anpd.transition, /2027-03-17.*2027-03-18/);
  assert.match(anpd.effectiveDate, /2026-03-17/);
  assert.match(gemini.category, /待法院批准/);
  assert.match(gemini.keyDate, /5:26-cv-16100/);
  assert.ok(!regulations.some(({ id }) => id === gemini.id));
  for (const regulation of [taiwan, cma, anpd]) {
    assert.equal(regulation.verifiedAt, "2026-12-17");
    assert.equal(updates.find(({ id }) => id === regulation.id).verifiedAt, regulation.verifiedAt);
  }
  assert.equal(gemini.verifiedAt, "2026-12-17");
});

const readRegulations = async () => [
  ...(await readJson("data/regulations.json")),
  ...(await readJson("data/regulations-research.json")),
];

test("regulations contain complete compliance profiles", async () => {
  const regulations = await readRegulations();
  assert.ok(regulations.length >= 38);

  for (const regulation of regulations) {
    assert.match(regulation.sourceUrl, /^https:\/\//);
    assert.match(regulation.verifiedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(regulation.promulgationDate.length > 0);
    assert.ok(regulation.effectiveDate.length > 0);
    assert.ok(regulation.articleCount.length > 0);
    assert.ok(regulation.structure.length > 0);
    assert.ok(regulation.transition.length >= 30);
    assert.ok(regulation.scope.length > 30);
    assert.ok(regulation.summary.length > 30);
    assert.ok(regulation.detailedOverview.length > 50);
    assert.ok(regulation.keyPoints.length >= 4);
  }
});

test("global governance frameworks are present and correctly classified", async () => {
  const regulations = await readRegulations();
  const byId = new Map(regulations.map((regulation) => [regulation.id, regulation]));

  for (const id of [
    "nist-ai-rmf",
    "iso-iec-42001",
    "taiwan-ai-risk-classification",
    "eu-ai-omnibus-2026",
    "council-of-europe-ai-framework-convention",
  ]) {
    assert.ok(byId.has(id), `missing ${id}`);
  }

  assert.equal(byId.get("nist-ai-rmf").statusGroup, "指引");
  assert.equal(byId.get("iso-iec-42001").statusGroup, "指引");
  assert.equal(byId.get("taiwan-ai-risk-classification").statusGroup, "指引");
  assert.equal(byId.get("eu-ai-omnibus-2026").statusGroup, "生效");
  assert.equal(byId.get("council-of-europe-ai-framework-convention").statusGroup, "尚未生效");
  assert.match(byId.get("nist-ai-rmf").status, /修訂中/);
  assert.match(byId.get("iso-iec-42001").effectiveDate, /自願採用/);
  assert.match(byId.get("taiwan-ai-risk-classification").structure, /20 子類型/);
});

test("every represented country has multiple researched instruments", async () => {
  const regulations = await readRegulations();
  const countryCounts = regulations.reduce((counts, regulation) => {
    if (regulation.jurisdiction !== "國際標準") {
      counts.set(regulation.jurisdiction, (counts.get(regulation.jurisdiction) ?? 0) + 1);
    }
    return counts;
  }, new Map());

  for (const [country, count] of countryCounts) {
    assert.ok(count >= 2, `${country} has only ${count} researched instrument`);
  }

  for (const country of ["加拿大", "澳洲", "巴西", "印度", "法國", "越南"]) {
    assert.ok(countryCounts.has(country), `missing newly researched jurisdiction: ${country}`);
  }
});

test("researched instruments link to official primary sources", async () => {
  const regulations = await readJson("data/regulations-research.json");
  const officialHosts = [
    "digital-strategy.ec.europa.eu",
    "eur-lex.europa.eu",
    "api.et.gr",
    "legifrance.gouv.fr",
    "economie.gouv.fr",
    "vanban.chinhphu.vn",
    "nidit.gov.vn",
    "cac.gov.cn",
    "miit.gov.cn",
    "isccc.gov.cn",
    "meti.go.jp",
    "msit.go.kr",
    "law.go.kr",
    "ey.gov.tw",
    "moea.gov.tw",
    "gazette.nat.gov.tw",
    "nstc.gov.tw",
    "fsc.gov.tw",
    "moda.gov.tw",
    "mol.gov.tw",
    "pdpc.gov.sg",
    "imda.gov.sg",
    "csa.gov.sg",
    "moh.gov.sg",
    "mlaw.gov.sg",
    "acra.gov.sg",
    "mas.gov.sg",
    "ico.org.uk",
    "drcf.org.uk",
    "thepensionsregulator.gov.uk",
    "gov.uk",
    "ofgem.gov.uk",
    "parliament.uk",
    "nist.gov",
    "whitehouse.gov",
    "justice.gov",
    "sec.gov",
    "fda.gov",
    "federalregister.gov",
    "govinfo.gov",
    "leginfo.legislature.ca.gov",
    "courts.wa.gov",
    "insurance.ca.gov",
    "tbs-sct.canada.ca",
    "parl.ca",
    "canada.ca",
    "priv.gc.ca",
    "industry.gov.au",
    "dewr.gov.au",
    "digital.gov.au",
    "legislation.gov.au",
    "oaic.gov.au",
    "esafety.gov.au",
    "fwc.gov.au",
    "mcv.vic.gov.au",
    "planalto.gov.br",
    "camara.leg.br",
    "gov.br",
    "pib.gov.in",
    "meity.gov.in",
    "trai.gov.in",
    "rbi.org.in",
    "iso.org",
    "fsb.org",
    "oecd.org",
    "coe.int",
    "samr.gov.cn",
    "cas.go.jp",
    "digital.go.jp",
    "pmda.go.jp",
    "shugiin.go.jp",
    "moenv.gov.tw",
    "ec.europa.eu",
    "curia.europa.eu",
    "redipd.org",
    "globalprivacyassembly.com",
    "safetyandquality.gov.au",
    "occ.treas.gov",
  ];

  for (const regulation of regulations) {
    const hostname = new URL(regulation.sourceUrl).hostname.replace(/^www\./, "");
    assert.ok(
      officialHosts.some((host) => hostname === host || hostname.endsWith(`.${host}`)),
      `${regulation.id} does not use an approved official source: ${hostname}`,
    );
  }
});

test("legislative proposals are not presented as enacted law", async () => {
  const regulations = await readRegulations();
  const brazilBill = regulations.find((regulation) => regulation.id === "brazil-ai-bill-2338");
  assert.equal(brazilBill.statusGroup, "草案");
  assert.match(brazilBill.effectiveDate, /尚未生效/);
});

test("BIS remote compute IFR reflects formal Federal Register publication and effective dates", async () => {
  const regulations = await readRegulations();
  const rule = regulations.find(
    (regulation) =>
      regulation.id === "us-bis-remote-access-advanced-semiconductors-ifr-2026",
  );

  assert.equal(rule.statusGroup, "生效");
  assert.match(rule.status, /已正式刊登並生效.*91 FR 74970/);
  assert.match(rule.effectiveDate, /2026-11-19.*立即生效/);
  assert.match(rule.articleCount, /117 頁.*11 個 Part.*743\.10.*744\.24/);
  assert.match(rule.transition, /2026-12-21.*90 日.*次月第一個工作日.*2027-01-19/);
  assert.match(rule.scope, /12,000,000 aggregate TPP.*印尼.*馬來西亞.*新加坡.*泰國.*巴西/);
  assert.ok(rule.keyPoints.some((point) => /最終母公司.*第三方訓練/.test(point)));
  assert.ok(rule.keyPoints.some((point) => /生成.*文字、影像、音訊、影片或軟體/.test(point)));
  assert.ok(rule.keyPoints.some((point) => /91 FR 74970.*2026-11-19.*2027-01-19/.test(point)));
  assert.equal(new URL(rule.sourceUrl).hostname, "www.federalregister.gov");
  assert.equal(rule.verifiedAt, "2026-11-20");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "us-bis-remote-access-advanced-semiconductors-ifr-2026",
  );
  assert.equal(update.date, "2026-11-16");
  assert.equal(update.verifiedAt, "2026-11-20");
  assert.match(update.businessImpact, /2026-11-19.*立即生效.*暫行最終規則.*不是提案草案/);
});

test("EU Article 27 FRIA template remains a draft with the correct deployer scope and deadlines", async () => {
  const regulations = await readRegulations();
  const draft = regulations.find(
    (regulation) => regulation.id === "eu-ai-act-article-27-fria-template-consultation-2026",
  );

  assert.equal(draft.statusGroup, "草案");
  assert.match(draft.status, /公開諮詢中.*尚未定稿.*2027-12-02/);
  assert.match(draft.articleCount, /6 項法定評估要素/);
  assert.match(draft.transition, /2026-12-04.*2027-01-15.*2027-12-02/);
  assert.match(draft.scope, /公法機構.*公共服務.*信用評等.*人壽與健康保險/);
  assert.ok(draft.keyPoints.some((point) => /首次部署.*前.*改變時須更新/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /DPIA/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /不是範本正式採納.*2027-12-02/.test(point)));
  assert.equal(new URL(draft.sourceUrl).hostname, "digital-strategy.ec.europa.eu");
  assert.equal(draft.verifiedAt, "2026-11-20");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "eu-ai-act-article-27-fria-template-consultation-2026",
  );
  assert.equal(update.date, "2026-11-16");
  assert.equal(update.verifiedAt, "2026-11-20");
  assert.match(update.businessImpact, /仍在諮詢.*不能標示為已採納或已生效/);
});

test("RIPD AI personal-data standards remain non-binding and preserve operational safeguards", async () => {
  const regulations = await readRegulations();
  const standards = regulations.find(
    (regulation) => regulation.id === "ripd-iberoamerican-ai-personal-data-standards-2026",
  );

  assert.equal(standards.statusGroup, "指引");
  assert.match(standards.status, /指導性與補充性.*非新法或獨立義務/);
  assert.match(standards.articleCount, /29 頁.*9 章.*非條文式/);
  assert.match(standards.transition, /不建立平行法律制度.*各國法律/);
  assert.ok(standards.keyPoints.some((point) => /公開可得.*合法基礎.*目的相容/.test(point)));
  assert.ok(standards.keyPoints.some((point) => /人工介入.*真實.*有效/.test(point)));
  assert.ok(standards.keyPoints.some((point) => /持久記憶.*停止機制/.test(point)));
  assert.equal(new URL(standards.sourceUrl).hostname, "www.redipd.org");
  assert.equal(standards.verifiedAt, "2026-11-20");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "ripd-iberoamerican-ai-personal-data-standards-2026",
  );
  assert.equal(update.date, "2026-11-12");
  assert.equal(update.verifiedAt, "2026-11-20");
  assert.match(update.businessImpact, /不是新法.*各國法律仍決定/);
});

test("Ofgem energy AI assurance consultation remains a voluntary draft with operational evidence expectations", async () => {
  const regulations = await readRegulations();
  const consultation = regulations.find(
    (regulation) => regulation.id === "uk-ofgem-energy-ai-assurance-consultation-2026",
  );

  assert.equal(consultation.statusGroup, "草案");
  assert.match(consultation.status, /公開諮詢中.*自願性指引.*尚未定稿/);
  assert.match(consultation.promulgationDate, /2026-11-18.*25 頁/);
  assert.match(consultation.effectiveDate, /尚未定稿.*2027 年 3 月.*沒有獨立法定生效日/);
  assert.match(consultation.articleCount, /25 頁.*11 項正式諮詢問題.*7 類保證成果/);
  assert.match(consultation.transition, /2027-01-15 23:59.*沒有新增法定過渡期.*安全港/);
  assert.ok(consultation.keyPoints.some((point) => /關鍵基礎設施.*持續監測/.test(point)));
  assert.ok(consultation.keyPoints.some((point) => /基礎模型.*集中風險/.test(point)));
  assert.ok(consultation.keyPoints.some((point) => /代理式.*自治.*覆寫/.test(point)));
  assert.ok(consultation.keyPoints.some((point) => /監管核准.*不移轉.*法律責任/.test(point)));
  assert.equal(new URL(consultation.sourceUrl).hostname, "www.ofgem.gov.uk");
  assert.equal(consultation.verifiedAt, "2026-11-18");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "uk-ofgem-energy-ai-assurance-consultation-2026",
  );
  assert.equal(update.date, "2026-11-18");
  assert.match(update.businessImpact, /不是新法律.*強制認證.*既有能源執照/);
  assert.equal(update.verifiedAt, "2026-11-18");
});

test("CJEU Like Company opinion preserves pending status and separates training from RAG", async () => {
  const regulations = await readRegulations();
  const opinion = regulations.find(
    (regulation) => regulation.id === "eu-cjeu-like-company-rag-press-publisher-opinion-2026",
  );

  assert.equal(opinion.statusGroup, "司法程序");
  assert.match(opinion.status, /待 CJEU 判決.*不具拘束力/);
  assert.match(opinion.promulgationDate, /2026-11-03.*ECLI:EU:C:2026:919/);
  assert.match(opinion.effectiveDate, /非終局判決.*日期待定/);
  assert.match(opinion.articleCount, /240 段.*4 個先決問題/);
  assert.ok(opinion.keyPoints.some((point) => /訓練問題.*不可受理/.test(point)));
  assert.ok(opinion.keyPoints.some((point) => /TDM.*不是.*全面安全港/.test(point)));
  assert.ok(opinion.keyPoints.some((point) => /RAG.*繞過.*有效技術措施.*可辨識.*直接替代/.test(point)));
  assert.ok(opinion.keyPoints.some((point) => /未設付費牆.*不當然.*默示同意/.test(point)));
  assert.ok(opinion.keyPoints.some((point) => /主案現有事證.*不足以成立.*具體侵權/.test(point)));
  assert.equal(new URL(opinion.sourceUrl).hostname, "infocuria.curia.europa.eu");
  assert.equal(opinion.verifiedAt, "2026-11-04");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "eu-cjeu-like-company-rag-press-publisher-opinion-2026",
  );
  assert.equal(update.date, "2026-11-03");
  assert.match(update.businessImpact, /不能把意見描述為 Google 已敗訴.*不是終局判例或新法/);
  assert.equal(update.verifiedAt, "2026-11-04");
});

test("China AI technology ethics measures preserve review scope and expert-review limits", async () => {
  const regulations = await readRegulations();
  const measures = regulations.find(
    (regulation) => regulation.id === "china-ai-technology-ethics-review-measures-2026",
  );

  assert.equal(measures.statusGroup, "生效");
  assert.match(measures.status, /現行有效.*自印發日起施行/);
  assert.match(measures.promulgationDate, /2026-03-20.*2026-04-02/);
  assert.match(measures.effectiveDate, /2026-03-20.*第37條/);
  assert.match(measures.articleCount, /6章37條.*專家復核清單/);
  assert.match(measures.scope, /中國境內.*不是.*所有一般 AI 產品營運/);
  assert.ok(measures.keyPoints.some((point) => /一般活動.*12個月/.test(point)));
  assert.ok(measures.keyPoints.some((point) => /人機融合.*社會動員.*高度自主決策/.test(point)));
  assert.ok(measures.keyPoints.some((point) => /專家復核.*30日.*6個月/.test(point)));
  assert.ok(measures.keyPoints.some((point) => /只可免除.*專家復核.*不能推論.*全面.*豁免/.test(point)));
  assert.equal(new URL(measures.sourceUrl).hostname, "www.miit.gov.cn");
  assert.equal(measures.verifiedAt, "2026-11-05");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "china-ai-technology-ethics-review-measures-2026",
  );
  assert.equal(update.date, "2026-03-20");
  assert.match(update.businessImpact, /免除重複專家復核.*不能視為全面豁免/);
  assert.equal(update.verifiedAt, "2026-11-05");
});

test("US DOJ SI task force remains an internal enforcement signal without invented company duties", async () => {
  const regulations = await readRegulations();
  const taskForce = regulations.find(
    (regulation) => regulation.id === "us-doj-super-intelligence-task-force-2026",
  );

  assert.equal(taskForce.statusGroup, "政策");
  assert.match(taskForce.promulgationDate, /2026-10-13.*2026-11-05/);
  assert.match(taskForce.effectiveDate, /2026-10-13/);
  assert.match(taskForce.articleCount, /2頁.*6項核心職能/);
  assert.match(taskForce.scope, /司法部.*不是.*新合規義務/);
  assert.ok(taskForce.keyPoints.some((point) => /起訴指引.*合規措施評估.*2026-12-03.*另行發布/.test(point)));
  assert.ok(taskForce.keyPoints.some((point) => /政府內部程序.*不是企業自行申報義務/.test(point)));
  assert.ok(taskForce.keyPoints.some((point) => /不創設私人.*權利.*沒有直接新增罰則/.test(point)));
  assert.equal(new URL(taskForce.sourceUrl).hostname, "www.justice.gov");
  assert.equal(taskForce.verifiedAt, "2026-12-06");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "us-doj-super-intelligence-task-force-2026",
  );
  assert.equal(update.date, "2026-11-05");
  assert.match(update.businessImpact, /不是新法律.*後續合規評估指引/);
  assert.equal(update.verifiedAt, "2026-11-06");
});

test("Singapore personal-agent advisory and Canada health-AI resolution remain non-binding guidance", async () => {
  const regulations = await readRegulations();
  const singapore = regulations.find(
    (regulation) => regulation.id === "singapore-personal-ai-agents-safety-advisory-2026",
  );
  const canada = regulations.find(
    (regulation) => regulation.id === "canada-fpt-health-ai-privacy-resolution-2026",
  );

  assert.equal(singapore.statusGroup, "指引");
  assert.match(singapore.promulgationDate, /2026-11-06/);
  assert.match(singapore.effectiveDate, /無法定生效日/);
  assert.match(singapore.articleCount, /8 頁.*5 個操作步驟.*2 項附錄/);
  assert.match(singapore.scope, /直接對.*個人 AI 代理.*不是.*強制技術標準/);
  assert.ok(singapore.keyPoints.some((point) => /密碼.*OTP.*API 金鑰.*信用卡/.test(point)));
  assert.ok(
    singapore.keyPoints.some((point) => /網頁.*郵件.*文件.*圖片.*提示注入.*監控活動/.test(point)),
  );
  assert.equal(new URL(singapore.sourceUrl).hostname, "www.csa.gov.sg");
  assert.equal(singapore.verifiedAt, "2026-11-07");

  assert.equal(canada.statusGroup, "指引");
  assert.match(canada.promulgationDate, /2026-09-15.*2026-10-29/);
  assert.match(canada.effectiveDate, /無獨立生效日.*既有.*隱私.*健康法/);
  assert.match(canada.articleCount, /6 項核心原則.*政府 4 項.*醫療提供者 10 項/);
  assert.match(canada.transition, /不是法律.*沒有新增生效日.*不能把.*已完成修法/);
  assert.ok(canada.keyPoints.some((point) => /shadow AI.*人類覆核/.test(point)));
  assert.ok(canada.keyPoints.some((point) => /更新 TCPS 2.*審查能力/.test(point)));
  assert.equal(new URL(canada.sourceUrl).hostname, "www.priv.gc.ca");
  assert.equal(canada.verifiedAt, "2026-11-07");

  const updates = await readJson("data/updates.json");
  const singaporeUpdate = updates.find(
    (entry) => entry.id === "singapore-personal-ai-agents-safety-advisory-2026",
  );
  const canadaUpdate = updates.find(
    (entry) => entry.id === "canada-fpt-health-ai-privacy-resolution-2026",
  );
  assert.equal(singaporeUpdate.date, "2026-11-06");
  assert.match(singaporeUpdate.businessImpact, /沒有對企業創設新罰則.*可操作安全基線/);
  assert.equal(singaporeUpdate.verifiedAt, "2026-11-07");
  assert.equal(canadaUpdate.date, "2026-10-29");
  assert.match(canadaUpdate.businessImpact, /不自行修法.*聯邦及省級法律.*逐案適用/);
  assert.equal(canadaUpdate.verifiedAt, "2026-11-07");
});

test("India telecom AI consultation preserves draft status and unresolved reporting details", async () => {
  const regulations = await readRegulations();
  const draft = regulations.find(
    (regulation) => regulation.id === "india-trai-telecom-ai-draft-guidelines-2026",
  );

  assert.equal(draft.statusGroup, "草案");
  assert.match(draft.promulgationDate, /2026-10-30.*12 頁/);
  assert.match(draft.effectiveDate, /尚未生效.*日期待定/);
  assert.match(draft.articleCount, /12 頁.*A–D.*11 項定義/);
  assert.match(draft.transition, /2026-11-27 延至 2026-12-04.*七個工作日.*目前均為提案/);
  assert.match(draft.nextDeadline, /^2026-12-04/);
  assert.ok(draft.keyPoints.some((point) => /高、中、低風險.*關鍵、高、中、低嚴重度/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /格式、方式或時限.*不能自行推定/.test(point)));
  assert.equal(new URL(draft.sourceUrl).hostname, "www.trai.gov.in");
  assert.equal(draft.verifiedAt, "2026-11-28");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "india-trai-telecom-ai-draft-guidelines-2026",
  );
  assert.equal(update.date, "2026-11-26");
  assert.equal(update.verifiedAt, draft.verifiedAt);
  assert.match(update.summary, /書面意見期至 12 月 4 日.*尚未生效/);
  assert.match(update.sourceUrl, /PR_No162of2026\.pdf$/);
  assert.match(update.businessImpact, /目前所有 shall 條款仍是草案/);
});

test("UK pensions AI guidance preserves existing-duty scope and seven principles", async () => {
  const regulations = await readRegulations();
  const guidance = regulations.find(
    (regulation) => regulation.id === "uk-pensions-ai-guidance-2026",
  );

  assert.equal(guidance.statusGroup, "指引");
  assert.match(guidance.status, /既有義務.*未新增/);
  assert.equal(guidance.promulgationDate, "2026-10-29");
  assert.match(guidance.effectiveDate, /不是新法.*沒有獨立法定生效日/);
  assert.match(guidance.articleCount, /8 個主題段落.*7 項核心原則/);
  assert.ok(guidance.keyPoints.some((point) => /七項核心原則/.test(point)));
  assert.ok(guidance.keyPoints.some((point) => /外包 AI.*不會移轉受託義務/.test(point)));
  assert.ok(guidance.keyPoints.some((point) => /未新增獨立 AI 許可、登錄、認證或一般事故通報制度/.test(point)));
  assert.equal(new URL(guidance.sourceUrl).hostname, "www.thepensionsregulator.gov.uk");
  assert.equal(guidance.verifiedAt, "2026-11-01");
});

test("UK pensions AI concentration guidance preserves portfolio and scenario scope", async () => {
  const regulations = await readRegulations();
  const guidance = regulations.find(
    (regulation) => regulation.id === "uk-pensions-ai-concentration-risk-guidance-2026",
  );

  assert.equal(guidance.statusGroup, "指引");
  assert.match(guidance.status, /既有投資治理期待.*未新增/);
  assert.equal(guidance.promulgationDate, "2026-10-22");
  assert.match(guidance.effectiveDate, /不是新法.*沒有獨立法定生效日/);
  assert.match(guidance.articleCount, /3 個主題段落.*5 類主要行動/);
  assert.match(guidance.scope, /直接與間接曝險.*預設安排.*被動.*主動/);
  assert.ok(guidance.keyPoints.some((point) => /嚴重但合理可能.*流動性需求.*相關性.*風險胃納/.test(point)));
  assert.ok(guidance.keyPoints.some((point) => /確定提撥制.*成員溝通計畫/.test(point)));
  assert.equal(new URL(guidance.sourceUrl).hostname, "www.thepensionsregulator.gov.uk");
  assert.equal(guidance.verifiedAt, "2026-11-03");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "uk-pensions-ai-concentration-risk-guidance-2026",
  );
  assert.equal(update.date, "2026-10-22");
  assert.match(update.businessImpact, /沒有新增獨立 AI 許可、登錄、定期申報或固定法定期限/);
  assert.equal(update.verifiedAt, "2026-11-03");
});

test("California workplace ADS law preserves enactment status and human-review duties", async () => {
  const regulations = await readRegulations();
  const law = regulations.find(
    (regulation) => regulation.id === "california-sb947-workplace-ads-law-2026",
  );

  assert.equal(law.statusGroup, "即將生效");
  assert.match(law.promulgationDate, /2026-09-30.*Chapter 859/);
  assert.match(law.effectiveDate, /2027-07-01/);
  assert.match(law.articleCount, /11 個編碼條文/);
  assert.ok(law.keyPoints.some((point) => /不得完全依賴 ADS/.test(point)));
  assert.ok(law.keyPoints.some((point) => /無法確認.*不正確、不完整.*誤導/.test(point)));
  assert.ok(law.keyPoints.some((point) => /500 美元.*未新增一般私人訴權/.test(point)));

  const sourceUrl = new URL(law.sourceUrl);
  assert.equal(sourceUrl.hostname, "leginfo.legislature.ca.gov");
  assert.equal(sourceUrl.searchParams.get("bill_id"), "202520260SB947");
});

test("Korean AI Basic Act includes the training-data platform amendment", async () => {
  const regulations = await readRegulations();
  const law = regulations.find((regulation) => regulation.id === "korea-ai-basic-act");

  assert.equal(law.statusGroup, "生效");
  assert.match(law.status, /已生效.*2026-10-20 修正.*2027-04-21 生效/);
  assert.match(law.promulgationDate, /2026-10-20.*法律第22076號/);
  assert.match(law.effectiveDate, /2027-04-21.*訓練資料整合提供系統/);
  assert.match(law.articleCount, /第15條之2.*共47個編號條文/);
  assert.match(law.scope, /不是所有私人 AI 開發者的一般資料上傳義務/);
  assert.ok(law.keyPoints.some((point) => /公費計畫執行者.*訓練資料.*連結或提供/.test(point)));
  assert.ok(law.keyPoints.some((point) => /營業秘密.*第三人權利.*國家安全.*MSIT 協議/.test(point)));
  assert.ok(law.keyPoints.some((point) => /資料範圍、程序.*收費.*施行令/.test(point)));
  const sourceUrl = new URL(law.sourceUrl);
  assert.equal(sourceUrl.hostname, "www.law.go.kr");
  assert.equal(sourceUrl.searchParams.get("lsId"), "014820");
  assert.equal(law.verifiedAt, "2026-11-04");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "korea-ai-basic-act-training-data-platform-amendment-2026",
  );
  assert.equal(update.date, "2026-10-20");
  assert.match(update.businessImpact, /不是所有私人 AI 開發者.*施行令尚未定義/);
  assert.equal(update.verifiedAt, "2026-11-04");
});

test("Korean decree includes inserted articles and cumulative safety criteria", async () => {
  const regulations = await readRegulations();
  const decree = regulations.find((regulation) => regulation.id === "korea-ai-enforcement-decree");
  assert.match(decree.promulgationDate, /2026-01-21（制定）/);
  assert.match(decree.articleCount, /39 條本則/);
  assert.match(decree.articleCount, /6 條增訂/);
  assert.ok(decree.keyPoints.some((point) => /同時符合.*10\^26 FLOP.*最先進.*廣泛重大風險/.test(point)));
  assert.ok(decree.keyPoints.some((point) => /保存 5 年/.test(point)));
  const sourceUrl = new URL(decree.sourceUrl);
  assert.equal(sourceUrl.pathname, "/LSW/lsInfoP.do");
  assert.equal(sourceUrl.searchParams.get("lsId"), "015032");
});

test("regulatory updates are sorted newest first", async () => {
  const updates = await readJson("data/updates.json");
  const dates = updates.map((update) => update.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

test("Taiwan financial agentic AI consultation preserves draft status and three-axis controls", async () => {
  const regulations = await readRegulations();
  const consultation = regulations.find(
    (regulation) => regulation.id === "taiwan-financial-agentic-ai-security-consultation-2026",
  );

  assert.equal(consultation.statusGroup, "草案");
  assert.match(consultation.status, /諮詢文件.*徵詢中/);
  assert.match(consultation.promulgationDate, /2026-10-13/);
  assert.match(consultation.effectiveDate, /尚未生效.*不取代現行法令/);
  assert.match(consultation.articleCount, /45 頁.*5 章.*4 個附錄.*L1–L4/);
  assert.match(consultation.transition, /30 日公開諮詢.*沒有明列具體截止日期.*不得.*已生效/);
  assert.match(consultation.scope, /連接、操作、修改或觸發.*自主調用工具.*重新評估/);
  assert.ok(consultation.keyPoints.some((point) => /資料敏感性.*行動影響.*能力邊界.*L1 至 L4.*最高等級/.test(point)));
  assert.ok(consultation.keyPoints.some((point) => /提示注入.*記憶污染.*繞過人工核准/.test(point)));
  assert.ok(consultation.keyPoints.some((point) => /唯一非人類身分.*不得共用帳號/.test(point)));
  assert.ok(consultation.keyPoints.some((point) => /無法記錄、停用、撤銷、復原.*不宜.*正式自動化/.test(point)));
  assert.equal(new URL(consultation.sourceUrl).hostname, "www.ey.gov.tw");
  assert.equal(consultation.verifiedAt, "2026-10-14");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "taiwan-financial-agentic-ai-security-consultation-2026",
  );
  assert.equal(update.date, "2026-10-13");
  assert.equal(update.verifiedAt, "2026-10-14");
  assert.match(update.summary, /30 日諮詢.*不是已生效指引或新法/);
  assert.match(update.keyDate, /未明列具體截止日.*眾開講/);
  assert.match(update.businessImpact, /不應把 L1–L4.*已生效法定門檻/);
});

test("UK cyber bill preserves draft status and report-stage AI agent outcomes", async () => {
  const regulations = await readRegulations();
  const bill = regulations.find(
    (regulation) => regulation.id === "uk-cyber-security-resilience-bill-agentic-ai-2026",
  );

  assert.equal(bill.statusGroup, "草案");
  assert.match(bill.status, /上議院報告階段完成.*尚未通過/);
  assert.match(bill.promulgationDate, /2025-11-12.*2026-09-07.*2026-10-26/);
  assert.match(bill.effectiveDate, /尚未生效.*御准.*分階段/);
  assert.match(bill.articleCount, /61 條.*5 部分.*2 個附表.*重印本.*待確認/);
  assert.match(bill.transition, /Amendment 70.*次級法規.*尚未生效/);
  assert.match(bill.nextDeadline, /上議院三讀日期待.*兩院修正協調.*御准/);
  assert.ok(bill.keyPoints.some((point) => /1MW.*10MW/.test(point)));
  assert.ok(bill.keyPoints.some((point) => /24 小時初報、72 小時完整通報.*英國客戶/.test(point)));
  assert.ok(bill.keyPoints.some((point) => /Amendment 70.*失去監督或控制.*次級立法/.test(point)));
  assert.ok(bill.keyPoints.some((point) => /Amendment 41.*95 票對 165 票.*24 小時.*72 小時.*14 日/.test(point)));
  assert.ok(bill.keyPoints.some((point) => /Amendment 163.*202 票對 155 票.*12 個月內.*至少每年/.test(point)));
  assert.ok(bill.keyPoints.some((point) => /2% 或 4%.*不能概括套用/.test(point)));
  assert.equal(new URL(bill.sourceUrl).hostname, "hansard.parliament.uk");
  assert.equal(bill.verifiedAt, "2026-10-27");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "uk-ai-cyber-resilience-agentic-incident-policy-2026",
  );

  assert.equal(update.date, "2026-10-26");
  assert.equal(update.verifiedAt, "2026-10-27");
  assert.match(update.summary, /Amendment 70.*失去監督或控制.*開發者.*否決.*仍未通過或生效/);
  assert.match(update.whatChanged, /Amendment 70.*Amendments 74、75.*Amendment 163.*Amendment 41/);
  assert.match(update.businessImpact, /次級立法授權.*尚未生效.*24／72 小時.*現行或已確定義務/);
  assert.match(update.keyDate, /2026-10-26.*上議院三讀日期待公布.*御准.*均未確定/);
  assert.equal(new URL(update.sourceUrl).hostname, "hansard.parliament.uk");
});

test("California solvency rule and Poland enforcement stage preserve scope and timing", async () => {
  const regulations = await readRegulations();
  const california = regulations.find(
    (regulation) => regulation.id === "california-long-term-solvency-ai-risk-regulation-2026",
  );

  assert.equal(california.statusGroup, "生效");
  assert.equal(california.effectiveDate, "2026-10-26");
  assert.match(california.articleCount, /Article 4\.7.*§ 2319\.7/);
  assert.match(california.transition, /2028-01-01.*保密.*不直接變更消費者保單或費率/);
  assert.match(california.scope, /加州設籍.*5,000 萬美元.*不是.*一般 AI 法/);
  assert.match(california.summary, /財務監理.*不是直接規範 AI 產品/);
  assert.equal(new URL(california.sourceUrl).hostname, "www.insurance.ca.gov");
  assert.equal(california.verifiedAt, "2026-10-28");

  const updates = await readJson("data/updates.json");
  const californiaUpdate = updates.find(
    (entry) => entry.id === "california-insurer-long-term-solvency-ai-final-2026",
  );
  assert.equal(californiaUpdate.date, "2026-10-27");
  assert.equal(californiaUpdate.verifiedAt, "2026-10-28");
  assert.match(californiaUpdate.businessImpact, /不是一般 AI 產品許可.*不直接改變消費者保單/);

  const poland = updates.find(
    (entry) => entry.id === "poland-ai-systems-act-enforcement-stage-2026",
  );
  assert.equal(poland.date, "2026-10-28");
  assert.equal(poland.verifiedAt, "2026-10-28");
  assert.equal(new URL(poland.sourceUrl).hostname, "eli.gov.pl");
  assert.match(poland.whatChanged, /第 8 至 18 條.*第 3 至 5 章.*第 8、9 章/);
  assert.match(poland.businessImpact, /今日生效的是國內程序.*EU 適用日期/);
  assert.ok(poland.keyPoints.some((point) => /127 條、10 章.*34 頁/.test(point)));
  assert.ok(poland.keyPoints.some((point) => /不是.*所有 EU AI Act 實體義務/.test(point)));
});

test("US robotics Section 232 proclamation preserves negotiation-only status", async () => {
  const regulations = await readRegulations();
  const proclamation = regulations.find(
    (regulation) => regulation.id === "us-section-232-robotics-industrial-machinery-proclamation-2026",
  );

  assert.equal(proclamation.statusGroup, "生效");
  assert.match(proclamation.promulgationDate, /2026-10-28/);
  assert.match(proclamation.effectiveDate, /談判、監測.*未設定新關稅、配額、費用/);
  assert.match(proclamation.articleCount, /12 段.*4 項/);
  assert.match(proclamation.transition, /180 日.*沒有公布稅率、配額、費用.*未來.*後續/);
  assert.match(proclamation.scope, /任何國家.*自主機器人.*沒有逐項列出 HTSUS.*尚無新增申報/);
  assert.ok(proclamation.keyPoints.some((point) => /未列 HTSUS.*不能先行推定.*已被加稅/.test(point)));
  assert.ok(proclamation.keyPoints.some((point) => /不是一般 AI 模型安全.*部署治理/.test(point)));
  assert.equal(new URL(proclamation.sourceUrl).hostname, "www.whitehouse.gov");
  assert.equal(proclamation.verifiedAt, "2026-10-29");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "us-section-232-robotics-import-negotiations-2026",
  );
  assert.equal(update.date, "2026-10-28");
  assert.equal(update.verifiedAt, "2026-10-29");
  assert.match(update.summary, /自主、人形、四足機器人.*尚未加徵新關稅.*禁止進口/);
  assert.match(update.whatChanged, /180 日.*沒有公布 HTSUS.*稅率.*豁免/);
  assert.match(update.businessImpact, /不應把談判指令當成已加徵關稅或禁運/);
});

test("October 30 AI governance updates preserve status, scope and ratification thresholds", async () => {
  const regulations = await readRegulations();
  const byId = new Map(regulations.map((regulation) => [regulation.id, regulation]));
  const updates = await readJson("data/updates.json");
  const updatesById = new Map(updates.map((update) => [update.id, update]));

  const australia = byId.get("australia-government-ai-reference-architecture-2026");
  assert.equal(australia.statusGroup, "指引");
  assert.match(australia.promulgationDate, /2026-10-23.*2026-10-30/);
  assert.match(australia.effectiveDate, /自願性.*不取代/);
  assert.match(australia.articleCount, /5 個核心部分.*3 個附錄.*Companion Guide/);
  assert.match(australia.scope, /澳洲政府機關.*供應商.*不因本架構直接產生法定義務/);
  assert.ok(australia.keyPoints.some((point) => /五層/.test(point)));
  assert.ok(australia.keyPoints.some((point) => /斷路器.*控制權移交/.test(point)));
  assert.equal(australia.verifiedAt, "2026-10-31");

  const uk = byId.get("uk-drcf-agentic-economy-joint-statement-2026");
  assert.equal(uk.statusGroup, "指引");
  assert.equal(uk.promulgationDate, "2026-10-30");
  assert.match(uk.effectiveDate, /沒有獨立法定生效日.*既有法律/);
  assert.match(uk.transition, /沒有新增.*代理.*自主性不會減輕.*責任/);
  assert.ok(uk.keyPoints.some((point) => /CMA、FCA、ICO 與 Ofcom/.test(point)));
  assert.ok(uk.keyPoints.some((point) => /不是新法.*許可、登錄、通報期限/.test(point)));
  assert.equal(new URL(uk.sourceUrl).hostname, "www.drcf.org.uk");
  assert.equal(uk.verifiedAt, "2026-10-31");

  const convention = byId.get("council-of-europe-ai-framework-convention");
  assert.equal(convention.statusGroup, "尚未生效");
  assert.match(convention.transition, /21 個簽署方.*歐盟與波士尼亞與赫塞哥維納.*再取得 3 份.*至少 2 份.*會員國/);
  assert.match(convention.nextDeadline, /3 份批准.*至少 2 份.*會員國/);
  assert.equal(convention.verifiedAt, "2026-10-31");

  const euCanada = updatesById.get("eu-canada-digital-trade-ai-cooperation-2026");
  assert.equal(euCanada.date, "2026-10-30");
  assert.match(euCanada.summary, /完成數位貿易協定實質談判.*尚未生效/);
  assert.match(euCanada.whatChanged, /DTA.*獨立於協定談判結果.*AI 系統符合性評估結果互認/);
  assert.match(euCanada.businessImpact, /不能先行假設已有新豁免/);
  assert.equal(euCanada.verifiedAt, "2026-10-31");

  const ukUpdate = updatesById.get("uk-drcf-agentic-economy-joint-statement-2026");
  assert.equal(ukUpdate.date, "2026-10-30");
  assert.match(ukUpdate.summary, /代理自主性不會降低部署者責任/);
  assert.match(ukUpdate.keyDate, /沒有新增法定生效日.*通報.*寬限期限/);

  const australiaUpdate = updatesById.get("australia-ai-reference-architecture-2026");
  assert.equal(australiaUpdate.date, "2026-10-30");
  assert.match(australiaUpdate.summary, /自願使用.*不是新法或合規認證/);
  assert.match(australiaUpdate.whatChanged, /四個構面.*五層/);

  const bosnia = updatesById.get("coe-ai-convention-bosnia-ratification-2026");
  assert.equal(bosnia.date, "2026-10-28");
  assert.match(bosnia.summary, /首個.*會員國.*第二個批准方.*尚未達/);
  assert.match(bosnia.whatChanged, /尚需三份批准.*至少兩份.*會員國/);
  assert.ok(bosnia.keyPoints.some((point) => /歐盟不計入三個會員國批准門檻/.test(point)));

  const ftc = updatesById.get("us-ftc-personalized-pricing-compensation-inquiry-2026");
  assert.equal(ftc.date, "2026-10-28");
  assert.match(ftc.summary, /Section 6\(b\).*45 日.*尚非違法認定或新的.*規則/);
  assert.match(ftc.whatChanged, /九家公司.*消費者價格.*工作者報酬/);
  assert.match(ftc.businessImpact, /不能把調查誤報為全面禁止個人化定價/);
  assert.equal(ftc.verifiedAt, "2026-10-31");
});

test("FSB final sound practices preserve non-binding status and agentic AI controls", async () => {
  const regulations = await readRegulations();
  const practices = regulations.find(
    (regulation) => regulation.id === "fsb-responsible-ai-adoption-sound-practices-2026",
  );

  assert.equal(practices.statusGroup, "指引");
  assert.match(practices.status, /最終報告.*非拘束性/);
  assert.match(practices.promulgationDate, /2026-10-15.*取代.*諮詢版/);
  assert.match(practices.effectiveDate, /非拘束性國際標準.*無法定生效日/);
  assert.match(practices.articleCount, /75 頁.*12 項良好實務/);
  assert.match(practices.transition, /沒有法定過渡期.*不免除.*所在地法律/);
  assert.ok(practices.keyPoints.some((point) => /control plane.*kill switch/.test(point)));
  assert.ok(practices.keyPoints.some((point) => /第三方治理.*內嵌 AI.*超出風險胃納/.test(point)));
  assert.ok(practices.keyPoints.some((point) => /不是拘束性國際標準.*不取代/.test(point)));
  assert.equal(new URL(practices.sourceUrl).hostname, "www.fsb.org");
  assert.equal(practices.verifiedAt, "2026-10-16");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "fsb-responsible-ai-adoption-sound-practices-2026",
  );
  assert.equal(update.date, "2026-10-15");
  assert.equal(update.verifiedAt, "2026-10-16");
  assert.match(update.whatChanged, /可稽核文件.*代理式與多代理系統控制/);
  assert.match(update.businessImpact, /不會自動符合各地法律.*不免除/);
});

test("ISO 27090 is recorded as a published voluntary AI cybersecurity guide", async () => {
  const regulations = await readRegulations();
  const standard = regulations.find(
    (regulation) => regulation.id === "iso-iec-27090-ai-cybersecurity-2026",
  );

  assert.ok(standard);
  assert.equal(standard.statusGroup, "指引");
  assert.match(standard.status, /已發布.*自願採用/);
  assert.match(standard.promulgationDate, /2026-10-14.*Stage 60.60/);
  assert.match(standard.effectiveDate, /自願性指引.*無法定生效日/);
  assert.match(standard.articleCount, /56 頁.*第 1 版/);
  assert.match(standard.transition, /取代先前出版作業中紀錄.*沒有法定寬限期/);
  assert.ok(standard.keyPoints.some((point) => /資料投毒.*模型竊取/.test(point)));
  assert.ok(standard.keyPoints.some((point) => /不等於取得認證.*免除法律義務/.test(point)));
  assert.equal(standard.verifiedAt, "2026-10-16");
  assert.equal(
    regulations.some(
      (regulation) => regulation.id === "iso-iec-27090-ai-cybersecurity-under-publication-2026",
    ),
    false,
  );

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "iso-iec-27090-ai-cybersecurity-2026",
  );
  assert.equal(update.date, "2026-10-14");
  assert.equal(update.verifiedAt, "2026-10-16");
  assert.match(update.whatChanged, /Stage 60.60.*56 頁.*取代舊出版中紀錄/);
  assert.equal(
    updates.some(
      (entry) => entry.id === "iso-iec-27090-ai-cybersecurity-under-publication-2026",
    ),
    false,
  );
});

test("NIST agent incident practices preserve voluntary scope and reporting distinctions", async () => {
  const regulations = await readRegulations();
  const practices = regulations.find(
    (regulation) => regulation.id === "nist-si-agent-incident-readiness-response-2026",
  );

  assert.equal(practices.statusGroup, "指引");
  assert.match(practices.status, /Version 1\.0.*自願採用/);
  assert.match(practices.promulgationDate, /2026-10-16.*PP-26-4396/);
  assert.match(practices.effectiveDate, /自願性指引.*未新增法定通報義務/);
  assert.match(practices.articleCount, /14 頁.*5 階段.*10 項關鍵實務/);
  assert.match(practices.transition, /適用法律.*通報.*自願措施.*尚待研究的嚴重度分數/);
  assert.match(practices.scope, /有限人類監督.*長時程任務.*多代理.*模型權重/);
  assert.ok(practices.keyPoints.some((point) => /敵對提示注入.*不屬此定義的主要成因.*資安事故/.test(point)));
  assert.ok(practices.keyPoints.some((point) => /模型權重.*checkpoint.*工具調用.*防竄改/.test(point)));
  assert.ok(practices.keyPoints.some((point) => /法定通報.*自願.*不是新的統一法定期限/.test(point)));
  assert.equal(new URL(practices.sourceUrl).hostname, "www.nist.gov");
  assert.equal(practices.verifiedAt, "2026-10-17");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "nist-si-agent-incident-readiness-response-2026",
  );
  assert.equal(update.date, "2026-10-16");
  assert.equal(update.verifiedAt, "2026-10-17");
  assert.match(update.whatChanged, /SI control incident.*near-miss.*Version 1\.0/);
  assert.match(update.businessImpact, /一般 SOC.*法定通報.*自願分享.*不能.*完成法律義務/);
  assert.ok(update.keyPoints.some((point) => /尚未建立統一事故嚴重度分數.*後續研究/.test(point)));
});

test("EU AI-generated content transparency code preserves voluntary status and Article 50 distinction", async () => {
  const regulations = await readRegulations();
  const code = regulations.find(
    (regulation) => regulation.id === "eu-ai-generated-content-transparency-code-2026",
  );

  assert.equal(code.statusGroup, "指引");
  assert.match(code.status, /自願/);
  assert.match(code.promulgationDate, /2026-06-10.*2026-07-08.*2026-07-09/);
  assert.match(code.effectiveDate, /2026-08-02.*守則本身屬自願性/);
  assert.match(code.articleCount, /2 部分.*附錄 I/);
  assert.match(code.transition, /未簽署者.*同等充分措施/);
  assert.ok(code.keyPoints.some((point) => /圖示.*可選.*法定標示義務.*不是自願/.test(point)));
  assert.ok(code.keyPoints.some((point) => /不構成決定性合規證據/.test(point)));
  assert.equal(code.verifiedAt, "2026-10-13");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "eu-ai-generated-content-transparency-code-implementation-2026",
  );
  assert.equal(update.date, "2026-10-12");
  assert.match(update.whatChanged, /沒有新增 Article 50 義務、罰則或適用日/);
  assert.match(update.keyPoints.at(-1), /官方專頁更新日.*不是守則制定、生效或新增企業義務/);
});

test("September guidance and REDATA preserve status, dates and conditional benefits", async () => {
  const regulations = await readRegulations();
  const byId = new Map(regulations.map((regulation) => [regulation.id, regulation]));
  const taiwan = byId.get("taiwan-frontier-ai-cybersecurity-policy");
  const uk = byId.get("uk-ai-risk-management-toolkit");
  const brazil = byId.get("brazil-redata-ai-datacenter-law-2026");

  assert.equal(taiwan.statusGroup, "指引");
  assert.equal(taiwan.promulgationDate, "2026-09-04");
  assert.match(taiwan.articleCount, /3 頁.*7 項/);
  assert.match(taiwan.transition, /不得推定/);
  assert.equal(uk.statusGroup, "指引");
  assert.equal(uk.promulgationDate, "2026-09-08");
  assert.match(uk.articleCount, /9 節.*4 附錄/);
  assert.match(uk.scope, /不是.*新企業 AI 法/);
  assert.equal(brazil.statusGroup, "生效");
  assert.match(brazil.articleCount, /^5 條/);
  assert.match(brazil.promulgationDate, /2026-09-15.*DOU 號外/);
  assert.match(brazil.effectiveDate, /2026-09-15.*資格核准/);
  assert.match(brazil.nextDeadline, /2026-12-31.*IPI/);
  assert.ok(brazil.keyPoints.some((point) => /產品價值的 2%.*不是營收/.test(point)));
  assert.ok(brazil.keyPoints.some((point) => /五年.*2026-12-31.*不可/.test(point)));

  const updates = await readJson("data/updates.json");
  for (const [id, date] of [
    ["taiwan-frontier-ai-cybersecurity-policy-2026", "2026-09-04"],
    ["uk-ai-risk-management-toolkit-2026", "2026-09-08"],
    ["brazil-redata-ai-datacenter-law-2026", "2026-09-15"],
  ]) {
    const update = updates.find((entry) => entry.id === id);
    assert.equal(update.date, date, `${id} must use its publication date`);
  }
  assert.equal(byId.size, regulations.length, "duplicate regulation id");
  assert.equal(new Set(updates.map((entry) => entry.id)).size, updates.length, "duplicate update id");
});

test("Canadian agentic AI guide preserves public-sector scope and operational controls", async () => {
  const regulations = await readRegulations();
  const guide = regulations.find((regulation) => regulation.id === "canada-agentic-ai-use-guide");

  assert.equal(guide.statusGroup, "指引");
  assert.match(guide.promulgationDate, /2026-09-15.*官方頁面日期/);
  assert.match(guide.effectiveDate, /非一般企業法律/);
  assert.match(guide.articleCount, /6 節.*2 項.*13 組/);
  assert.match(guide.scope, /聯邦部門.*供應商.*不創設普遍法定義務/);
  assert.ok(guide.keyPoints.some((point) => /唯讀.*唯一代理身分/.test(point)));
  assert.ok(guide.keyPoints.some((point) => /狀態變更.*人工覆核/.test(point)));
  assert.ok(guide.keyPoints.some((point) => /外部.*指令.*停用機制/.test(point)));

  const updates = await readJson("data/updates.json");
  const update = updates.find((entry) => entry.id === "canada-agentic-ai-use-guide-2026");
  assert.equal(update.date, "2026-09-15");
  assert.equal(update.verifiedAt, "2026-09-20");
  assert.match(update.businessImpact, /不是一般私人企業新法/);
});

test("China AI trustworthiness standard preserves recommended status and official structure", async () => {
  const regulations = await readRegulations();
  const standard = regulations.find(
    (regulation) => regulation.id === "china-ai-trustworthiness-general-rules-gbt-47507",
  );

  assert.equal(standard.statusGroup, "指引");
  assert.equal(standard.type, "推薦性國家標準");
  assert.equal(standard.promulgationDate, "2026-04-30");
  assert.match(standard.effectiveDate, /2026-08-01.*非強制法規/);
  assert.match(standard.articleCount, /23 頁.*5 章.*20 項.*18 類/);
  assert.match(standard.structure, /28 項術語.*20 項.*附錄 A/);
  assert.match(standard.transition, /沒有法定.*獨立罰則/);
  assert.ok(standard.keyPoints.some((point) => /不要求所有系統.*20 項/.test(point)));
  assert.ok(standard.keyPoints.some((point) => /推薦性國家標準.*不得.*強制義務/.test(point)));
  assert.equal(
    new URL(standard.sourceUrl).hostname,
    "openstd.samr.gov.cn",
  );
  assert.equal(standard.verifiedAt, "2026-09-21");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "china-ai-trustworthiness-standard-gbt47507-2026",
  );
  assert.equal(update.date, "2026-08-01");
  assert.equal(update.verifiedAt, "2026-09-21");
  assert.match(update.businessImpact, /推薦性而非強制性/);
});

test("China open-source model platform standard preserves recommended status and official scope", async () => {
  const regulations = await readRegulations();
  const standard = regulations.find(
    (regulation) => regulation.id === "china-open-source-model-platform-gbt-48110",
  );

  assert.equal(standard.statusGroup, "指引");
  assert.equal(standard.type, "推薦性國家標準");
  assert.equal(standard.promulgationDate, "2026-08-28");
  assert.match(standard.effectiveDate, /2026-12-01.*非強制法規/);
  assert.match(standard.articleCount, /不適用.*不以法條編號.*未揭示頁數/);
  assert.match(standard.structure, /平台管理.*開源資料集管理.*開源模型管理.*貢獻者服務.*開發者服務/);
  assert.match(standard.scope, /規劃、建設、運行與維護/);
  assert.match(standard.transition, /沒有獨立罰則.*不能取代/);
  assert.ok(standard.keyPoints.some((point) => /推薦性國家標準.*不得.*強制法規/.test(point)));
  assert.ok(standard.keyPoints.some((point) => /資料與模型來源.*開源授權.*內容標識/.test(point)));
  assert.equal(new URL(standard.sourceUrl).hostname, "std.samr.gov.cn");
  assert.equal(standard.verifiedAt, "2026-09-23");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "china-open-source-model-platform-standard-2026",
  );
  assert.equal(update.date, "2026-08-28");
  assert.equal(update.verifiedAt, "2026-09-23");
  assert.match(update.businessImpact, /推薦性 GB\/T.*不會.*自行產生罰鍰/);
});

test("OECD responsible AI due diligence guide preserves voluntary status and six-step scope", async () => {
  const regulations = await readRegulations();
  const guide = regulations.find(
    (regulation) => regulation.id === "oecd-responsible-ai-due-diligence-guidance-2026",
  );

  assert.equal(guide.statusGroup, "指引");
  assert.match(guide.type, /自願性/);
  assert.match(guide.promulgationDate, /2026-02-19.*2026-05/);
  assert.match(guide.effectiveDate, /自願性指引/);
  assert.match(guide.articleCount, /61 頁.*2 章.*6 步驟.*17.*7 表/);
  assert.match(guide.scope, /AI 輸入供應商.*設計.*開發.*下游組織/);
  assert.match(guide.transition, /不能單獨.*法律合規藍圖/);
  assert.ok(guide.keyPoints.some((point) => /造成、促成或直接連結/.test(point)));
  assert.ok(guide.keyPoints.some((point) => /國家聯絡點.*最終聲明/.test(point)));
  assert.equal(new URL(guide.sourceUrl).hostname, "www.oecd.org");
  assert.equal(guide.verifiedAt, "2026-09-22");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "oecd-responsible-ai-due-diligence-guidance-2026",
  );
  assert.equal(update.date, "2026-02-19");
  assert.equal(update.verifiedAt, "2026-09-22");
  assert.match(update.businessImpact, /不會自行產生罰鍰/);
  assert.match(update.businessImpact, /國家聯絡點/);
});

test("UK Google Search AI measures preserve final and draft legal status", async () => {
  const regulations = await readRegulations();
  const requirement = regulations.find(
    (regulation) => regulation.id === "uk-google-search-publisher-ai-conduct-requirement",
  );

  assert.equal(requirement.statusGroup, "生效");
  assert.equal(requirement.promulgationDate, "2026-06-03");
  assert.match(requirement.effectiveDate, /2026-12-03.*2027-03-03/);
  assert.match(requirement.articleCount, /9 段.*5 頁.*47 頁/);
  assert.match(requirement.scope, /直接受規範者.*Google.*出版者.*不.*直接義務主體/);
  assert.match(requirement.transition, /2030-10-10/);
  assert.ok(requirement.keyPoints.some((point) => /Gemini Assistant.*Vertex AI API/.test(point)));
  assert.ok(requirement.keyPoints.some((point) => /不得.*降權/.test(point)));
  assert.equal(requirement.verifiedAt, "2026-12-04");

  const updates = await readJson("data/updates.json");
  const commencement = updates.find(
    (entry) => entry.id === "uk-google-search-publisher-ai-commencement-2026",
  );
  assert.equal(commencement.date, "2026-12-03");
  assert.match(commencement.keyDate, /2027-03-03.*逐頁/);
  assert.match(commencement.affectedCompanies, /Google 是直接義務主體/);
  const consultation = updates.find(
    (entry) => entry.id === "uk-cma-ai-search-user-choice-consultation-2026",
  );
  assert.equal(consultation.date, "2026-09-23");
  assert.equal(consultation.verifiedAt, "2026-09-24");
  assert.match(consultation.keyDate, /2026-10-09 17:00/);
  assert.match(consultation.summary, /AI 助理.*仍在諮詢.*尚未/);
  assert.match(consultation.whatChanged, /18 段.*6 個月.*尚未正式施加/);
  assert.match(consultation.businessImpact, /不得把草案當作已生效義務/);
});

test("Singapore healthcare AI guide preserves sector scope and non-statutory status", async () => {
  const regulations = await readRegulations();
  const guide = regulations.find(
    (regulation) => regulation.id === "singapore-healthcare-ai-guidelines-2",
  );

  assert.equal(guide.statusGroup, "指引");
  assert.match(guide.promulgationDate, /2026-03-10.*2026-03-13/);
  assert.match(guide.effectiveDate, /沒有獨立法定生效日/);
  assert.match(guide.articleCount, /42 頁.*10 章.*7 項.*3 類/);
  assert.match(guide.scope, /Clinical.*Clinical-Ops.*Ops.*IMDA/);
  assert.match(guide.transition, /不能取代.*Health Products Act.*PDPA/);
  assert.ok(guide.keyPoints.some((point) => /Clinical.*Clinical-Ops.*人類監督/.test(point)));
  assert.ok(guide.keyPoints.some((point) => /紅隊測試.*RAG/.test(point)));
  assert.ok(guide.keyPoints.some((point) => /AI-MD.*SaMD.*HSA 註冊/.test(point)));
  assert.equal(guide.verifiedAt, "2026-09-26");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "singapore-healthcare-ai-guidelines-2-2026",
  );
  assert.equal(update.date, "2026-03-10");
  assert.equal(update.verifiedAt, "2026-09-26");
  assert.match(update.businessImpact, /不是獨立強制法規.*不能.*替代證明/);
});

test("Brazil human-research AI guide preserves voluntary status and MARIAH controls", async () => {
  const regulations = await readRegulations();
  const guide = regulations.find(
    (regulation) => regulation.id === "brazil-inaep-ai-human-research-ethics-guide-2026",
  );

  assert.equal(guide.statusGroup, "指引");
  assert.equal(guide.promulgationDate, "2026-09-25");
  assert.match(guide.effectiveDate, /不具獨立法律拘束力/);
  assert.match(guide.articleCount, /指南 41 頁.*10 章.*參考手冊 159 頁.*MARIAH 57 頁.*6 部/);
  assert.match(guide.scope, /人類研究.*企業供應商.*不是一般企業 AI 法/);
  assert.match(guide.transition, /2026-10-15.*2027-03-31.*不能取代.*不得視為新法/);
  assert.match(guide.nextDeadline, /2027-03-31.*官方表單/);
  assert.ok(guide.keyPoints.some((point) => /低、普通、高及關鍵四級.*累加/.test(point)));
  assert.ok(guide.keyPoints.some((point) => /質化 A 版.*5 個.*量化 B 版.*7 個.*275／304/.test(point)));
  assert.ok(guide.keyPoints.some((point) => /人類監督.*實際否決/.test(point)));
  assert.equal(new URL(guide.sourceUrl).hostname, "www.gov.br");
  assert.equal(guide.verifiedAt, "2026-10-19");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "brazil-inaep-ai-human-research-guide-2026",
  );
  assert.equal(update.date, "2026-09-25");
  assert.equal(update.verifiedAt, "2026-09-29");
  assert.match(update.summary, /四級風險.*並非新法/);
  assert.match(update.businessImpact, /不具拘束力.*自主採用.*不會排除/);
  assert.match(update.keyDate, /固定起迄日.*尚待官方公告/);

  const consultationUpdate = updates.find(
    (entry) => entry.id === "brazil-inaep-ai-human-research-consultation-2026",
  );
  assert.equal(consultationUpdate.date, "2026-10-15");
  assert.equal(consultationUpdate.verifiedAt, "2026-10-19");
  assert.match(consultationUpdate.keyDate, /2026-10-15.*2027-03-31.*官方表單/);
  assert.match(consultationUpdate.summary, /公開諮詢.*不是新法/);
  assert.match(consultationUpdate.businessImpact, /不能把諮詢版.*具拘束力新法/);
});

test("FDA GenAI medical-device paper preserves consultation-only status and deadline", async () => {
  const regulations = await readRegulations();
  const paper = regulations.find(
    (regulation) => regulation.id === "us-fda-genai-medical-device-discussion-paper-2026",
  );

  assert.equal(paper.statusGroup, "草案");
  assert.match(paper.status, /公開諮詢截止日.*非草案指引/);
  assert.match(paper.promulgationDate, /2026-08-18.*FDA-2026-N-7874/);
  assert.match(paper.effectiveDate, /不是草案或最終指引.*未提出或實施政策變更/);
  assert.match(paper.articleCount, /31 頁.*8 節.*2 個附錄.*26 個討論問題/);
  assert.match(paper.transition, /2026-10-19.*未列出截止時區.*尚未公布後續規則、指引或過渡期/);
  assert.match(paper.scope, /符合 FD&C Act 醫療器材定義.*不因使用生成式 AI 就自動納入/);
  assert.ok(paper.keyPoints.some((point) => /只供討論.*不是草案或最終指引/.test(point)));
  assert.ok(paper.keyPoints.some((point) => /雙軸.*action-directing.*action-taking/.test(point)));
  assert.ok(paper.keyPoints.some((point) => /benchmarking.*clinical confirmation.*不得先當成/.test(point)));
  assert.ok(paper.keyPoints.some((point) => /代理式裝置.*提示注入/.test(point)));
  assert.equal(new URL(paper.sourceUrl).hostname, "www.fda.gov");
  assert.equal(paper.verifiedAt, "2026-10-19");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "us-fda-genai-medical-device-feedback-deadline-2026",
  );
  assert.equal(update.date, "2026-10-19");
  assert.equal(update.verifiedAt, "2026-10-19");
  assert.match(update.summary, /10 月 19 日為意見截止日.*不是草案指引、規則或政策變更/);
  assert.match(update.businessImpact, /不是現行強制門檻.*既有 FD&C Act/);
});

test("EU copyright consultation and Brazil AI child-safety law preserve legal status", async () => {
  const regulations = await readRegulations();
  const brazil = regulations.find(
    (regulation) => regulation.id === "brazil-ai-child-sexual-violence-law-15487-2026",
  );

  assert.equal(brazil.statusGroup, "生效");
  assert.match(brazil.promulgationDate, /2026-08-06.*2026-08-07.*DOU/);
  assert.match(brazil.effectiveDate, /2026-08-07.*立即生效/);
  assert.match(brazil.articleCount, /7 條.*5 部/);
  assert.match(brazil.scope, /真實或虛構.*AI.*一般模型.*不.*當然負刑責/);
  assert.match(brazil.transition, /沒有另設企業過渡期.*嚴格責任/);
  assert.ok(brazil.keyPoints.some((point) => /第 241-C 條.*3 至 5 年/.test(point)));
  assert.ok(brazil.keyPoints.some((point) => /第 241-D 條.*三分之一至三分之二/.test(point)));
  assert.ok(brazil.keyPoints.some((point) => /48 小時.*證據保管鏈/.test(point)));
  assert.equal(new URL(brazil.sourceUrl).hostname, "www.planalto.gov.br");
  assert.equal(brazil.verifiedAt, "2026-09-30");

  const updates = await readJson("data/updates.json");
  const brazilUpdate = updates.find(
    (entry) => entry.id === "brazil-ai-child-sexual-violence-law-15487-2026",
  );
  assert.equal(brazilUpdate.date, "2026-08-07");
  assert.equal(brazilUpdate.verifiedAt, "2026-09-30");
  assert.match(brazilUpdate.businessImpact, /並非.*一般嚴格責任.*分別核對/);

  const euConsultation = updates.find(
    (entry) => entry.id === "eu-copyright-generative-ai-targeted-consultation-2026",
  );
  assert.equal(euConsultation.date, "2026-09-29");
  assert.equal(euConsultation.verifiedAt, "2026-09-30");
  assert.match(euConsultation.summary, /只是諮詢.*不是新法或新增義務/);
  assert.match(euConsultation.keyDate, /2026-11-03.*尚未決定/);
  assert.match(euConsultation.whatChanged, /生成式 AI.*表演者仿冒.*研究領域著作權/);
  assert.match(euConsultation.businessImpact, /沒有立即改變.*不能當作已通過/);
  assert.equal(
    new URL(euConsultation.sourceUrl).hostname,
    "digital-strategy.ec.europa.eu",
  );
});

test("Taiwan AI impact assessments 2.0 preserve non-binding status and scoring limits", async () => {
  const regulations = await readRegulations();
  const reports = regulations.find(
    (regulation) => regulation.id === "taiwan-ai-child-human-rights-gender-impact-assessments-2-2026",
  );

  assert.equal(reports.statusGroup, "指引");
  assert.match(reports.promulgationDate, /2026-09-30.*1157001574/);
  assert.match(reports.effectiveDate, /不創設獨立法律義務/);
  assert.match(reports.articleCount, /52 頁.*50 頁.*49 頁.*18 項/);
  assert.match(reports.transition, /沒有重做.*問卷.*不是政府政策決定或行政承諾/);
  assert.match(reports.scope, /不是強制檢核表.*一般企業 AI 法/);
  assert.ok(reports.keyPoints.some((point) => /18\.62/.test(point)));
  assert.ok(reports.keyPoints.some((point) => /19\.11/.test(point)));
  assert.ok(reports.keyPoints.some((point) => /19\.52/.test(point)));
  assert.ok(reports.keyPoints.some((point) => /不是法律上的風險分類.*不能.*直接比較/.test(point)));
  assert.equal(new URL(reports.sourceUrl).hostname, "moda.gov.tw");
  assert.equal(reports.verifiedAt, "2026-10-01");

  const updates = await readJson("data/updates.json");
  const update = updates.find((entry) => entry.id === "taiwan-ai-impact-assessments-2-2026");
  assert.equal(update.date, "2026-09-30");
  assert.equal(update.verifiedAt, "2026-10-01");
  assert.match(update.summary, /非拘束性政策評估.*不是新法或強制風險分級/);
  assert.match(update.businessImpact, /不創設法律義務.*現行.*仍須逐案適用/);
});

test("EU KIDS Act proposal preserves draft status and AI child-safety obligations", async () => {
  const regulations = await readRegulations();
  const proposal = regulations.find((regulation) => regulation.id === "eu-kids-act-proposal-2026");

  assert.equal(proposal.statusGroup, "草案");
  assert.match(proposal.promulgationDate, /2026-09-17.*COM\(2026\) 681.*2026\/0286/);
  assert.match(proposal.effectiveDate, /尚未生效.*第 43 條.*6 個月/);
  assert.match(proposal.articleCount, /43 條.*9 章.*99 頁/);
  assert.match(proposal.transition, /2026-12-03.*議會與理事會審議.*第 5 條.*6 個月.*12 個月.*不得當作現行法/);
  assert.match(proposal.scope, /AI 伴侶.*一般對話式聊天機器人.*境外.*微型及小型企業.*沒有一般豁免/);
  assert.ok(proposal.keyPoints.some((point) => /情感依賴.*先前對話預設不得/.test(point)));
  assert.ok(proposal.keyPoints.some((point) => /上市.*前.*評估.*上市後監測/.test(point)));
  assert.ok(proposal.keyPoints.some((point) => /不得自動啟用.*不得鼓勵.*隨時.*退出/.test(point)));
  assert.ok(proposal.keyPoints.some((point) => /2026-12-03.*不是法規生效日/.test(point)));
  assert.ok(proposal.keyPoints.some((point) => /仍待.*審議.*不得.*已生效/.test(point)));
  assert.match(proposal.nextDeadline, /2026-12-03.*公開意見截止日.*布魯塞爾時間午夜.*尚無確定生效/);
  assert.equal(new URL(proposal.sourceUrl).hostname, "eur-lex.europa.eu");
  assert.equal(proposal.verifiedAt, "2026-11-11");

  const updates = await readJson("data/updates.json");
  const update = updates.find((entry) => entry.id === "eu-kids-act-ai-child-safety-proposal-2026");
  assert.equal(update.date, "2026-09-17");
  assert.equal(update.verifiedAt, "2026-10-02");
  assert.match(update.summary, /43 條.*尚未生效/);
  assert.match(update.businessImpact, /小微企業沒有全面豁免.*不能先當作已生效法/);

  const consultation = updates.find(
    (entry) => entry.id === "eu-kids-act-feedback-consultation-2026",
  );
  assert.equal(consultation.date, "2026-10-02");
  assert.equal(consultation.verifiedAt, "2026-11-11");
  assert.match(consultation.keyDate, /2026-12-03.*布魯塞爾時間午夜.*沒有因此產生法規生效日/);
  assert.match(consultation.summary, /回饋窗口.*仍未通過或生效/);
  assert.match(consultation.businessImpact, /沒有讓 KIDS Act 成為現行法.*有限期.*政策參與窗口/);
  assert.equal(new URL(consultation.sourceUrl).hostname, "digital-strategy.ec.europa.eu");
});

test("Japan AI regulatory-barrier request preserves its consultation-only status", async () => {
  const regulations = await readRegulations();
  const act = regulations.find((regulation) => regulation.id === "japan-ai-act");

  assert.equal(act.statusGroup, "生效");
  assert.equal(act.articleCount, "28 條");
  assert.match(act.effectiveDate, /2025-06-04.*2025-09-01.*全面/);
  assert.doesNotMatch(act.nextDeadline, /2026-10-30/);

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "japan-ai-regulatory-barriers-information-request-2026",
  );
  assert.equal(update.date, "2026-10-02");
  assert.equal(update.verifiedAt, "2026-10-04");
  assert.match(update.keyDate, /2026-10-19.*2026-10-30 17:00/);
  assert.match(update.affectedCompanies, /LLM.*多模態.*代理式.*實體 AI/);
  assert.match(update.summary, /政策研究.*不是修法、豁免或新企業義務/);
  assert.match(update.businessImpact, /不會暫停現行法.*保證修法.*安全港/);
  assert.equal(new URL(update.sourceUrl).hostname, "www8.cao.go.jp");
});

test("Japan generative-AI IP code remains voluntary and preserves its public scope", async () => {
  const regulations = await readRegulations();
  const code = regulations.find(
    (regulation) => regulation.id === "japan-generative-ai-ip-transparency-principles-code-2026",
  );

  assert.equal(code.statusGroup, "指引");
  assert.match(code.status, /已發布.*自願接受/);
  assert.match(code.promulgationDate, /2026-08-25.*2026-09-08.*2026-10-22/);
  assert.match(code.effectiveDate, /自願採用.*2026-10-26.*已開始受理/);
  assert.match(code.articleCount, /無條文.*4 部分.*3 項原則.*408KB/);
  assert.match(code.transition, /comply or explain.*沒有法定過渡期、罰則或強制揭露.*2026-10-26.*PDF.*電子郵件.*名單頁/);
  assert.match(code.scope, /公眾.*境外業者.*日本.*單一法人或個人.*不在定義內/);
  assert.ok(code.keyPoints.some((point) => /原則一.*網站.*任何人可閱覽/.test(point)));
  assert.ok(code.keyPoints.some((point) => /原則二.*訴訟、調停、ADR.*URL/.test(point)));
  assert.ok(code.keyPoints.some((point) => /comply or explain.*不強制揭露營業秘密.*不能把守則誤標為法定義務或政府認證/.test(point)));
  assert.match(code.nextDeadline, /2026-10-26.*開始受理.*尚未設定截止日/);
  assert.equal(new URL(code.sourceUrl).hostname, "www.cas.go.jp");
  assert.equal(code.verifiedAt, "2026-10-26");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "japan-generative-ai-ip-transparency-principles-code-notice-2026",
  );
  assert.equal(update.date, "2026-10-26");
  assert.equal(update.verifiedAt, "2026-10-26");
  assert.match(update.keyDate, /2026-08-25.*2026-09-08.*2026-10-22.*2026-10-26.*尚無截止日/);
  assert.match(update.summary, /comply or explain.*自願接受.*沒有罰則.*不是著作權法修正或政府合規認證/);
  assert.match(update.businessImpact, /未接受本身不是違法.*不等於著作權合規安全港/);
});

test("US terminology order preserves statutory scope and historical documents", async () => {
  const regulations = await readRegulations();
  const order = regulations.find(
    (regulation) => regulation.id === "us-super-intelligence-terminology-executive-order-2026",
  );

  assert.equal(order.statusGroup, "生效");
  assert.equal(order.promulgationDate, "2026-09-29");
  assert.match(order.effectiveDate, /2026-09-29.*行政機關/);
  assert.equal(order.articleCount, "4 節");
  assert.match(order.transition, /非法律文件.*不要求改寫既有法規.*60 日/);
  assert.match(order.scope, /15 U\.S\.C\. § 9401\(3\).*不自行修正.*不直接對一般私人企業/);
  assert.match(order.nextDeadline, /2026-11-28.*60 日/);
  assert.ok(order.keyPoints.some((point) => /SI.*既有 AI 法定定義.*不能.*推定.*擴張/.test(point)));
  assert.ok(order.keyPoints.some((point) => /不創設.*私人.*權利.*一般私人企業/.test(point)));
  assert.equal(new URL(order.sourceUrl).hostname, "www.whitehouse.gov");
  assert.equal(order.verifiedAt, "2026-10-02");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "us-super-intelligence-terminology-executive-order-2026",
  );
  assert.equal(update.date, "2026-09-29");
  assert.equal(update.verifiedAt, "2026-10-02");
  assert.match(update.summary, /不改寫既有法規、契約或補助.*未直接新增私人企業義務/);
  assert.match(update.businessImpact, /不是新的產品安全.*罰鍰制度/);
});

test("Singapore audit AI guidance preserves professional accountability and soft-law status", async () => {
  const regulations = await readRegulations();
  const guidance = regulations.find(
    (regulation) => regulation.id === "singapore-acra-audit-ai-responsible-guidance-2026",
  );

  assert.equal(guidance.statusGroup, "指引");
  assert.equal(guidance.promulgationDate, "2026-10-02");
  assert.match(guidance.effectiveDate, /無獨立法定生效日/);
  assert.match(guidance.articleCount, /10 頁.*7 節.*5 項核心考量/);
  assert.match(guidance.transition, /沒有法定過渡期、獨立罰則或安全港.*不取代.*審計準則.*PDPA/);
  assert.match(guidance.scope, /審計人員.*會計師事務所.*AI 製作或協助製作的資訊/);
  assert.ok(guidance.keyPoints.some((point) => /專業判斷不能委派給 AI.*原始來源/.test(point)));
  assert.ok(guidance.keyPoints.some((point) => /最終責任/.test(point)));
  assert.ok(guidance.keyPoints.some((point) => /提示詞.*重要假設.*重大修訂/.test(point)));
  assert.ok(guidance.keyPoints.some((point) => /模型訓練.*事務所核准/.test(point)));
  assert.equal(new URL(guidance.sourceUrl).hostname, "www.acra.gov.sg");
  assert.equal(guidance.verifiedAt, "2026-10-06");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "singapore-acra-audit-ai-responsible-guidance-2026",
  );
  assert.equal(update.date, "2026-10-02");
  assert.equal(update.verifiedAt, "2026-10-06");
  assert.match(update.summary, /非拘束性指引.*沒有獨立罰則或合規安全港/);
  assert.match(update.businessImpact, /不是法律、認證或安全港.*品質檢查與監理溝通/);
});

test("OECD EL-MAP preserves its non-binding status and full health AI action structure", async () => {
  const regulations = await readRegulations();
  const elMap = regulations.find(
    (regulation) => regulation.id === "oecd-el-map-health-ai-action-plan-2026",
  );

  assert.equal(elMap.statusGroup, "指引");
  assert.equal(elMap.promulgationDate, "2026-10-07");
  assert.match(elMap.effectiveDate, /非法律、非 OECD 理事會建議.*無獨立法定生效日/);
  assert.match(elMap.articleCount, /39 頁.*4 章.*10 項優先行動.*1 項衡量與協調/);
  assert.match(elMap.transition, /沒有法定過渡期、直接罰則、認證或安全港.*不必然代表會員國正式立場/);
  assert.match(elMap.scope, /政府.*監管機關.*醫療體系.*企業.*跨境醫療體系/);
  assert.ok(elMap.keyPoints.some((point) => /全生命週期.*設計開發.*上市後監測.*退場/.test(point)));
  assert.ok(elMap.keyPoints.some((point) => /經濟評估.*總持有成本/.test(point)));
  assert.ok(elMap.keyPoints.some((point) => /目前尚非正式標準或企業合規認證/.test(point)));
  assert.equal(new URL(elMap.sourceUrl).hostname, "www.oecd.org");
  assert.equal(elMap.verifiedAt, "2026-10-07");

  const updates = await readJson("data/updates.json");
  const update = updates.find((entry) => entry.id === "oecd-el-map-health-ai-action-plan-2026");
  assert.equal(update.date, "2026-10-07");
  assert.equal(update.verifiedAt, "2026-10-07");
  assert.match(update.summary, /十項行動.*非拘束性.*不是 OECD 理事會建議、認證或安全港/);
  assert.match(update.businessImpact, /不會立即改變.*不能取代上市核准或形成合規推定/);
});

test("MAS AI risk guidelines and UK healthcare response preserve phased legal status", async () => {
  const regulations = await readRegulations();
  const mas = regulations.find(
    (regulation) => regulation.id === "singapore-mas-ai-risk-management-guidelines-2026",
  );
  const uk = regulations.find(
    (regulation) => regulation.id === "uk-healthcare-ai-regulatory-recommendations-2026",
  );

  assert.equal(mas.statusGroup, "即將生效");
  assert.match(mas.effectiveDate, /2027-10-07.*第 3–4 節.*2028-10-07.*第 5–6 節/);
  assert.match(mas.articleCount, /30 頁.*6 節.*65 個編號段落/);
  assert.match(mas.transition, /一年準備.*2027-10-07.*再有一年.*2028-10-07/);
  assert.ok(mas.keyPoints.some((point) => /高重大性.*獨立.*正式驗證.*kill-switch/.test(point)));
  assert.ok(mas.keyPoints.some((point) => /第三方 AI.*不承接.*最終責任/.test(point)));
  assert.equal(new URL(mas.sourceUrl).hostname, "www.mas.gov.sg");
  assert.equal(mas.verifiedAt, "2026-10-09");

  assert.match(uk.status, /44 項建議全數接受.*落實中/);
  assert.match(uk.promulgationDate, /2026-09-10.*2026-10-06/);
  assert.match(uk.effectiveDate, /政策回應不自行修法/);
  assert.match(uk.articleCount, /44 項建議.*42 頁政府回應.*119 頁原始報告/);
  assert.match(uk.nextDeadline, /2026-12.*PCCP.*2027 年春季/);
  assert.ok(uk.keyPoints.some((point) => /民事罰款.*不得當作目前已生效/.test(point)));
  assert.equal(new URL(uk.sourceUrl).hostname, "www.gov.uk");
  assert.equal(uk.verifiedAt, "2026-10-09");

  const updates = await readJson("data/updates.json");
  const masUpdate = updates.find(
    (entry) => entry.id === "singapore-mas-ai-risk-management-guidelines-2026",
  );
  const ukUpdate = updates.find(
    (entry) => entry.id === "uk-government-response-healthcare-ai-regulation-2026",
  );
  const australiaUpdate = updates.find(
    (entry) => entry.id === "australia-frontier-ai-national-standards-legislation-2026",
  );

  assert.equal(masUpdate.date, "2026-10-07");
  assert.match(masUpdate.keyDate, /2027-10-07.*2028-10-07/);
  assert.equal(masUpdate.verifiedAt, "2026-10-09");
  assert.equal(ukUpdate.date, "2026-10-06");
  assert.match(ukUpdate.whatChanged, /接受全部 44 項建議.*Programme Board/);
  assert.equal(ukUpdate.verifiedAt, "2026-10-09");
  assert.equal(australiaUpdate.date, "2026-10-08");
  assert.match(australiaUpdate.whatChanged, /承諾.*National AI Standards.*系統式監管/);
  assert.match(australiaUpdate.businessImpact, /不必把演說當成現行強制義務/);
  assert.equal(australiaUpdate.verifiedAt, "2026-10-09");
});

test("NIST TEVV retains its historical name after the terminology order", async () => {
  const regulations = await readRegulations();
  const nist = regulations.find((regulation) => regulation.id === "nist-ai-200-2-tevv-athlon");

  assert.match(nist.transition, /2026-10-01.*Super Intelligence.*不要求改寫既有歷史文件/);
  assert.equal(nist.verifiedAt, "2026-10-02");

  const updates = await readJson("data/updates.json");
  const nistUpdate = updates.find((entry) => entry.id === "nist-tevv-athlon-draft-2026");
  assert.equal(nistUpdate.verifiedAt, "2026-10-02");
  assert.match(nistUpdate.whatChanged, /2026-10-01.*不要求改寫既有歷史文件/);
});

test("Australia ADM transparency duty preserves scope, deadline, and enforcement limits", async () => {
  const regulations = await readRegulations();
  const duty = regulations.find(
    (regulation) => regulation.id === "australia-app-automated-decision-transparency-2026",
  );

  assert.equal(duty.statusGroup, "即將生效");
  assert.match(duty.promulgationDate, /2024-12-10.*Act No\. 128, 2024.*2024-12-13/);
  assert.equal(duty.effectiveDate, "2026-12-10");
  assert.match(duty.articleCount, /Part 15.*87–89.*APP 1\.7–1\.9/);
  assert.match(duty.transition, /24 個月.*生效後作成.*沒有既有系統.*豁免/);
  assert.match(duty.scope, /安排電腦程式使用個人資料.*決策.*並非所有澳洲企業/);
  assert.ok(duty.keyPoints.some((point) => /三項門檻須同時成立/.test(point)));
  assert.ok(duty.keyPoints.some((point) => /人員保留最後簽核不必然排除/.test(point)));
  assert.ok(duty.keyPoints.some((point) => /第三方軟體.*APP entity/.test(point)));
  assert.ok(duty.keyPoints.some((point) => /沒有新設.*解釋權或人工覆核權/.test(point)));
  assert.ok(duty.keyPoints.some((point) => /第 13K 條.*200 penalty units/.test(point)));
  assert.equal(new URL(duty.sourceUrl).hostname, "www.legislation.gov.au");
  assert.equal(duty.verifiedAt, "2026-10-18");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "australia-oaic-adm-transparency-resources-2026",
  );
  assert.equal(update.date, "2026-09-30");
  assert.equal(update.verifiedAt, "2026-10-18");
  assert.match(update.keyDate, /2026-09-30.*2026-12-10/);
  assert.match(update.summary, /隱私政策.*決策類別/);
  assert.match(update.businessImpact, /不是要求揭露演算法原始碼.*200 penalty units/);
  assert.equal(new URL(update.sourceUrl).hostname, "www.oaic.gov.au");
});

test("Victoria court AI guidelines preserve court scope, human verification, and record limits", async () => {
  const regulations = await readRegulations();
  const guide = regulations.find(
    (regulation) => regulation.id === "australia-victoria-magistrates-court-ai-guidelines-2026",
  );

  assert.equal(guide.statusGroup, "指引");
  assert.equal(guide.promulgationDate, "2026-10-19");
  assert.match(guide.effectiveDate, /沒有獨立法定生效日.*法院程序指引.*不是一般 AI 成文法/);
  assert.match(guide.articleCount, /4 頁.*18 個編號段落/);
  assert.match(guide.scope, /所有法院場所.*全體法院使用者/);
  assert.match(guide.transition, /沒有另設寬限期.*費用命令.*專業監管機關.*不是新設.*AI 法定罰則/);
  assert.ok(guide.keyPoints.some((point) => /有意義的人類控制/.test(point)));
  assert.ok(guide.keyPoints.some((point) => /具體由 AI 產出的部分.*驗證方式/.test(point)));
  assert.ok(guide.keyPoints.some((point) => /不得.*錄製法院程序.*不得.*AI 轉錄未經授權/.test(point)));
  assert.ok(guide.keyPoints.some((point) => /AI 轉錄.*不是法院正式紀錄/.test(point)));
  assert.equal(new URL(guide.sourceUrl).hostname, "www.mcv.vic.gov.au");
  assert.equal(guide.verifiedAt, "2026-10-20");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "australia-victoria-court-ai-guidelines-2026",
  );
  assert.equal(update.date, "2026-10-19");
  assert.equal(update.verifiedAt, "2026-10-20");
  assert.match(update.summary, /法院程序指引.*不是一般 AI 成文法/);
  assert.match(update.businessImpact, /不是一部.*所有澳洲企業.*AI 法/);
  assert.match(update.whatChanged, /AI 轉錄.*不是正式法院紀錄/);
});

test("DHS DeepSeek order preserves immediate federal scope and embedded-product coverage", async () => {
  const regulations = await readRegulations();
  const order = regulations.find(
    (regulation) => regulation.id === "us-dhs-deepseek-exclusion-removal-order-2026",
  );

  assert.equal(order.statusGroup, "生效");
  assert.match(order.promulgationDate, /2026-07-24.*2026-10-20.*Federal Register/);
  assert.match(order.effectiveDate, /2026-07-24.*立即執行/);
  assert.match(order.articleCount, /5 頁.*簽署命令 4 頁.*2 項必要行動.*例外程序/);
  assert.match(order.scope, /聯邦民用行政機關.*國家安全系統.*第三方產品與服務.*一般私人企業.*未.*全面禁止/);
  assert.match(order.transition, /立即.*排除.*立即移除.*60 日.*流量.*日誌.*資料外洩.*異常/);
  assert.ok(order.keyPoints.some((point) => /DeepSeek implementations.*第三方/.test(point)));
  assert.ok(order.keyPoints.some((point) => /一年內.*每年.*複核/.test(point)));
  assert.equal(new URL(order.sourceUrl).hostname, "www.govinfo.gov");
  assert.equal(order.verifiedAt, "2026-10-21");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "us-dhs-deepseek-exclusion-removal-order-notice-2026",
  );
  assert.equal(update.date, "2026-10-20");
  assert.equal(update.verifiedAt, "2026-10-21");
  assert.match(update.summary, /7 月 24 日已執行.*10 月 20 日.*公告日/);
  assert.match(update.businessImpact, /不是全美私人市場禁令.*不能.*允許使用/);
});

test("FWC GenAI guidance preserves all-matters scope and human-only verification", async () => {
  const regulations = await readRegulations();
  const guide = regulations.find(
    (regulation) => regulation.id === "australia-fwc-genai-case-guidance-2026",
  );

  assert.equal(guide.statusGroup, "生效");
  assert.match(guide.promulgationDate, /2026-08-24.*最終 Guidance Note/);
  assert.match(guide.effectiveDate, /2026-10-20.*所有 Fair Work Commission 案件/);
  assert.match(guide.articleCount, /9 頁.*46 個編號段落.*3 項核心要求/);
  assert.match(guide.scope, /建立、撰寫、編輯、修改.*拼字或文法.*電子證據開示.*一般搜尋引擎/);
  assert.match(guide.transition, /沒有另設寬限期.*降低權重.*費用.*駁回.*不是.*自動受罰/);
  assert.ok(guide.keyPoints.some((point) => /不能把查證工作.*相同或另一個 GenAI/.test(point)));
  assert.ok(guide.keyPoints.some((point) => /專業代表.*必須.*判例連結/.test(point)));
  assert.ok(guide.keyPoints.some((point) => /個資.*機密.*禁止或限制公開/.test(point)));
  assert.equal(new URL(guide.sourceUrl).hostname, "www.fwc.gov.au");
  assert.equal(guide.verifiedAt, "2026-10-21");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "australia-fwc-genai-requirements-effective-2026",
  );
  assert.equal(update.date, "2026-10-20");
  assert.equal(update.verifiedAt, "2026-10-21");
  assert.match(update.whatChanged, /人類.*真實證據.*專業代表.*判例超連結/);
  assert.match(update.businessImpact, /FWC 程序要求而非所有澳洲勞動文件.*一般 AI 法/);
});

test("Japan Gennai standard preserves hosted-government scope and agent controls", async () => {
  const regulations = await readRegulations();
  const standard = regulations.find(
    (regulation) => regulation.id === "japan-gennai-agent-governance-standard-2026",
  );

  assert.equal(standard.statusGroup, "指引");
  assert.match(standard.promulgationDate, /2026-11-06.*第 1 版.*2026 年 10 月/);
  assert.match(standard.effectiveDate, /沒有獨立法定生效日.*2026-11-06.*分階段導入/);
  assert.match(standard.articleCount, /日文 53 頁.*英文暫譯 73 頁.*4 章.*21 個子節.*改訂履歷/);
  assert.match(standard.scope, /數位廳託管.*政府職員.*管理者.*外部開發運維.*不因此.*法定義務/);
  assert.match(standard.transition, /Agent Chat.*2026 年 12 月.*Gennai Workshop.*OSS 2\.0.*2027 年 2 月.*自行負責/);
  assert.ok(standard.keyPoints.some((point) => /人工確認、監督、批准、介入與利用停止/.test(point)));
  assert.ok(standard.keyPoints.some((point) => /提示、附件與輸出.*訓練/.test(point)));
  assert.ok(standard.keyPoints.some((point) => /目的與執行權限.*日誌保存.*停止.*性能評估/.test(point)));
  assert.equal(new URL(standard.sourceUrl).hostname, "www.digital.go.jp");
  assert.equal(standard.verifiedAt, "2026-11-08");

  const updates = await readJson("data/updates.json");
  const update = updates.find((entry) => entry.id === "japan-gennai-agent-governance-standard-2026");
  assert.equal(update.date, "2026-11-06");
  assert.equal(update.verifiedAt, "2026-11-08");
  assert.match(update.title, /18 萬/);
  assert.match(update.summary, /不是一般民間 AI 強制法/);
  assert.match(update.businessImpact, /不能.*開源.*自動安全.*一般法律合規/);
});

test("ANPD sandbox cycle 3 preserves test limits, sector findings, and non-certification status", async () => {
  const regulations = await readRegulations();
  const report = regulations.find(
    (regulation) => regulation.id === "brazil-anpd-ai-sandbox-cycle-3-report-2026",
  );

  assert.equal(report.statusGroup, "指引");
  assert.match(report.status, /非合規認證或執法決定/);
  assert.match(report.promulgationDate, /2026-10-16.*第三期/);
  assert.match(report.effectiveDate, /不適用.*不創設一般法定義務或合規安全港/);
  assert.match(report.articleCount, /54 頁.*5 章.*3 家.*7 軸 100 分/);
  assert.match(report.scope, /Synapse Trajetto.*Prevvine STAiDOC.*Metatext GuardionAI.*不是.*一般規則/);
  assert.match(report.transition, /第四期.*不代表完整合規、產品核准、無限制使用.*執法結論/);
  assert.ok(report.keyPoints.some((point) => /幻覺、不存在引用.*TRL 7.*TRL 6/.test(point)));
  assert.ok(report.keyPoints.some((point) => /5 項增至 58 項.*第四期/.test(point)));
  assert.ok(report.keyPoints.some((point) => /聲稱、文件化、已實作及實際驗證/.test(point)));
  assert.ok(report.keyPoints.some((point) => /不得.*ANPD 產品核准、完整合規或使用授權/.test(point)));
  assert.equal(new URL(report.sourceUrl).hostname, "www.gov.br");
  assert.equal(report.verifiedAt, "2026-10-22");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "brazil-anpd-ai-sandbox-cycle-3-results-2026",
  );
  assert.equal(update.date, "2026-10-16");
  assert.equal(update.verifiedAt, "2026-10-22");
  assert.match(update.whatChanged, /30 個臨床案例.*幻覺、不存在引用.*TRL 7.*TRL 6/);
  assert.match(update.businessImpact, /只反映三個沙盒專案.*不能.*新法.*不能.*產品獲核准/);
});

test("UK police AI factsheet preserves accountability, assurance boundaries, and registry status", async () => {
  const regulations = await readRegulations();
  const factsheet = regulations.find(
    (regulation) => regulation.id === "uk-police-ai-factsheet-policeai-registry-2026",
  );

  assert.equal(factsheet.statusGroup, "指引");
  assert.match(factsheet.status, /非一般民間強制法/);
  assert.match(factsheet.promulgationDate, /2026-06-09.*2026-10-22/);
  assert.match(factsheet.effectiveDate, /不適用.*未創設一般私人企業法定義務/);
  assert.match(factsheet.articleCount, /19 項問答/);
  assert.match(factsheet.scope, /Chief Officer.*Equality Act 2010.*Data Protection Act 2018/);
  assert.match(factsheet.transition, /2026 年底前.*試點.*不應.*法定登錄義務/);
  assert.ok(factsheet.keyPoints.some((point) => /Chief Officer.*最終責任/.test(point)));
  assert.ok(factsheet.keyPoints.some((point) => /不代管.*不執行.*資訊安全評估/.test(point)));
  assert.ok(factsheet.keyPoints.some((point) => /999 緊急電話/.test(point)));
  assert.ok(factsheet.keyPoints.some((point) => /政策期待.*不是.*法定義務/.test(point)));
  assert.equal(new URL(factsheet.sourceUrl).hostname, "www.gov.uk");
  assert.equal(factsheet.verifiedAt, "2026-10-23");

  const updates = await readJson("data/updates.json");
  const update = updates.find((entry) => entry.id === "uk-police-ai-factsheet-updated-2026");
  assert.equal(update.date, "2026-10-22");
  assert.equal(update.verifiedAt, "2026-10-23");
  assert.match(update.whatChanged, /未提供逐段差異.*不能.*新法律/);
  assert.match(update.businessImpact, /不取代.*資安評估.*不取代.*Chief Officer/);
});

test("Singapore AI and IP consultation preserves current law and extended deadline", async () => {
  const regulations = await readRegulations();
  const consultation = regulations.find(
    (regulation) => regulation.id === "singapore-ai-ip-consultation-2026",
  );

  assert.equal(consultation.statusGroup, "草案");
  assert.match(consultation.status, /尚未形成修法決定/);
  assert.match(consultation.promulgationDate, /2026-08-26.*2026-10-20/);
  assert.match(consultation.effectiveDate, /不適用.*尚未修正/);
  assert.match(consultation.articleCount, /36 頁.*5 部.*2 份附錄/);
  assert.match(consultation.transition, /2026-10-22 17:00.*2026-11-05.*未使任何修法提案生效/);
  assert.ok(consultation.keyPoints.some((point) => /CDA 例外.*生成式 AI.*商業性.*不是新法/.test(point)));
  assert.ok(consultation.keyPoints.some((point) => /robots\.txt.*不等同.*法律拘束力/.test(point)));
  assert.ok(consultation.keyPoints.some((point) => /自然人為發明人/.test(point)));
  assert.equal(new URL(consultation.sourceUrl).hostname, "www.mlaw.gov.sg");
  assert.equal(consultation.verifiedAt, "2026-10-23");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "singapore-ai-ip-consultation-extension-2026",
  );
  assert.equal(update.date, "2026-10-20");
  assert.equal(update.verifiedAt, "2026-10-23");
  assert.match(update.whatChanged, /11 月 5 日.*延長不等於任何修法已獲採納/);
  assert.match(update.businessImpact, /不能把選項當成豁免/);
});

test("EU EN 18286 preserves voluntary use and limited presumption of conformity", async () => {
  const regulations = await readRegulations();
  const standard = regulations.find(
    (regulation) => regulation.id === "eu-en-18286-ai-act-qms-harmonised-standard-2026",
  );

  assert.equal(standard.statusGroup, "生效");
  assert.match(standard.status, /標準自願採用.*涵蓋要求.*符合性推定/);
  assert.match(standard.promulgationDate, /2026-07-22.*2026-10-12.*2026-10-14/);
  assert.match(standard.effectiveDate, /2026-10-14.*標準本身仍為自願採用/);
  assert.match(standard.articleCount, /2 條.*1 份附錄.*1 項標準 EN 18286:2026/);
  assert.match(standard.scope, /高風險 AI.*Article 17.*不會自動涵蓋.*所有產業法/);
  assert.match(standard.transition, /沒有強制改用.*自願.*不涵蓋整部.*2027-12-02.*2028-08-02/);
  assert.ok(standard.keyPoints.some((point) => /第一個.*官方公報.*調和標準/.test(point)));
  assert.ok(standard.keyPoints.some((point) => /符合性推定只及於.*實際涵蓋/.test(point)));
  assert.ok(standard.keyPoints.some((point) => /ISO\/IEC 42001.*ISO 9001.*ISO 13485.*不是.*取代/.test(point)));
  assert.equal(new URL(standard.sourceUrl).hostname, "eur-lex.europa.eu");
  assert.equal(standard.verifiedAt, "2026-10-24");

  const updates = await readJson("data/updates.json");
  const update = updates.find((entry) => entry.id === "eu-en-18286-ai-act-qms-ojeu-2026");
  assert.equal(update.date, "2026-10-14");
  assert.equal(update.verifiedAt, "2026-10-24");
  assert.match(update.whatChanged, /首次.*符合性推定.*自願標準.*不會推定整部/);
  assert.match(update.businessImpact, /ISO\/IEC 42001.*仍須.*差距分析.*不能取代/);
});

test("Council of Europe HUDERIA additions preserve non-binding and publication limits", async () => {
  const regulations = await readRegulations();
  const huderia = regulations.find(
    (regulation) => regulation.id === "coe-huderia-stakeholder-roles-components-2026",
  );

  assert.equal(huderia.statusGroup, "指引");
  assert.match(huderia.status, /非法律拘束性/);
  assert.match(huderia.promulgationDate, /2026-10-23.*兩項元件/);
  assert.match(huderia.effectiveDate, /不適用.*不直接創設企業義務或合規安全港/);
  assert.match(huderia.articleCount, /2 項.*尚未提供完整元件頁數或條文數/);
  assert.match(huderia.scope, /公共與私人行為者.*不因採用而自動履行/);
  assert.match(huderia.transition, /Methodology.*2025-02-26.*COBRA.*2026-02-25.*仍在研擬.*不能標示為已採納/);
  assert.ok(
    huderia.keyPoints.some((point) =>
      /Stakeholder Engagement Process.*Roles and Responsibilities.*兩項/.test(point),
    ),
  );
  assert.ok(huderia.keyPoints.some((point) => /尚未附完整文本.*不能自行推定/.test(point)));
  assert.ok(huderia.keyPoints.some((point) => /非法律拘束.*不產生.*安全港/.test(point)));
  assert.equal(new URL(huderia.sourceUrl).hostname, "www.coe.int");
  assert.equal(huderia.verifiedAt, "2026-10-24");

  const updates = await readJson("data/updates.json");
  const update = updates.find((entry) => entry.id === "coe-huderia-sep-roles-adopted-2026");
  assert.equal(update.date, "2026-10-23");
  assert.equal(update.verifiedAt, "2026-10-24");
  assert.match(update.whatChanged, /正式採納.*官方公告未附完整元件文本.*仍在開發/);
  assert.match(update.businessImpact, /不直接創設企業義務、認證或安全港/);
});

test("US outbound investment proposal preserves draft status and AI prohibition scope", async () => {
  const regulations = await readRegulations();
  const proposal = regulations.find(
    (regulation) => regulation.id === "us-treasury-oisp-part-851-proposed-2026",
  );

  assert.equal(proposal.statusGroup, "草案");
  assert.match(proposal.status, /擬議規則.*尚未生效/);
  assert.match(proposal.promulgationDate, /2026-10-26.*91 FR 67396–67433.*2026-10-23.*Public Inspection/);
  assert.match(proposal.effectiveDate, /尚未生效.*Part 850 持續適用/);
  assert.match(proposal.articleCount, /38 頁.*11 個 Subparts.*73 個 Sections/);
  assert.match(proposal.transition, /2026-12-07.*不溯及既往.*2025-01-02.*不等於.*生效/);
  assert.ok(proposal.keyPoints.some((point) => /任何 SI／AI 系統開發.*禁止技術/.test(point)));
  assert.ok(
    proposal.keyPoints.some((point) => /agent harness.*具身／實體 AI.*自駕.*無人系統/.test(point)),
  );
  assert.ok(proposal.keyPoints.some((point) => /5 萬美元.*只限應申報交易.*不能.*禁止交易/.test(point)));
  assert.equal(new URL(proposal.sourceUrl).hostname, "www.federalregister.gov");
  assert.equal(proposal.verifiedAt, "2026-10-26");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "us-oisp-part-851-ai-prohibition-proposal-2026",
  );
  assert.equal(update.date, "2026-10-26");
  assert.equal(update.verifiedAt, "2026-10-26");
  assert.match(update.keyDate, /2026-10-26.*91 FR 67396–67433.*2026-12-07/);
  assert.match(update.whatChanged, /§ 851\.226\(h\).*任何 SI 系統開發.*嚴格限內部、非商業/);
  assert.match(update.businessImpact, /5 萬美元.*只豁免應申報交易.*不能豁免 AI 禁止交易.*Part 850/);
});

test("Taiwan MOENV AI document rules preserve four tiers and limited scope", async () => {
  const regulations = await readRegulations();
  const principles = regulations.find(
    (regulation) => regulation.id === "taiwan-moenv-ai-document-data-management-principles-2026",
  );

  assert.equal(principles.statusGroup, "生效");
  assert.match(principles.promulgationDate, /2026-10-14.*環部資字/);
  assert.match(principles.effectiveDate, /2026-10-14.*即日生效/);
  assert.match(principles.articleCount, /14 點.*附表 1 份.*2 份附件/);
  assert.match(principles.scope, /環境部.*外部人員.*切結.*保證書.*不是所有民間資料/);
  assert.match(principles.transition, /沒有另設寬限期.*不是對所有臺灣企業的一般 AI 法/);
  assert.ok(principles.keyPoints.some((point) => /密等資料不得輸入商業 AI.*六個月/.test(point)));
  assert.ok(principles.keyPoints.some((point) => /第三、四級.*主管核定/.test(point)));
  assert.equal(new URL(principles.sourceUrl).hostname, "oaout.moenv.gov.tw");
  assert.equal(principles.verifiedAt, "2026-10-25");

  const updates = await readJson("data/updates.json");
  const update = updates.find((entry) => entry.id === "taiwan-moenv-ai-document-data-rules-2026");
  assert.equal(update.date, "2026-10-14");
  assert.equal(update.verifiedAt, "2026-10-25");
  assert.match(update.businessImpact, /不是所有臺灣企業的一般 AI 規範.*直接受拘束/);
});

test("Taiwan Hsinchu Science Park AI controls preserve procurement and internal scope", async () => {
  const regulations = await readRegulations();
  const rules = regulations.find(
    (regulation) =>
      regulation.id === "taiwan-hsinchu-science-park-ai-internal-control-rules-2026",
  );

  assert.equal(rules.statusGroup, "生效");
  assert.match(rules.promulgationDate, /2026-11-02.*竹企字第1150034857A號函/);
  assert.match(rules.effectiveDate, /2026-11-02.*即日生效/);
  assert.match(rules.articleCount, /10 點.*風險評估檢核表 1 份.*逐點說明 1 份/);
  assert.match(rules.scope, /自行開發、委外建置或採購.*供應商.*不是.*一般直接受規範者.*園區內企業/);
  assert.match(rules.transition, /沒有另設寬限期.*重大功能變更.*沒有對.*一般申報或許可義務/);
  assert.ok(rules.keyPoints.some((point) => /行政處分.*人為介入與最終覆核/.test(point)));
  assert.ok(rules.keyPoints.some((point) => /採購契約.*資安、資料治理.*防範歧視/.test(point)));
  assert.ok(rules.keyPoints.some((point) => /立即暫停.*人工備援.*一小時內通報/.test(point)));
  assert.equal(new URL(rules.sourceUrl).hostname, "law.nstc.gov.tw");
  assert.equal(rules.verifiedAt, "2026-11-09");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "taiwan-hsinchu-science-park-ai-controls-effective-2026",
  );
  assert.equal(update.date, "2026-11-02");
  assert.equal(update.verifiedAt, "2026-11-09");
  assert.match(update.businessImpact, /不是對新竹科學園區所有企業的一般 AI 法.*契約與驗收控制/);
});

test("EU Article 75c and 75d procedural proposal remains unadopted", async () => {
  const regulations = await readRegulations();
  const proposal = regulations.find(
    (regulation) => regulation.id === "eu-ai-act-75c-75d-procedural-rules-draft-2026",
  );

  assert.equal(proposal.statusGroup, "草案");
  assert.match(proposal.status, /未獲執委會採納或背書/);
  assert.match(proposal.promulgationDate, /2026-10-12.*Ares\(2026\)9589403/);
  assert.match(proposal.effectiveDate, /尚未生效.*官方公報刊登後第 20 日/);
  assert.match(proposal.articleCount, /10 頁.*9 條/);
  assert.match(proposal.transition, /2026-11-09 23:59.*尚未由執委會採納或背書/);
  assert.match(proposal.scope, /第 75\(1\) 條.*同一供應者.*VLOP／VLOSE.*不是所有 AI 部署者/);
  assert.ok(proposal.keyPoints.some((point) => /裁罰時效與決定執行時效均為五年.*十年/.test(point)));
  assert.ok(proposal.keyPoints.some((point) => /草案尚未採納.*不能把.*當成已生效/.test(point)));
  assert.equal(new URL(proposal.sourceUrl).hostname, "ec.europa.eu");
  assert.equal(proposal.verifiedAt, "2026-10-25");

  const updates = await readJson("data/updates.json");
  const update = updates.find((entry) => entry.id === "eu-ai-act-75c-75d-procedure-draft-2026");
  assert.equal(update.date, "2026-10-12");
  assert.equal(update.verifiedAt, "2026-10-25");
  assert.match(update.businessImpact, /一般 AI 部署者.*不會.*自動落入.*不能把.*已生效規則/);
});

test("NIST agentic AML publication remains a voluntary initial public draft", async () => {
  const regulations = await readRegulations();
  const draft = regulations.find(
    (regulation) =>
      regulation.id === "nist-sp-2400-102e2026-adversarial-ml-agentic-draft",
  );

  assert.equal(draft.statusGroup, "草案");
  assert.match(draft.status, /初步公開草案.*不具法律拘束力/);
  assert.match(draft.promulgationDate, /2026-11-09.*Initial Public Draft/);
  assert.match(draft.effectiveDate, /不適用.*非最終標準.*不具法律效力/);
  assert.match(draft.articleCount, /158 頁.*5 章.*第 4 章專論代理式系統/);
  assert.match(draft.transition, /2026-12-18.*不建立法律標準、法律要求、抗辯或安全港/);
  assert.ok(draft.keyPoints.some((point) => /行動層政策.*軌跡監控/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /rogue MCP servers.*技能市集.*供應鏈/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /長時代理.*記憶、權限、工具存取與操作信任/.test(point)));
  assert.equal(new URL(draft.sourceUrl).hostname, "csrc.nist.gov");
  assert.equal(draft.verifiedAt, "2026-11-10");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "nist-sp-2400-102e2026-agentic-aml-draft-2026",
  );
  assert.equal(update.date, "2026-11-09");
  assert.equal(update.verifiedAt, "2026-11-10");
  assert.match(update.businessImpact, /不是新法律、最終 NIST 標準或認證清單.*不創設法律抗辯或安全港/);
});

test("China agentic terminal notice preserves network-access scope and unstated effective date", async () => {
  const regulations = await readRegulations();
  const notice = regulations.find(
    (regulation) =>
      regulation.id === "china-agentic-terminal-network-access-management-notice-2026",
  );

  assert.equal(notice.statusGroup, "生效");
  assert.match(notice.status, /現行監管通知.*未另載施行日/);
  assert.match(notice.promulgationDate, /2026-10-24.*2026-11-06.*工信廳信管〔2026〕42號/);
  assert.match(notice.effectiveDate, /未另載施行日.*不宜另行推定/);
  assert.match(notice.articleCount, /2 部分.*7 項.*4 項工作任務.*3 項工作要求/);
  assert.match(notice.scope, /預置安裝智能體.*不是對中國境內所有一般聊天機器人.*一律建立相同進網義務/);
  assert.match(notice.transition, /沒有列出寬限期.*未明載施行日.*不應自行宣稱有特定寬限期/);
  assert.ok(notice.keyPoints.some((point) => /涉詐風險安全評估.*反詐能力前置評測/.test(point)));
  assert.ok(notice.keyPoints.some((point) => /OTA.*提交升級方案.*專家評估/.test(point)));
  assert.ok(notice.keyPoints.some((point) => /電子簽章.*未同意者.*不得被智能體強制調取/.test(point)));
  assert.equal(new URL(notice.sourceUrl).hostname, "www.miit.gov.cn");
  assert.equal(notice.verifiedAt, "2026-11-10");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "china-agentic-terminal-network-access-notice-2026",
  );
  assert.equal(update.date, "2026-11-06");
  assert.equal(update.verifiedAt, "2026-11-10");
  assert.match(update.businessImpact, /不是對所有雲端模型或聊天機器人的一般 AI 法.*不宜自行推定施行日/);
});

test("Northern Ireland EU AI Act decision preserves its binding but product-limited scope", async () => {
  const regulations = await readRegulations();
  const decision = regulations.find(
    (regulation) => regulation.id === "uk-northern-ireland-eu-ai-act-windsor-decision-2026",
  );

  assert.equal(decision.statusGroup, "生效");
  assert.match(decision.promulgationDate, /2026-11-10.*Decision No 3\/2026/);
  assert.match(decision.effectiveDate, /2026-11-11.*第 2 條.*採納日次日生效/);
  assert.match(decision.articleCount, /2 條.*決定 2 頁.*指引 32 頁.*5 章/);
  assert.match(decision.scope, /北愛爾蘭市場.*緊密整合.*一般網頁、API、可下載聊天機器人.*不在/);
  assert.match(decision.transition, /2026-12-02.*2027-12-02.*2028-08-02.*日期差異/);
  assert.ok(decision.keyPoints.some((point) => /並非在北愛爾蘭全面適用/.test(point)));
  assert.ok(decision.keyPoints.some((point) => /十年保存.*符合性評估.*CE 標誌/.test(point)));
  assert.ok(decision.keyPoints.some((point) => /GPAI 直接義務.*不在 NI/.test(point)));
  assert.equal(new URL(decision.sourceUrl).hostname, "www.gov.uk");
  assert.equal(decision.verifiedAt, "2026-11-11");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "uk-northern-ireland-eu-ai-act-windsor-decision-2026",
  );
  assert.equal(update.date, "2026-11-10");
  assert.equal(update.verifiedAt, "2026-11-11");
  assert.match(update.businessImpact, /不是英國全境或北愛爾蘭所有軟體全面套用.*日期.*相差一天/);
});

test("EU revised DSA election guidelines remain a consultation draft", async () => {
  const regulations = await readRegulations();
  const draft = regulations.find(
    (regulation) => regulation.id === "eu-dsa-revised-election-guidelines-draft-2026",
  );

  assert.equal(draft.statusGroup, "草案");
  assert.match(draft.status, /公開諮詢中.*尚未定稿或刊登官方公報/);
  assert.match(draft.articleCount, /33 頁.*127 個編號段落.*4 節/);
  assert.match(draft.transition, /2026-11-23.*尚未採納.*DSA 第 34、35 條.*已經存在/);
  assert.match(draft.scope, /4,500 萬.*VLOP 與 VLOSE.*未被指定.*不因本草案自動/);
  assert.ok(draft.keyPoints.some((point) => /recorder.*選前六個月/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /曝光最高的 1,000 則/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /選後 30 日內.*機密.*公開版/.test(point)));
  assert.equal(new URL(draft.sourceUrl).hostname, "digital-strategy.ec.europa.eu");
  assert.equal(draft.verifiedAt, "2026-11-11");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "eu-dsa-election-guidelines-revision-consultation-2026",
  );
  assert.equal(update.date, "2026-11-10");
  assert.equal(update.verifiedAt, "2026-11-11");
  assert.match(update.businessImpact, /草案不是新法律.*DSA 系統性風險義務已在生效/);
});

test("PMDA AI regulatory principles remain non-binding early considerations", async () => {
  const regulations = await readRegulations();
  const principles = regulations.find(
    (regulation) => regulation.id === "japan-pmda-ai-regulatory-activities-principles-2026",
  );

  assert.equal(principles.statusGroup, "指引");
  assert.match(principles.status, /非拘束性 Early Consideration.*不新增法規要求/);
  assert.match(principles.articleCount, /5 頁.*3 層.*12 項原則/);
  assert.match(principles.transition, /不建立新的法規要求.*不足以履行所有既有義務/);
  assert.match(principles.scope, /生成式 AI.*藥品.*醫療器材.*再生醫療產品.*一般醫療實務不是主要對象/);
  assert.ok(principles.keyPoints.some((point) => /資料特性、來源.*變更歷史.*可追溯/.test(point)));
  assert.ok(principles.keyPoints.some((point) => /實際使用環境.*評估與驗證/.test(point)));
  assert.ok(principles.keyPoints.some((point) => /持續監測.*一次性驗證/.test(point)));
  assert.equal(new URL(principles.sourceUrl).hostname, "www.pmda.go.jp");
  assert.equal(principles.verifiedAt, "2026-11-11");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "japan-pmda-ai-regulatory-activities-principles-2026",
  );
  assert.equal(update.date, "2026-11-02");
  assert.equal(update.verifiedAt, "2026-11-11");
  assert.match(update.businessImpact, /不是新法、PMDA 認證或完整合規清單/);
});

test("new policy signals preserve proposal and publication limits", async () => {
  const updates = await readJson("data/updates.json");

  const australia = updates.find(
    (entry) => entry.id === "australia-frontier-ai-mandatory-safety-announcement-2026",
  );
  assert.equal(australia.date, "2026-11-10");
  assert.match(australia.keyDate, /法案文本.*尚未公布/);
  assert.match(australia.businessImpact, /政策與立法意向.*不是已提出或生效/);

  const edtech = updates.find(
    (entry) => entry.id === "uk-edtech-ai-safety-certification-consultation-2026",
  );
  assert.equal(edtech.date, "2026-11-10");
  assert.match(edtech.keyDate, /2027-02-04.*是否強制.*尚未決定/);
  assert.match(edtech.businessImpact, /不是已生效認證、採購禁令或供應商法定義務/);

  for (const entry of [australia, edtech]) {
    assert.equal(entry.verifiedAt, "2026-11-11");
  }
});

test("Taiwan national core technology AI amendment remains a draft", async () => {
  const regulations = await readRegulations();
  const draft = regulations.find(
    (regulation) =>
      regulation.id === "taiwan-national-core-key-technologies-ai-amendment-draft-2026",
  );

  assert.equal(draft.statusGroup, "草案");
  assert.match(draft.status, /公開預告中.*尚未生效/);
  assert.match(draft.promulgationDate, /2026-11-11.*1150079191B/);
  assert.match(draft.effectiveDate, /尚未生效.*審議會.*行政院公告/);
  assert.match(draft.articleCount, /46 項.*現行 42 項.*新增 4 項.*變更 6 項/);
  assert.match(draft.transition, /2026-11-12.*2026-11-25.*不得把 46 項草案當成現行清單/);
  assert.match(draft.scope, /營業秘密法第 2 條.*不是.*一般出口禁令/);
  assert.ok(draft.keyPoints.some((point) => /高階 AI 晶片載板/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /AI 網路主動防禦/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /預告不等於生效/.test(point)));
  assert.equal(new URL(draft.sourceUrl).hostname, "www.nstc.gov.tw");
  assert.equal(draft.verifiedAt, "2026-11-12");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) =>
      entry.id === "taiwan-national-core-key-technologies-ai-amendment-draft-2026",
  );
  assert.equal(update.date, "2026-11-11");
  assert.equal(update.verifiedAt, "2026-11-12");
  assert.match(update.businessImpact, /現階段只是預告.*不是.*一般出口禁令/);
});

test("Australia workplace AI guide remains a voluntary consultation draft", async () => {
  const regulations = await readRegulations();
  const draft = regulations.find(
    (regulation) =>
      regulation.id === "australia-workplace-ai-adoption-guide-draft-2026",
  );

  assert.equal(draft.statusGroup, "草案");
  assert.match(draft.status, /公開諮詢中.*尚未定稿或產生新義務/);
  assert.match(draft.promulgationDate, /2026-11-12.*2026-11-11/);
  assert.match(draft.effectiveDate, /尚未定稿.*沒有獨立法律生效日/);
  assert.match(draft.articleCount, /3 大主題.*8 項原則.*非條文式/);
  assert.match(draft.transition, /2027-01-27.*不建立法定過渡期、認證或安全港/);
  assert.match(draft.scope, /各規模企業.*工作者.*不是已定稿法規/);
  assert.ok(draft.keyPoints.some((point) => /Plan、Enable、Embed/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /工作者.*參與/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /不是新法.*安全港/.test(point)));
  assert.equal(new URL(draft.sourceUrl).hostname, "www.dewr.gov.au");
  assert.equal(draft.verifiedAt, "2026-11-14");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "australia-workplace-ai-adoption-guide-draft-2026",
  );
  assert.equal(update.date, "2026-11-12");
  assert.equal(update.verifiedAt, "2026-11-14");
  assert.match(update.businessImpact, /自願性最佳實務.*不是新法.*安全港/);
});

test("China AI and humanoid industry standards preserve recommended status and mixed effective dates", async () => {
  const regulations = await readRegulations();
  const standards = regulations.find(
    (regulation) => regulation.id === "china-mii-ai-humanoid-industry-standards-batch-2026",
  );

  assert.equal(standards.statusGroup, "指引");
  assert.match(standards.status, /推薦性 SJ\/T.*非強制性法規/);
  assert.match(standards.articleCount, /274項.*9項.*AI.*人形機器人/);
  assert.match(standards.effectiveDate, /8 項自發布日起實施.*12397.*2027-05-01/);
  assert.match(standards.transition, /推薦性行業標準.*未把它們轉為強制性法律義務/);
  assert.ok(standards.keyPoints.some((point) => /訓練資料.*採集.*銷毀/.test(point)));
  assert.ok(standards.keyPoints.some((point) => /企業合規大模型.*2027-05-01/.test(point)));
  assert.ok(standards.keyPoints.some((point) => /推薦性.*未創設.*強制.*義務/.test(point)));
  assert.equal(new URL(standards.sourceUrl).hostname, "wap.miit.gov.cn");
  assert.equal(standards.verifiedAt, "2026-11-21");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "china-mii-ai-humanoid-industry-standards-batch-2026",
  );
  assert.equal(update.date, "2026-11-16");
  assert.equal(update.verifiedAt, "2026-11-21");
  assert.match(update.businessImpact, /推薦性SJ\/T標準.*不是強制AI許可或處罰規則/);
});

test("Australia health-service AI guidance remains a draft with lifecycle clinical governance", async () => {
  const regulations = await readRegulations();
  const draft = regulations.find(
    (regulation) => regulation.id === "australia-health-services-ai-guidance-draft-2026",
  );

  assert.equal(draft.statusGroup, "草案");
  assert.match(draft.status, /公開諮詢中.*尚未定稿.*既有法律與專業義務/);
  assert.match(draft.articleCount, /14頁.*3個AI生命週期階段/);
  assert.match(draft.transition, /2026-11-05.*2026-11-30.*2027年.*不取代/);
  assert.ok(draft.keyPoints.some((point) => /TGA醫材.*ARTG/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /本地或具代表性資料.*邊緣情境/.test(point)));
  assert.ok(draft.keyPoints.some((point) => /不取代州法.*安全港/.test(point)));
  assert.equal(new URL(draft.sourceUrl).hostname, "www.safetyandquality.gov.au");
  assert.equal(draft.verifiedAt, "2026-11-21");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "australia-health-services-ai-guidance-draft-2026",
  );
  assert.equal(update.date, "2026-11-05");
  assert.equal(update.verifiedAt, "2026-11-21");
  assert.match(update.businessImpact, /尚未定稿.*沒有新增認證或安全港/);
});

test("OCC bank AI framework remains non-binding while preserving agentic control depth", async () => {
  const regulations = await readRegulations();
  const framework = regulations.find(
    (regulation) => regulation.id === "us-occ-bank-ai-supervisory-framework-2026",
  );

  assert.equal(framework.statusGroup, "指引");
  assert.match(framework.status, /供檢查人員使用.*不建立新監理期待或可執行標準/);
  assert.match(framework.articleCount, /17頁.*6大支柱.*16項框架組件/);
  assert.match(framework.transition, /不要求銀行依此自評.*不建立新監理期待.*獨立AI風險類別/);
  assert.ok(framework.keyPoints.some((point) => /潛在後果.*自治.*可逆性/.test(point)));
  assert.ok(framework.keyPoints.some((point) => /名義核准.*無法介入不算有效控制/.test(point)));
  assert.ok(framework.keyPoints.some((point) => /kill switch/.test(point)));
  assert.equal(new URL(framework.sourceUrl).hostname, "occ.treas.gov");
  assert.equal(framework.verifiedAt, "2026-11-21");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "us-occ-bank-ai-supervisory-framework-2026",
  );
  assert.equal(update.date, "2026-11-04");
  assert.equal(update.verifiedAt, "2026-11-21");
  assert.match(update.businessImpact, /不建立新監理期待.*檢查人員可用它判斷/);
});

test("new US regulatory signals preserve consultation, recommendation, and enforcement distinctions", async () => {
  const updates = await readJson("data/updates.json");
  const byId = new Map(updates.map((update) => [update.id, update]));
  const acus = byId.get("us-acus-generative-ai-agency-adjudication-rfi-2026");
  const california = byId.get("us-california-frontier-ai-safety-recommendations-2026");
  const newYork = byId.get("us-new-york-oag-asset-ai-enforcement-unit-2026");

  assert.equal(acus.date, "2026-11-19");
  assert.match(acus.keyDate, /刊登後60日.*誤列.*2026-01-19.*待ACUS更正/);
  assert.match(acus.businessImpact, /不是新規則.*截止日期目前內部矛盾/);
  assert.equal(acus.verifiedAt, "2026-11-21");

  assert.equal(california.date, "2026-11-18");
  assert.match(california.businessImpact, /政策方向.*不是自行執行的法律、命令或正式規則/);
  assert.ok(california.keyPoints.some((point) => /緊急情況.*停機/.test(point)));
  assert.ok(california.keyPoints.some((point) => /遞迴自我改進/.test(point)));
  assert.equal(california.verifiedAt, "2026-11-21");

  assert.equal(newYork.date, "2026-11-17");
  assert.match(newYork.businessImpact, /不新增法律義務.*RAISE Act.*2027-01-01/);
  assert.ok(newYork.keyPoints.some((point) => /專責單位成立不是新法/.test(point)));
  assert.equal(newYork.verifiedAt, "2026-11-21");
});

test("DOJ OPR public AI misconduct signal preserves findings and pending discipline", async () => {
  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "us-doj-opr-public-ai-confidential-data-misconduct-2026",
  );

  assert.equal(update.date, "2026-11-17");
  assert.match(update.summary, /未經核准.*公開 AI 平台.*保護令.*醫療個資/);
  assert.match(update.whatChanged, /魯莽.*明知且蓄意.*移送 PMRU/);
  assert.match(update.businessImpact, /不是一般企業適用的新法律.*或已完成懲戒/);
  assert.ok(update.keyPoints.some((point) => /未公布最終處分或懲戒/.test(point)));
  assert.ok(update.keyPoints.some((point) => /個案專業責任調查結果.*不是新增一般企業/.test(point)));
  assert.equal(new URL(update.sourceUrl).hostname, "www.justice.gov");
  assert.equal(update.verifiedAt, "2026-11-22");
});

test("South Africa 90-day AI plan remains a policy directive, not a company deadline", async () => {
  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "south-africa-national-ai-action-plan-90-day-directive-2026",
  );

  assert.equal(update.date, "2026-11-20");
  assert.match(update.keyDate, /未來90日.*2027年2月.*正式計畫發布日尚未指定/);
  assert.match(update.businessImpact, /政府內部交付時程.*不是.*企業90日合規期限/);
  assert.ok(update.keyPoints.some((point) => /公共部門AI應用/.test(point)));
  assert.ok(update.keyPoints.some((point) => /資料中心與AI運算投資/.test(point)));
  assert.ok(update.keyPoints.some((point) => /資安.*關鍵基礎設施.*監理防護/.test(point)));
  assert.equal(new URL(update.sourceUrl).hostname, "thepresidency.gov.za");
  assert.equal(update.verifiedAt, "2026-11-23");
});

test("EU AI sandbox implementing regulation preserves future effect and no-safe-harbour limits", async () => {
  const regulations = await readRegulations();
  const rule = regulations.find(
    (regulation) =>
      regulation.id === "eu-ai-act-regulatory-sandbox-implementing-regulation-2026",
  );

  assert.equal(rule.statusGroup, "即將生效");
  assert.match(rule.status, /2026-12-01.*生效.*直接適用/);
  assert.match(rule.articleCount, /26.*10 條.*4 章/);
  assert.match(rule.transition, /不另設一般企業過渡期.*不會自動開放特定沙盒/);
  assert.ok(rule.keyPoints.some((point) => /中小企業.*優先.*免費/.test(point)));
  assert.ok(rule.keyPoints.some((point) => /沒有歐盟.*授權代表/.test(point)));
  assert.ok(rule.keyPoints.some((point) => /45 個工作日/.test(point)));
  assert.ok(rule.keyPoints.some((point) => /不等同.*符合性聲明.*上市核准/.test(point)));
  assert.ok(rule.keyPoints.some((point) => /健康、安全或基本權/.test(point)));
  assert.equal(new URL(rule.sourceUrl).hostname, "eur-lex.europa.eu");
  assert.equal(rule.verifiedAt, "2026-11-24");

  const updates = await readJson("data/updates.json");
  const update = updates.find(
    (entry) => entry.id === "eu-ai-act-regulatory-sandbox-implementing-regulation-2026",
  );
  assert.equal(update.date, "2026-11-11");
  assert.equal(update.verifiedAt, "2026-11-24");
  assert.match(update.businessImpact, /不給參與者一般安全港.*不是符合性聲明、上市許可/);
});

test("GPA AI resolutions remain non-binding and preserve their distinct scopes", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const agentic = regulations.get("gpa-privacy-protective-agentic-ai-resolution-2026");
  const education = regulations.get("gpa-ai-in-education-resolution-2026");

  for (const entry of [agentic, education]) {
    assert.equal(entry.statusGroup, "指引");
    assert.match(entry.effectiveDate, /非拘束性決議，無法定生效日/);
    assert.equal(entry.verifiedAt, "2026-11-25");
    assert.equal(updates.get(entry.id).date, "2026-11-18");
    assert.equal(updates.get(entry.id).verifiedAt, entry.verifiedAt);
    assert.equal(updates.get(entry.id).sourceUrl, entry.sourceUrl);
  }
  assert.match(agentic.articleCount, /8 頁.*4 項正式決議/);
  assert.match(agentic.scope, /公私部門組織.*個資.*不以純個人用途/);
  assert.ok(agentic.keyPoints.some((point) => /日誌本身.*資料最小化.*保存期限/.test(point)));
  assert.ok(agentic.keyPoints.some((point) => /重大影響.*申訴.*人工覆核/.test(point)));
  assert.match(education.articleCount, /22 頁.*11 項.*6 項.*3 份/);
  assert.match(education.scope, /正式教育前兩階段.*未滿 18 歲/);
  assert.ok(education.keyPoints.some((point) => /原則上應禁止.*訓練.*例外須有法律依據/.test(point)));
});

test("ICO and OPC announcements do not present future guidance as published", async () => {
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const ico = updates.get("uk-ico-consumer-agentic-ai-privacy-expectations-2026");
  const opc = updates.get("canada-opc-personalized-algorithmic-pricing-guidance-announcement-2026");

  assert.equal(ico.date, "2026-11-24");
  assert.equal(ico.verifiedAt, "2026-11-25");
  assert.match(ico.keyDate, /2027 年春季.*未公布確切日期/);
  assert.match(ico.businessImpact, /不是最終指引、新法、上市前核准/);
  assert.equal(opc.date, "2026-11-23");
  assert.equal(opc.verifiedAt, "2026-11-25");
  assert.match(opc.keyDate, /開始、截止及發布日期皆未定/);
  assert.match(opc.businessImpact, /尚非諮詢草案、最終指引、禁令或違法判定/);
  assert.ok(opc.keyPoints.some((point) => /PIPEDA 第 5\(3\) 條.*合理人/.test(point)));
});

test("NIST uplift evaluation remains voluntary and open for comment", async () => {
  const regulations = await readRegulations();
  const id = "us-nist-sp-2400-801-uplift-evaluation-draft-2026";
  const draft = regulations.find((entry) => entry.id === id);
  const update = (await readJson("data/updates.json")).find((entry) => entry.id === id);

  assert.equal(draft.statusGroup, "草案");
  assert.match(draft.effectiveDate, /非強制性文件.*未設法定生效日/);
  assert.match(draft.articleCount, /3 個實務章節.*11 項實務.*45 頁/);
  assert.match(draft.transition, /2027-02-22.*並非企業採用期限/);
  assert.match(draft.scope, /使用者、部署者、整合商與評估團隊/);
  assert.equal(draft.verifiedAt, "2026-11-26");
  assert.equal(update.date, "2026-11-24");
  assert.equal(update.verifiedAt, draft.verifiedAt);
  assert.equal(update.sourceUrl, draft.sourceUrl);
  assert.match(update.businessImpact, /自願性文件草案.*不是新法律、強制認證/);
});

test("Japan AI agent liability agenda remains a study, not a legal change", async () => {
  const id = "japan-ai-digital-expert-panel-agent-liability-2026";
  const updates = await readJson("data/updates.json");
  const update = updates.find((entry) => entry.id === id);

  assert.equal(update.date, "2026-11-24");
  assert.equal(update.verifiedAt, "2026-11-26");
  assert.match(update.keyDate, /2026-12-03.*預定時程.*未公布法案或生效日期/);
  assert.match(update.businessImpact, /並非法案、正式法律解釋.*企業期限/);
  assert.ok(update.keyPoints.some((point) => /逾越使用者授權.*待研議/.test(point)));
  assert.equal(new URL(update.sourceUrl).hostname, "www.digital.go.jp");
  assert.ok(!(await readRegulations()).some((entry) => entry.id === id));
});

test("Japan's APPI amendment distinguishes enacted law from uncommenced AI exceptions", async () => {
  const id = "japan-appi-2026-statistical-use-amendment";
  const regulations = await readRegulations();
  const entry = regulations.find((regulation) => regulation.id === id);
  const update = (await readJson("data/updates.json")).find((item) => item.id === id);
  assert.equal(entry.statusGroup, "尚未生效");
  assert.match(entry.promulgationDate, /2026-07-10.*2026-07-17.*法律第 56 號/);
  assert.match(entry.articleCount, /正文 3 條.*附則 17 條/);
  assert.match(entry.effectiveDate, /公布日起兩年內由政令指定施行日；確切日期未定/);
  assert.match(entry.transition, /統計製作等特例不屬提前施行部分/);
  assert.ok(entry.keyPoints.some((point) => /事前公開規定事項.*書面或電子合意/.test(point)));
  assert.ok(entry.keyPoints.some((point) => /境外接收者.*持續維持相當保護措施/.test(point)));
  assert.equal(update.date, "2026-11-25");
  assert.equal(update.verifiedAt, entry.verifiedAt);
  assert.match(update.whatChanged, /統計製作等.*12 月上旬.*2027 年 1 月下旬預定/);
});

test("online-safety cooperation and US state filings do not create general duties or decisions", async () => {
  const regs = new Map((await readRegulations()).map((item) => [item.id, item]));
  const updates = new Map((await readJson("data/updates.json")).map((item) => [item.id, item]));
  const gosrnId = "gosrn-ai-generated-abuse-imagery-position-statement-2026";
  const statement = regs.get(gosrnId);
  const character = updates.get("us-character-ai-bankruptcy-states-data-sale-objection-2026");
  const grok = updates.get("us-oregon-virginia-grok-state-consumer-protection-suits-2026");
  assert.equal(statement.statusGroup, "指引");
  assert.match(statement.effectiveDate, /非拘束性.*無法定生效日/);
  assert.match(statement.articleCount, /7 頁.*無法律條文/);
  assert.match(updates.get(gosrnId).businessImpact, /不統一違法內容定義.*不自行增設/);
  assert.match(character.keyDate, /2026-11-20.*26-11603-BLS.*文件 219/);
  assert.match(character.businessImpact, /不是法院已禁止、核准或完成資料移轉/);
  assert.match(grok.whatChanged, /Multnomah County.*Richmond City.*另案起訴/);
  assert.match(grok.businessImpact, /不是新法律或已證實違法.*不是法院判給/);
  for (const item of [statement, updates.get(gosrnId), character, grok]) {
    assert.equal(item.verifiedAt, "2026-11-27");
  }
});

test("UK intimate image takedown duties are in force while the Ofcom codes are under consultation", async () => {
  const id = "uk-intimate-image-takedown-crime-policing-act-2026";
  const law = (await readRegulations()).find((entry) => entry.id === id);
  const update = (await readJson("data/updates.json")).find((entry) => entry.id === id);
  assert.equal(law.statusGroup, "生效");
  assert.match(law.effectiveDate, /2026-06-29.*2026\/689/);
  assert.match(law.articleCount, /第 100、101 條共 2 條/);
  assert.match(law.transition, /未因守則諮詢而暫緩.*2027-01-20 17:00/);
  assert.ok(law.keyPoints.some((point) => /48 小時.*上限.*須更快/.test(point)));
  assert.ok(law.keyPoints.some((point) => /搜尋服務.*阻止.*相同或實質相同/.test(point)));
  assert.equal(law.verifiedAt, "2026-11-28");
  assert.equal(update.date, "2026-11-25");
  assert.equal(update.verifiedAt, law.verifiedAt);
  assert.match(update.businessImpact, /不應等待.*已生效的法定義務/);
});

test("AI exports program and companion research are not represented as legal obligations", async () => {
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const exportsProgram = updates.get("us-ita-ai-exports-on-demand-consortia-2026");
  const companions = updates.get("uk-ofcom-artificial-intimacy-discussion-paper-2026");

  assert.equal(exportsProgram.date, "2026-11-27");
  assert.match(exportsProgram.keyDate, /91 FR 76747–76749.*11-30 開放申請/);
  assert.match(exportsProgram.businessImpact, /不是.*融資承諾或出口許可/);
  assert.equal(companions.date, "2026-11-24");
  assert.match(companions.businessImpact, /不是正式指引、官方政策立場或新義務/);
  assert.equal(exportsProgram.verifiedAt, "2026-11-28");
  assert.equal(companions.verifiedAt, "2026-11-28");
});

test("Canadian procurement guidance, ISO technical draft, and Chinese recommended standard retain distinct statuses", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const canada = regulations.get("canada-federal-ai-security-risk-framework-2026");
  const iso = regulations.get("iso-iec-dts-25568-genai-risk-draft");
  const china = regulations.get("china-gbt-47863-genai-social-impact-compliance");
  const chinaUpdate = updates.get("china-gbt-47863-genai-compliance-standard-2026");

  assert.equal(canada.statusGroup, "指引");
  assert.match(canada.scope, /聯邦機關/);
  assert.match(canada.effectiveDate, /未訂獨立法定生效日/);
  assert.match(canada.action, /AIBOM/);
  assert.equal(updates.get(canada.id).date, "2026-11-18");
  assert.equal(updates.get(canada.id).sourceUrl, canada.sourceUrl);

  assert.equal(iso.statusGroup, "草案");
  assert.match(iso.status, /50\.00.*尚未正式出版/);
  assert.match(iso.effectiveDate, /沒有法定生效日/);
  assert.equal(updates.get(iso.id).date, "2026-11-24");
  assert.match(updates.get(iso.id).keyDate, /非出版日/);
  assert.equal(updates.get(iso.id).sourceUrl, iso.sourceUrl);

  assert.equal(china.statusGroup, "指引");
  assert.match(china.status, /現行.*推薦性/);
  assert.match(china.nextDeadline, /無新增法定期限/);
  assert.equal(chinaUpdate.date, "2026-08-25");
  assert.match(chinaUpdate.summary, /已自 2026 年 11 月 1 日實施/);
});

test("Australia, France, and Indonesia preserve distinct legislative and guidance stages", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const australia = regulations.get("australia-digital-duty-of-care-2026");
  const ariane = regulations.get("france-ariane-state-ai-digital-authority-decree-2026");
  const guide = regulations.get("france-public-procurement-ai-guide-part-1-2026");
  const indonesia = updates.get("indonesia-copyright-ai-labeling-working-group-2026");

  assert.equal(australia.statusGroup, "生效");
  assert.match(australia.status, /部分生效.*核心義務尚未適用/);
  assert.match(australia.promulgationDate, /2026-12-02 御准.*2026-12-03 正式登錄/);
  assert.match(australia.effectiveDate, /2026-12-03（附表 1、4）.*2027-12-02（附表 2、3）/);
  assert.equal(australia.articleCount, "3 條正文、4 份附表");
  assert.match(australia.scope, /AI 聊天機器人/);
  const assent = updates.get("australia-digital-duty-of-care-assent-2026");
  assert.equal(assent.date, "2026-12-03");
  assert.equal(assent.sourceUrl, australia.sourceUrl);
  assert.equal(updates.get(australia.id).date, "2026-11-27");

  assert.equal(ariane.flag, "FR");
  assert.equal(ariane.statusGroup, "即將生效");
  assert.match(ariane.effectiveDate, /2027-01-01（第 6 條）/);
  assert.equal(ariane.articleCount, "7 條");
  assert.match(ariane.detailedOverview, /第 4 bis 條/);
  assert.equal(updates.get(ariane.id).sourceUrl, ariane.sourceUrl);

  assert.equal(guide.statusGroup, "指引");
  assert.match(guide.articleCount, /42 頁、2 份實務說明及 3 附件/);
  assert.match(guide.transition, /不把預告當成正式發布/);

  assert.equal(indonesia.jurisdiction, "印尼");
  assert.match(indonesia.category, /國會研議/);
  assert.match(indonesia.businessImpact, /非立法通過/);
  assert.equal(regulations.has(indonesia.id), false);
});

test("Vietnam separates the AI law, implementing decree and three transition cohorts", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const law = regulations.get("vietnam-ai-law-134-2025");
  const decree = regulations.get("vietnam-ai-law-implementing-decree-142-2026");
  const list = regulations.get("vietnam-high-risk-ai-list-decision-33-2026");

  for (const entry of [law, decree, list]) {
    assert.equal(entry.jurisdiction, "越南");
    assert.equal(entry.flag, "VN");
    assert.equal(entry.statusGroup, "生效");
  }
  assert.equal(law.articleCount, "35 條");
  assert.match(law.effectiveDate, /2026-03-01/);
  assert.match(law.transition, /18 個月.*12 個月/);
  assert.equal(decree.articleCount, "46 條");
  assert.match(decree.effectiveDate, /2026-05-01/);
  assert.match(decree.transition, /替代收件管道.*法律效力相同/);
  assert.match(list.effectiveDate, /2026-08-15/);
  assert.match(list.articleCount, /4 條.*46 項/);
  assert.match(list.transition, /生效前已運作.*2027-09-01 前.*其餘.*2027-03-01 前/);
  assert.match(list.transition, /生效起 6 個月內.*第 4 條第 3 項同樣須於 2027-03-01 前/);
  assert.equal(updates.get(list.id).date, "2026-08-15");
  assert.equal(updates.get(list.id).sourceUrl, list.sourceUrl);
});

test("the UK G20 proposal and Japan's consultation results do not change existing duties", async () => {
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const uk = updates.get("uk-g20-manchester-compact-frontier-ai-proposal-2026");
  const japan = updates.get("japan-ai-regulatory-barriers-results-2026");

  assert.equal(uk.date, "2026-11-30");
  assert.match(uk.category, /政策倡議/);
  assert.match(uk.summary, /不是已締結協議或新法/);
  assert.equal(japan.date, "2026-11-27");
  assert.match(japan.summary, /274 件.*未修改現行法/);
  assert.match(japan.businessImpact, /不等於主管機關採納/);
});

test("EU December milestone distinguishes the marking transition from prohibited practices", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const act = regulations.get("eu-ai-act");
  const omnibus = regulations.get("eu-ai-omnibus-2026");
  const guidance = regulations.get("eu-article-50-transparency-guidelines");
  const update = updates.get("eu-ai-act-december-2026-marking-and-prohibitions");

  assert.match(act.transition, /第 111\(4\) 條.*第 50\(2\) 條.*第 5 條新增禁止規則/);
  assert.match(omnibus.articleCount, /43 項/);
  assert.match(omnibus.transition, /2026-08-02 前已上市.*第 50\(2\) 條.*第 5\(1\)\(ba\)、\(bb\)/);
  assert.equal(guidance.statusGroup, "指引");
  assert.match(guidance.transition, /不是第 50\(4\) 條部署者揭露的展延/);
  assert.equal(update.date, "2026-12-02");
  assert.equal(update.sourceUrl, omnibus.sourceUrl);
});

test("Brazil's education resolution is in force while Canada's federal procurement bill remains a draft", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const brazil = regulations.get("brazil-cne-ai-education-resolution-1-2026");
  const history = updates.get("brazil-cne-ai-education-directives-homologated-2026");
  const canada = regulations.get("canada-c43-digital-transformation-canada-act-draft-2026");

  assert.equal(brazil.statusGroup, "生效");
  assert.equal(brazil.articleCount, "47 條");
  assert.match(brazil.effectiveDate, /2026-11-12（第 47 條/);
  assert.match(brazil.transition, /12 個月.*第 41 條禁止用途不適用/);
  assert.equal(history.date, "2026-11-10");
  assert.match(history.keyDate, /2026-11-12 正式刊登與生效/);
  assert.equal(history.sourceUrl, brazil.sourceUrl);

  assert.equal(canada.statusGroup, "草案");
  assert.match(canada.status, /二讀階段.*未生效/);
  assert.match(canada.promulgationDate, /2026-11-26.*11-30/);
  assert.match(canada.articleCount, /28 條、2 附表/);
  assert.match(canada.transition, /第 494 條擬延續既有.*未定企業/);
  assert.equal(updates.get(canada.id).sourceUrl, canada.sourceUrl);
});

test("Vietnam banking AI circular preserves phased duties and risk thresholds", async () => {
  const regulations = await readRegulations();
  const updates = await readJson("data/updates.json");
  const circular = regulations.find((entry) => entry.id === "vietnam-sbv-banking-ai-circular-53-2026");
  const update = updates.find((entry) => entry.id === circular.id);

  assert.equal(circular.statusGroup, "生效");
  assert.equal(circular.articleCount, "25 條");
  assert.match(circular.effectiveDate, /2026-11-15/);
  assert.match(circular.scope, /未整合業務流程或資訊系統.*不在本通函範圍/);
  assert.match(circular.transition, /第 14 條.*2027-01-01.*第 24 條.*2027-03-01/);
  assert.match(circular.transition, /2027-09-01.*持有高風險 AI 的機構不適用該人力延後/);
  assert.ok(circular.keyPoints.some((point) => /超過 1,000 萬.*超過 2,000 萬.*超過 5,000 萬.*超過 1 億/.test(point)));
  assert.ok(circular.keyPoints.some((point) => /達 5,000 萬.*不是低於門檻即可自動交易的許可/.test(point)));
  assert.equal(update.date, "2026-11-15");
  assert.equal(update.sourceUrl, circular.sourceUrl);
});

test("New Mexico is a distinct civil filing and OECD product safety guidance is non-binding", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const newMexico = updates.get("us-new-mexico-grok-consumer-protection-complaint-2026");
  const oecd = regulations.get("oecd-digital-consumer-product-health-safety-2026");

  assert.ok(updates.has("us-oregon-virginia-grok-state-consumer-protection-suits-2026"));
  assert.equal(newMexico.date, "2026-12-01");
  assert.match(newMexico.category, /已起訴、未判決/);
  assert.match(newMexico.keyDate, /D-101-CV-2026-03299/);
  assert.match(newMexico.summary, /州方指控，不是法院認定/);
  assert.ok(newMexico.keyPoints.some((point) => /不是已裁罰金額/.test(point)));
  assert.equal(new URL(newMexico.sourceUrl).hostname, "nmdoj.gov");

  assert.equal(oecd.statusGroup, "指引");
  assert.match(oecd.articleCount, /95 頁、4 章/);
  assert.match(oecd.transition, /不創設產品召回、通報或上市條件/);
  assert.equal(updates.get(oecd.id).date, "2026-12-01");
  assert.equal(updates.get(oecd.id).sourceUrl, oecd.sourceUrl);
});

test("Korean AI information reuse distinguishes the enacted law, decree draft and local ordinance", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const law = regulations.get("south-korea-pipa-ai-development-exception-act-21910");
  const draft = updates.get("south-korea-pipa-ai-development-enforcement-decree-draft-2026");
  const busan = updates.get("south-korea-busan-ai-basic-ordinance-8034");
  assert.equal(law.statusGroup, "即將生效");
  assert.match(law.effectiveDate, /^2027-03-09/);
  assert.match(law.articleCount, /4 條.*第 28 條之 12 至之 15/);
  assert.match(law.summary, /PIPC 審議及決議/);
  assert.match(draft.category, /草案.*未生效/);
  assert.match(draft.keyDate, /2027-01-04.*2027-03-09/);
  assert.equal(busan.date, "2026-12-02");
  assert.match(busan.category, /地方自治條例.*施行/);
  assert.match(busan.businessImpact, /不是私人企業申報期限/);
});

test("December updates distinguish an open ethics proposal, voluntary guidance and Taiwan's agency targets", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const washington = regulations.get("us-washington-rpc-ai-comments-draft-2026");
  const canada = regulations.get("canada-caisi-ai-agent-containment-guidelines-2026");
  const taiwan = regulations.get("taiwan-ai-basic-act");
  const taiwanMilestones = updates.get("taiwan-moda-ai-sector-regulatory-adjustment-milestones-2026");

  assert.equal(washington.statusGroup, "草案");
  assert.match(washington.articleCount, /11 條規則.*17 頁/);
  assert.match(washington.effectiveDate, /未定生效日/);
  assert.match(washington.transition, /2027 年 1 月.*2027-04-30/);
  assert.equal(updates.get(washington.id).date, "2026-12-03");
  assert.match(updates.get(washington.id).whatChanged, /未採納草案/);

  assert.equal(canada.statusGroup, "指引");
  assert.match(canada.articleCount, /26 頁、4 章/);
  assert.match(canada.effectiveDate, /無法定生效日/);
  assert.equal(updates.get(canada.id).date, "2026-11-30");
  assert.equal(updates.get(canada.id).sourceUrl, canada.sourceUrl);

  assert.equal(taiwan.articleCount, "20 條");
  assert.equal(taiwan.effectiveDate, "2026-01-14");
  assert.match(taiwan.transition, /施行後二年內.*2028-01-13 前.*不是企業/);
  assert.ok(taiwan.keyPoints.some((point) => /會商數發部認定為高風險.*警語/.test(point)));
  assert.match(taiwanMilestones.whatChanged, /不是基本法直接寫出的日期/);
  assert.match(taiwanMilestones.businessImpact, /現行.*義務不因調適而暫停/);
});

test("December RBI and DOJ guidance preserves scope, applicability, and publication milestones", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const rbi = regulations.get("india-rbi-model-risk-management-guidance-2026");
  const doj = regulations.get("us-doj-ai-corporate-compliance-prosecutorial-guidance-2026");
  const eba = updates.get("eu-eba-innovation-trends-ai-provider-concentration-2026");
  const shield = updates.get("taiwan-anti-fraud-shield-3-ai-policy-2026");

  assert.equal(rbi.statusGroup, "指引");
  assert.equal(rbi.articleCount, "6 章、60 個編號段落");
  assert.match(rbi.scope, /11 類.*外國銀行.*固定規則/);
  assert.match(rbi.effectiveDate, /未另列統一施行日/);
  assert.match(rbi.transition, /取代 2002 年.*RBI Directions/);
  assert.match(updates.get(rbi.id).businessImpact, /以指令為準/);

  assert.equal(doj.statusGroup, "指引");
  assert.match(doj.scope, /開發、部署或使用 AI/);
  assert.match(doj.transition, /不另定企業寬限期、通報期限/);
  assert.match(doj.detailedOverview, /意外行為本身不能證明犯罪/);
  assert.equal(updates.get(doj.id).sourceUrl, doj.sourceUrl);

  assert.equal(eba.date, "2026-12-03");
  assert.match(eba.summary, /86 家.*逾 72%.*不是全市場占比/);
  assert.match(eba.whatChanged, /另項.*14%.*不代表全都已上線/);
  assert.match(shield.keyDate, /2027–2028 年政策期程，非企業法定施行日/);
  assert.match(shield.businessImpact, /未設定業者新的資料共享、申報或阻斷時限/);
});

test("December Greek platform, CADA and Chinese agent updates preserve legal status and dates", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const platform = regulations.get("greece-platform-work-algorithmic-management-law-5364-2026");
  const implementation = regulations.get("greece-ai-act-implementation-law-5321-2026");
  const cada = regulations.get("eu-cloud-ai-development-act-proposal-2026");
  const opinion = updates.get("eu-cada-committee-of-the-regions-opinion-2026");
  const gui = updates.get("china-gui-agent-guiding-document-registration-2026");

  assert.equal(platform.jurisdiction, "希臘");
  assert.equal(platform.flag, "GR");
  assert.equal(platform.statusGroup, "生效");
  assert.match(platform.articleCount, /49 條.*第 1–24 條.*第 8–14 條/);
  assert.match(platform.effectiveDate, /2026-12-04 一般生效.*第 9 條.*2027-01-01/);
  assert.match(platform.transition, /第 24 條.*公布後六個月/);
  assert.equal(updates.get(platform.id).sourceUrl, platform.sourceUrl);
  assert.match(implementation.articleCount, /58 條.*第 1–26 條/);
  assert.match(implementation.transition, /2026-12-31.*不是私部門普遍申報期限/);
  assert.equal(cada.statusGroup, "草案");
  assert.match(cada.effectiveDate, /尚未生效/);
  assert.match(opinion.category, /無拘束力/);
  assert.match(opinion.keyDate, /2026-12-03.*12-04.*尚無生效日/);
  assert.match(gui.keyDate, /20266056-Z-469.*12 個月.*並非徵詢或合規期限/);
  assert.match(gui.whatChanged, /正在起草.*未提供.*實施日/);
  assert.match(gui.background, /GB\/Z 318-2026.*現行指導性技術文件/);
});

test("December LTSE proposal, Japan roadmap and Chinese certification preserve status and scope", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const ltse = regulations.get("us-ltse-long-tail-frontier-ai-listing-proposal-2026");
  const japan = regulations.get("japan-ai-act");
  const roadmap = updates.get("japan-ai-digital-interim-reform-roadmap-2026");
  const agents = regulations.get("china-ccrc-ai-agent-product-certification-2026");
  const inference = regulations.get("china-ccrc-device-cloud-inference-certification-2026");
  const launch = updates.get("china-ccrc-ai-agent-and-device-cloud-certification-launch-2026");

  assert.equal(ltse.statusGroup, "草案");
  assert.match(ltse.effectiveDate, /尚未生效/);
  assert.match(ltse.articleCount, /1 條 Rule 14\.430.*5 款.*9 頁/);
  assert.match(ltse.nextDeadline, /2026-12-28.*不是上市合規日/);
  assert.match(ltse.transition, /不足 90 天.*下一會計年度末/);
  assert.match(ltse.scope, /10-K、20-F 或 40-F.*自願加入/);
  assert.match(updates.get(ltse.id).sourceUrl, /govinfo\.gov.*2026-24702/);
  assert.equal(japan.statusGroup, "生效");
  assert.equal(japan.articleCount, "28 條");
  assert.match(japan.transition, /中期整理不會暫停或修改本法/);
  assert.match(japan.nextDeadline, /2027 年 1 月左右.*非修法公布日或企業合規期限/);
  assert.match(roadmap.whatChanged, /16,000.*3 月前.*6 月前.*2028 年 3 月/);
  assert.equal(agents.statusGroup, "指引");
  assert.equal(inference.statusGroup, "指引");
  assert.match(agents.articleCount, /通知 4 項.*CCRC-TR-157-2026.*未由通知公布/);
  assert.match(inference.articleCount, /通知 4 項.*CCRC-TR-155-2026.*未由通知公布/);
  assert.notEqual(agents.sourceUrl, inference.sourceUrl);
  assert.match(launch.keyDate, /2026-12-07 公開、落款 12-04.*無全產業法定取證截止日/);
});

test("UK chatbot consultation and NIST Privacy Framework distinguish legal authority from new obligations", async () => {
  const regulations = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const chatbot = regulations.get("uk-osa-ai-chatbots-illegal-content-consultation-2026");
  const privacy = regulations.get("us-nist-privacy-framework-11-final-2026");

  assert.equal(chatbot.statusGroup, "草案");
  assert.match(chatbot.effectiveDate, /尚無生效日.*第 216A 條授權.*2026-04-29/);
  assert.match(chatbot.articleCount, /6 節.*1–32.*非次級法規條文/);
  assert.match(chatbot.nextDeadline, /2027-01-26 23:59.*不是合規生效日/);
  assert.match(chatbot.scope, /內嵌功能.*代理式能力.*純離線/);
  assert.match(updates.get(chatbot.id).businessImpact, /豁免為定案.*仍須依現行法/);
  assert.equal(privacy.statusGroup, "指引");
  assert.match(privacy.articleCount, /43 頁、3 章、附錄 A–C.*附錄 D、E/);
  assert.match(privacy.effectiveDate, /自願採用.*沒有法定生效日/);
  assert.match(privacy.scope, /第 1\.2\.2 節.*機器學習、大型語言模型及自動化決策/);
  assert.match(updates.get(privacy.id).whatChanged, /完整 CSF 2\.0 對照另待發布/);
});

test("December AI framework, financial and ADM guidance and competition case preserve status and deadlines", async () => {
  const regs = new Map((await readRegulations()).map((entry) => [entry.id, entry]));
  const updates = new Map((await readJson("data/updates.json")).map((entry) => [entry.id, entry]));
  const draft = regs.get("us-nist-si-rmf-20-initial-draft-2026");
  const raai = regs.get("india-rbi-responsible-ai-adoption-raai-2026");
  const ico = regs.get("uk-ico-adm-profiling-final-guidance-2026");
  const cade = updates.get("brazil-cade-meta-whatsapp-ai-formal-proceeding-2026");

  assert.equal(draft.statusGroup, "草案");
  assert.match(draft.articleCount, /44 頁、2 部、4 個核心函數/);
  assert.match(draft.nextDeadline, /2027-02-08.*不是企業切換期限/);
  assert.match(regs.get("nist-ai-rmf").transition, /尚非定稿，不取代 1\.0/);
  assert.equal(raai.statusGroup, "指引");
  assert.match(raai.articleCount, /7 部、10 組指引、175 個編號段落/);
  assert.match(raai.transition, /12 月 3 日的模型風險管理指引/);
  assert.equal(ico.statusGroup, "指引");
  assert.match(ico.effectiveDate, /沒有獨立法定施行日.*2026-02-05/);
  assert.match(ico.detailedOverview, /提供資訊、允許陳述、取得人工介入及質疑決定/);
  assert.match(cade.keyDate, /08700\.012397\/2025-63.*非終局處分/);
  assert.match(cade.category, /正式行政程序，未決/);
});

test("December evidence consultation, scientific opinion, liability and refunds retain their legal status", async () => {
  const updates = new Map((await readJson("data/updates.json")).map((item) => [item.id, item]));
  const nist = updates.get("us-nist-deepfake-forensic-practices-rfi-2026");
  const opinion = updates.get("eu-ai-scientific-panel-rsi-opinion-2026");
  const liability = updates.get("uk-northern-ireland-ai-product-liability-guidance-2026");
  const refund = updates.get("us-ftc-accessibe-refund-claims-2026");

  assert.match(nist.category, /公開徵詢，非標準或規則/);
  assert.match(nist.keyDate, /2027-02-16.*17:00.*NIST-2026-0232/);
  assert.match(opinion.keyDate, /2026-11-22.*2026-12-16.*2026-12-17/);
  assert.match(opinion.businessImpact, /不構成.*第 90 條合格警示/);
  assert.match(liability.keyDate, /2026-12-09.*轉置立法仍待完成/);
  assert.match(liability.whatChanged, /獨立軟體.*一般不在/);
  assert.match(refund.keyDate, /2025-04-22.*2027-03-17/);
  assert.match(refund.whatChanged, /不是 2026 年另處/);
  for (const item of [nist, opinion, liability, refund]) {
    assert.equal(item.verifiedAt, "2026-12-19");
  }
});

test("Vietnam ethics instruments, ANPD restructuring, and UK drafts preserve legal force", async () => {
  const regs = new Map((await readRegulations()).map((item) => [item.id, item]));
  const updates = new Map((await readJson("data/updates.json")).map((item) => [item.id, item]));
  const framework = regs.get("vietnam-national-ai-ethics-framework-circular-05-2026");
  const handbook = regs.get("vietnam-most-ai-ethics-self-assessment-handbook-2026");
  const anpd = regs.get("brazil-anpd-internal-regulation-resolution-36-2026");
  const aisi = updates.get("uk-aisi-frontier-ai-technical-best-practices-drafts-2026");

  assert.equal(framework.statusGroup, "生效");
  assert.match(framework.effectiveDate, /2026-03-10/);
  assert.match(framework.scope, /公共服務.*其他.*鼓勵/);
  assert.equal(handbook.statusGroup, "指引");
  assert.match(handbook.transition, /無新增許可.*送件日/);
  assert.equal(anpd.statusGroup, "即將生效");
  assert.match(anpd.effectiveDate, /2027-01-02/);
  assert.match(anpd.transition, /不與新決議牴觸.*仍有效/);
  assert.match(aisi.category, /三份自願討論稿/);
  for (const item of [framework, handbook, anpd, aisi]) {
    assert.equal(item.verifiedAt, "2026-12-21");
  }
});

test("Brazil vote scheduling and FTC enforcement updates do not imply finality", async () => {
  const regs = await readRegulations();
  const bill = regs.find(({ id }) => id === "brazil-ai-bill-2338");
  const updates = new Map((await readJson("data/updates.json")).map((item) => [item.id, item]));
  const brazil = updates.get("brazil-pl-2338-house-vote-postponement-2026");
  const roblox = updates.get("us-ftc-states-roblox-child-safety-complaint-2026");
  const warning = updates.get("us-ftc-coppa-notice-warning-letters-2026");
  const reverse = regs.find(({ id }) => id === "us-ftc-doj-reverse-acquihire-hsr-policy-2026");

  assert.equal(bill.statusGroup, "草案");
  assert.match(bill.articleCount, /85 條.*非定稿/);
  assert.match(bill.transition, /6 個月及 12 個月.*未起算/);
  assert.match(brazil.keyDate, /2027 年 2 月，未定確切日/);
  assert.match(roblox.keyDate, /2026-12-21.*12-22.*2:26-cv-01275.*未決/);
  assert.match(warning.category, /執法警告，非裁罰/);
  assert.equal(reverse.statusGroup, "指引");
  assert.match(reverse.scope, /只有一般聘用或只有非專屬授權/);
  assert.match(reverse.effectiveDate, /無獨立法定生效日/);
  for (const item of [bill, brazil, roblox, warning, reverse]) {
    assert.equal(item.verifiedAt, "2026-12-23");
  }
});

test("December Taiwan copyright, US coordination, and Japan procurement records are not new laws", async () => {
  const regs = new Map((await readRegulations()).map((item) => [item.id, item]));
  const updates = new Map((await readJson("data/updates.json")).map((item) => [item.id, item]));
  const ids = [
    "taiwan-tipo-generative-ai-copyright-guidance-v1-2026",
    "us-si-force-federal-enforcement-coordination-memo-2026",
    "japan-digital-agency-ai-driven-development-ds930-2026",
  ];
  for (const id of ids) {
    assert.equal(regs.get(id).statusGroup, "指引");
    assert.equal(regs.get(id).verifiedAt, "2026-12-25");
    assert.equal(updates.get(id).verifiedAt, "2026-12-25");
  }
  assert.match(regs.get(ids[0]).status, /不具法律拘束力/);
  assert.match(regs.get(ids[1]).promulgationDate, /正文未署日期/);
  assert.match(regs.get(ids[2]).scope, /非政府專案可參照/);
  assert.match(regs.get(ids[2]).effectiveDate, /招標文件及契約/);
});

test("regulatory updates contain actionable compliance analysis", async () => {
  const updates = await readJson("data/updates.json");
  assert.ok(updates.length >= 13);

  const updateIds = new Set(updates.map((update) => update.id));
  for (const id of [
    "brazil-anpd-ai-sandbox-consultation-2026",
    "canada-ai-transparency-consultation-2026",
    "korea-ai-decree-amendment-effective-2026",
    "australia-ai-framework-office-2026",
  ]) {
    assert.ok(updateIds.has(id), `missing current regulatory update: ${id}`);
  }

  for (const update of updates) {
    assert.match(update.sourceUrl, /^https:\/\//);
    assert.match(update.verifiedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(update.authority.length >= 8);
    assert.ok(update.keyDate.length >= 15);
    assert.ok(update.affectedCompanies.length >= 30);
    assert.ok(update.summary.length >= 45);
    assert.ok(update.background.length >= 70);
    assert.ok(update.whatChanged.length >= 70);
    assert.ok(update.businessImpact.length >= 70);
    assert.ok(update.action.length >= 35);
    assert.ok(update.keyPoints.length >= 5);
  }
});

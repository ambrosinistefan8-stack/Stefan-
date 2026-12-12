"use strict";

const element = id => document.getElementById(id);
const controls = {
  request: element("request-input"),
  project: element("project-url"),
  video: element("video-url"),
  prepare: element("prepare-button"),
  sample: element("use-demo-video"),
  approval: element("approve-button"),
  retry: element("retry-button"),
  decline: element("decline-button"),
  rejection: element("load-rejection"),
  exportReceipt: element("export-receipt"),
};
const stages = ["request", "source", "approval", "tool", "receipt"];
const state = { brief: null, proposal: null, decision: null, receipt: null, busy: false };
const savedProposalKey = "amb:last-proposal:v2";
function rememberProposal(id) {
  try {
    if (id) sessionStorage.setItem(savedProposalKey, id);
    else sessionStorage.removeItem(savedProposalKey);
  } catch { /* The workflow remains usable if browser storage is disabled. */ }
}
function savedProposalId() {
  try { return sessionStorage.getItem(savedProposalKey); } catch { return null; }
}
const formatDate = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

function create(tag, value, className) {
  const node = document.createElement(tag);
  if (value != null) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function publicLink(url, label = url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return create("span", label);
    const link = create("a", label);
    link.href = parsed.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  } catch {
    return create("span", label);
  }
}

function displayDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Time unavailable" : formatDate.format(date) + " UTC";
}

async function request(path, payload) {
  const options = payload ? {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  } : { cache: "no-store" };
  const response = await fetch(path, options);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || body.message || "The test portal could not process this request.");
  return body;
}

function tag(id, label, tone = "") {
  const box = element(id);
  box.textContent = label;
  box.dataset.tone = tone;
}

function setStage(name, completed = []) {
  stages.forEach(id => {
    const station = document.querySelector('[data-stage="' + id + '"]');
    const link = station.querySelector("a");
    station.dataset.state = completed.includes(id) ? "complete" : "";
    if (name === id) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  });
  const current = element("current-stage");
  if (current) current.textContent = name ? name[0].toUpperCase() + name.slice(1) : "Request";
}

function actions() {
  const ready = Boolean(state.brief) && !state.busy;
  controls.prepare.disabled = !ready;
  controls.sample.disabled = !ready || !state.brief.exampleVideoUrl || Boolean(controls.video.value);
  controls.rejection.disabled = !ready;
  controls.approval.disabled = !ready || !state.proposal || Boolean(state.decision);
  controls.decline.disabled = !ready || !state.proposal || Boolean(state.decision);
  controls.retry.disabled = !ready || !state.proposal || !["recorded", "reused"].includes(state.decision);
  controls.exportReceipt.disabled = state.busy || !state.receipt;
  [controls.request, controls.project, controls.video].forEach(input => { input.readOnly = state.busy; });
}

function feedback(title, detail, tone = "") {
  element("request-status").textContent = title;
  element("request-detail").textContent = detail;
  element("request-feedback").dataset.tone = tone;
}

function revealSource(ids, hint = "") {
  const sources = Array.from(element("source-list").querySelectorAll("details"));
  const selected = sources.find(node => ids.includes(node.dataset.sourceId))
    || sources.find(node => hint && node.textContent.toLowerCase().includes(hint.toLowerCase()))
    || sources[0];
  if (selected) selected.open = true;
}

function renderSources(brief) {
  element("brief-title").textContent = brief.title || "Exact source excerpts";
  const list = element("source-list");
  for (const [index, source] of (brief.sources || []).entries()) {
    const item = create("details", null, "source");
    item.dataset.sourceId = String(source.id);
    item.id = "source-excerpt-" + index;
    const summary = create("summary", source.label || "Source excerpt");
    summary.append(" ", create("span", source.id, "source-id"));
    item.append(summary, create("p", source.text));
    list.append(item);
  }
  element("source-empty").hidden = list.childElementCount > 0;
  tag("source-count", list.childElementCount + (list.childElementCount === 1 ? " excerpt" : " excerpts"));
  element("source-version").textContent = "Fixed fictional source · " + (brief.version || "version unavailable");
}

function field(list, label, value) {
  list.append(create("dt", label));
  const description = create("dd");
  description.append(value instanceof Node ? value : document.createTextNode(value || "Unavailable"));
  list.append(description);
}

function references(sourceIds) {
  const row = create("span", null, "source-references");
  for (const id of sourceIds || []) {
    const excerpt = Array.from(element("source-list").children).find(node => node.dataset.sourceId === String(id));
    if (!excerpt) continue;
    const source = create("a", String(id));
    source.href = "#" + excerpt.id;
    source.addEventListener("click", () => { excerpt.open = true; });
    row.append(source);
  }
  return row;
}

function renderProposal(proposal) {
  const proposalView = element("proposal-view");
  proposalView.replaceChildren();
  if (proposal) {
    const list = create("dl", null, "proposal-fields");
    field(list, "Proposal ID", create("code", proposal.id, "record-id"));
    field(list, "Team", proposal.team);
    field(list, "Project", publicLink(proposal.projectUrl));
    field(list, "Video", publicLink(proposal.videoUrl));
    if (proposal.validator) field(list, "Link syntax", typeof proposal.validator === "string" ? proposal.validator : JSON.stringify(proposal.validator));
    const sourceLinks = references(proposal.sourceIds);
    if (sourceLinks.childElementCount) field(list, "Source", sourceLinks);
    proposalView.append(list);
  }
  element("approval-note").hidden = Boolean(proposal);
}

async function records() {
  const { records: entries, count } = await request("/api/records");
  renderRecords(entries, count);
}

function renderRecords(entries, count) {
  const list = element("record-list");
  list.replaceChildren();
  tag("record-count", count + (count === 1 ? " record" : " records"), count > 0 ? "positive" : "");
  if (!entries.length) {
    list.append(create("p", "No records in the test portal yet.", "muted empty"));
    return;
  }
  const table = create("table");
  const header = create("thead");
  const columns = create("tr");
  for (const label of ["Record ID", "Team", "Project", "Video", "Recorded at"]) {
    const heading = create("th", label);
    heading.scope = "col";
    columns.append(heading);
  }
  header.append(columns);
  table.append(header);
  const rows = create("tbody");
  for (const receipt of entries) {
    const row = create("tr");
    row.dataset.recordId = receipt.id;
    row.append(
      create("td", receipt.id),
      create("td", receipt.team),
      create("td"),
      create("td"),
      create("td", displayDate(receipt.createdAt)),
    );
    row.children[2].append(publicLink(receipt.projectUrl, "Open project"));
    row.children[3].append(publicLink(receipt.videoUrl, "Open video"));
    rows.append(row);
  }
  table.append(rows);
  list.append(table);
}

function resetDecision() {
  state.proposal = null;
  state.decision = null;
  state.receipt = null;
  rememberProposal(null);
  renderProposal(null);
  tag("approval-status", "Waiting");
  tag("tool-status", "Idle");
  tag("receipt-status", "Pending");
  renderReceipt(null);
  element("tool-detail").textContent = "Waiting for approval.";
  element("receipt-detail").textContent = "A successful write includes a record read back from the portal.";
}

async function prepare({ team } = {}) {
  if (state.busy || !state.brief) return;
  state.busy = true;
  resetDecision();
  actions();
  feedback("Checking request", "Reading the fields against the competition brief.");
  try {
    const result = await request("/api/prepare", {
      request: controls.request.value,
      projectUrl: controls.project.value,
      videoUrl: controls.video.value,
      ...(team ? { team } : {}),
    });
    state.proposal = result.proposal;
    const intentNames = {prepare:"prepare a submission",lookup:"read existing receipts",unrelated:"outside this agent's task",uncertain:"clarification needed"};
    element("intake-summary").textContent = "Local classifier: " + (intentNames[result.intake?.intent] || "clarification needed") + ".";
    renderProposal(result.proposal);
    if (result.proposal) {
      rememberProposal(result.proposal.id);
      const ids = (result.proposal.sourceIds || []).map(String);
      revealSource(ids, "video");
      if (result.status === "already_recorded") {
        state.decision = "reused";
        renderReceipt(result.receipt);
        feedback("Existing receipt recovered", result.question);
        tag("approval-status", "Approved", "positive");
        tag("tool-status", "Read only", "positive");
        tag("receipt-status", "Verified", "positive");
        element("tool-detail").textContent = "The already recorded submission was read back.";
        element("receipt-detail").textContent = "The same reviewed fields keep their original receipt.";
        setStage("receipt", stages.slice(0, 4));
      } else if (result.status === "already_declined") {
        state.decision = "rejected";
        feedback("Earlier decline retained", result.question);
        tag("approval-status", "Declined", "warning");
        tag("tool-status", "Not run");
        tag("receipt-status", "None");
        setStage("approval", ["request", "source"]);
      } else {
        feedback("Ready for review", "The test portal has not recorded an entry.");
        tag("approval-status", "Ready", "positive");
        setStage("approval", ["request", "source"]);
      }
    } else if (result.status === "lookup") {
      renderRecords(result.lookup.records, result.lookup.count);
      feedback("Existing receipts read", result.question);
      tag("approval-status", "Not requested");
      tag("tool-status", "Read only", "positive");
      element("tool-detail").textContent = "Only existing test-portal records were read.";
      setStage("receipt", ["request"]);
    } else if (["unsupported", "clarification"].includes(result.status)) {
      feedback(result.status === "unsupported" ? "Task outside this demo" : "Please clarify the task", result.question, "warning");
      tag("approval-status", "Not prepared");
      element("tool-detail").textContent = "No writable proposal was created.";
      setStage("request");
    } else {
      const missing = result.missing || [];
      const missingField = missing[0] || "Information";
      const videoMissing = /video/i.test(missingField);
      const projectMissing = /project/i.test(missingField);
      const headline = videoMissing ? "Demo video missing" : projectMissing ? "Project URL missing" : "More information needed";
      feedback(headline, result.question || "Complete the required fields.", "warning");
      revealSource([], videoMissing ? "video" : projectMissing ? "project" : "");
      setStage("source", ["request"]);
    }
  } catch (error) {
    feedback("Could not check request", error.message, "warning");
    setStage("request");
  } finally {
    state.busy = false;
    actions();
  }
}

function renderReceipt(receipt) {
  state.receipt = receipt;
  const output = element("receipt-content");
  output.replaceChildren();
  delete output.dataset.receiptId;
  if (!receipt) return;
  output.dataset.receiptId = receipt.id;
  field(output, "Record ID", create("code", receipt.id, "record-id"));
  field(output, "Proposal ID", create("code", receipt.proposalId, "record-id"));
  field(output, "Team", receipt.team);
  field(output, "Recorded at", displayDate(receipt.createdAt));
  if (receipt.sourceVersion) field(output, "Source version", receipt.sourceVersion);
  if (receipt.proposalFingerprint) field(output, "Snapshot hash", create("code", receipt.proposalFingerprint, "record-id"));
}

async function restoreProposal() {
  const id = savedProposalId();
  if (!id || !/^P-[a-f0-9]{32}$/.test(id)) { rememberProposal(null); return false; }
  try {
    const saved = await request("/api/proposals/" + encodeURIComponent(id));
    state.proposal = saved.proposal;
    state.decision = saved.status === "approved" ? "recorded" : saved.status === "rejected" ? "rejected" : null;
    controls.request.value = "Prepare the saved fictional submission.\nTeam: " + saved.proposal.team;
    controls.project.value = saved.proposal.projectUrl;
    controls.video.value = saved.proposal.videoUrl;
    renderProposal(saved.proposal);
    renderReceipt(saved.receipt);
    revealSource(saved.proposal.sourceIds || []);
    element("intake-summary").textContent = "Saved material read back. No new classification or approval ran during reload.";
    if (saved.status === "approved") {
      tag("approval-status", "Approved", "positive");
      tag("tool-status", "Restored by reading", "positive");
      tag("receipt-status", "Verified", "positive");
      element("tool-detail").textContent = "The existing record was read back. Reload created no new record.";
      element("receipt-detail").textContent = "The original receipt ID was recovered from the test portal.";
      feedback("Receipt recovered", "The completed submission and its original receipt are available again.");
      setStage("receipt", stages.slice(0, 4));
    } else if (saved.status === "rejected") {
      tag("approval-status", "Declined", "warning");
      tag("tool-status", "Not run");
      tag("receipt-status", "None");
      element("tool-detail").textContent = "The earlier decline remains in force.";
      element("receipt-detail").textContent = "No receipt was created for this proposal.";
      feedback("Decline restored", "This proposal is still declined. Reload did not change the decision.");
      setStage("approval", ["request", "source"]);
    } else {
      tag("approval-status", "Ready", "positive");
      feedback("Review restored", "The checked material is back. You still decide whether to approve or decline it.");
      element("tool-detail").textContent = "Waiting for your explicit decision. Reload has not recorded an entry.";
      setStage("approval", ["request", "source"]);
    }
    return true;
  } catch (error) {
    rememberProposal(null);
    feedback("Saved review unavailable", error.message + " Check the fields to start a new review.", "warning");
    return false;
  }
}

async function decide(decision) {
  if (!state.proposal || state.busy) return;
  state.busy = true;
  actions();
  setStage("tool", ["request", "source", "approval"]);
  tag("tool-status", "Working");
  element("tool-detail").textContent = decision === "approve" ? "Waiting for the test portal response." : "Recording the decision without calling the portal tool.";
  try {
    const result = await request("/api/decide", { id: state.proposal.id, decision });
    state.decision = result.status;
    const refused = result.status === "rejected";
    const reused = result.status === "reused";
    tag("approval-status", refused ? "Declined" : "Approved", refused ? "warning" : "positive");
    tag("tool-status", refused ? "Not run" : reused ? "Existing record" : "Recorded", refused ? "" : "positive");
    element("tool-detail").textContent = refused ? "The declined proposal did not invoke the portal tool." : reused ? "The portal returned the existing record for this proposal." : "The test portal returned a new record.";
    tag("receipt-status", refused ? "None" : reused ? "Reused" : "Verified", refused ? "" : "positive");
    element("receipt-detail").textContent = refused ? "No record was created by this decision." : reused ? "The same record ID came back after approval was retried." : "Record details returned by the test portal.";
    renderReceipt(result.receipt);
    setStage("receipt", ["request", "source", "approval", ...(refused ? [] : ["tool"])]);
    await records().catch(error => {
      tag("record-count", "Unavailable", "warning");
      element("record-list").replaceChildren(create("p", error.message, "muted empty"));
    });
  } catch (error) {
    tag("tool-status", "Error", "warning");
    element("tool-detail").textContent = error.message;
  } finally {
    state.busy = false;
    actions();
  }
}

element("request-form").addEventListener("submit", event => {
  event.preventDefault();
  prepare();
});

controls.sample.addEventListener("click", () => {
  if (!state.brief?.exampleVideoUrl) return;
  controls.video.value = state.brief.exampleVideoUrl;
  prepare();
});

controls.rejection.addEventListener("click", () => {
  if (!state.brief) return;
  const example = state.brief.exampleRejected;
  const fallback = "Prepare a separate fictional submission so the reviewer can decline it.";
  controls.request.value = typeof example === "string" ? example : example?.request || example?.prompt || fallback;
  controls.project.value = example?.projectUrl || state.brief.exampleProjectUrl || "";
  controls.video.value = example?.videoUrl || state.brief.exampleVideoUrl || "";
  prepare({ team: example?.team || "Decline scenario" });
});

controls.approval.addEventListener("click", () => decide("approve"));
controls.retry.addEventListener("click", () => decide("approve"));
controls.decline.addEventListener("click", () => decide("reject"));
controls.exportReceipt.addEventListener("click", () => {
  if (!state.receipt) return;
  const output = {
    schema: "submit-with-evidence/receipt-v1",
    kind: "synthetic-test-portal-receipt",
    exportedAt: new Date().toISOString(),
    receipt: state.receipt,
    sourceExcerpts: state.brief?.sources || [],
    limitations: "A receipt from this demo, not evidence of entry to an external competition. URL availability was not checked.",
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(output, null, 2) + "\n"], {type:"application/json"}));
  const link = create("a");
  link.href = url;
  link.download = "receipt-" + state.receipt.id + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
[controls.request, controls.project, controls.video].forEach(input => input.addEventListener("input", () => {
  if (state.proposal || state.decision) resetDecision();
  feedback("Request changed", "Check the updated fields before making a decision.");
  setStage("request");
  actions();
}));

const toggle = element("view-toggle");
toggle?.addEventListener("click", () => {
  const quiet = document.body.classList.toggle("quiet-view");
  toggle.setAttribute("aria-pressed", String(quiet));
  toggle.textContent = quiet ? "Switch to depth view" : "Switch to quiet view";
});

async function initialize() {
  setStage("request");
  try {
    state.brief = await request("/api/brief");
    renderSources(state.brief);
    controls.request.value = state.brief.prompt || "";
    controls.project.value = state.brief.exampleProjectUrl || "";
    feedback("Ready to check", "Add a separate video URL, then check the request. The local model will choose the appropriate task.");
    revealSource(["brief-2"]);
    await Promise.all([restoreProposal(), records()]);
  } catch (error) {
    feedback("Test portal unavailable", error.message, "warning");
    tag("record-count", "Unavailable", "warning");
    if (!state.brief) element("source-empty").textContent = "Could not load source excerpts.";
  } finally {
    actions();
  }
}

initialize();

// Functions of the HyperFrames 0.10.69 command `check` (Apache-2.0, HeyGen), taken over unchanged: which findings count, for how long, and how contrast is measured.
var FINAL_FRAME_OFFSET_SEC = 1 / 30;
var FINAL_FRAME_SETTLE_WINDOW_SEC = 0.1;
var FINAL_FRAME_SETTLE_TOLERANCE_PX = 2;
function finalFrameSampleTime(duration) {
  if (!Number.isFinite(duration) || duration <= 0) return null;
  return duration > FINAL_FRAME_OFFSET_SEC ? roundTime(duration - FINAL_FRAME_OFFSET_SEC) : roundTime(duration / 2);
}
function finalFrameSettleTime(duration, finalFrameTime) {
  if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(finalFrameTime)) return null;
  const delta = Math.min(FINAL_FRAME_SETTLE_WINDOW_SEC, duration / 4);
  const earlier = roundTime(Math.max(0, finalFrameTime - delta));
  return finalFrameTime - earlier > 1e-3 ? earlier : null;
}
function finalFrameIssueKey(issue) {
  return `${issue.code}|${issue.selector}|${issue.containerSelector ?? ""}`;
}
function rectsWithinTolerance(a, b, tolerance = FINAL_FRAME_SETTLE_TOLERANCE_PX) {
  return Math.abs(a.left - b.left) <= tolerance && Math.abs(a.top - b.top) <= tolerance && Math.abs(a.right - b.right) <= tolerance && Math.abs(a.bottom - b.bottom) <= tolerance;
}
function isSettledOnFinalFrame(finalIssue, earlierIssues) {
  const key = finalFrameIssueKey(finalIssue);
  return earlierIssues.some(
    (prev) => finalFrameIssueKey(prev) === key && rectsWithinTolerance(finalIssue.rect, prev.rect) && (!finalIssue.containerRect || !prev.containerRect || rectsWithinTolerance(finalIssue.containerRect, prev.containerRect))
  );
}
function buildLayoutSampleTimes({ duration, samples, at }) {
  if (at?.length) {
    return uniqueSortedTimes(
      at.filter(
        (time) => Number.isFinite(time) && time >= 0 && (duration <= 0 || time <= duration)
      )
    );
  }
  if (!Number.isFinite(duration) || duration <= 0 || samples <= 0) return [];
  const count = Math.max(1, Math.floor(samples));
  return Array.from({ length: count }, (_, index) => roundTime((index + 0.5) / count * duration));
}
function dedupeLayoutIssues(issues) {
  const seen = new Set();
  const result = [];
  for (const issue of issues) {
    const key = [
      Reflect.get(issue, "sourceFile") ?? "",
      issue.code,
      issue.severity,
      issue.time.toFixed(3),
      issue.selector,
      issue.containerSelector ?? "",
      issue.text ?? "",
      issue.overflow ? formatOverflow(issue.overflow) : "",
      framePositionKey(issue)
    ].join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(issue);
  }
  return result;
}
var CONTENT_OVERLAP_HELD_ERROR_MS = 500;
var HELD_ACROSS_SAMPLES_MIN_OCCURRENCES = 2;
var PERSISTENCE_TIERED_CODES = new Set([
  "text_box_overflow",
  "clipped_text",
  "canvas_overflow",
  "container_overflow",
  "content_overlap",
  "visibility_escapes_segment",
  "text_occluded",
  "text_over_line",
  "escaped_container",
  "panel_out_of_canvas",
  "canvas_content_at_edge",
  "connector_detached",
  "connector_orphan"
]);
var CONTIGUOUS_SAMPLE_GAP_MS = CONTENT_OVERLAP_HELD_ERROR_MS * 2;
var TEXT_AGNOSTIC_KEY_CODES = new Set([
  "content_overlap",
  "text_occluded",
  "text_over_line"
]);
function collapseStaticLayoutIssues(issues, totalSampleCount, sampleTimes, finalFrame) {
  const groups = new Map();
  for (const issue of issues) {
    const key = staticIssueKey(issue);
    const existing = groups.get(key);
    if (!existing) {
      groups.set(key, {
        issue,
        firstSeen: issue.time,
        lastSeen: issue.time,
        occurrences: 1,
        times: [issue.time]
      });
      continue;
    }
    existing.firstSeen = Math.min(existing.firstSeen, issue.time);
    existing.lastSeen = Math.max(existing.lastSeen, issue.time);
    existing.occurrences += 1;
    existing.times.push(issue.time);
  }
  const sampleCount = totalSampleCount ?? new Set(issues.map((issue) => issue.time)).size;
  const multiSampleRun = sampleCount > 1;
  const finalFrameCovered = hasTransientCoverAtFinalFrame(
    groups.values(),
    multiSampleRun,
    sampleCount,
    finalFrame?.time
  );
  return [...groups.values()].map(
    ({ issue, firstSeen, lastSeen, occurrences, times }) => tierIssue(
      {
        ...issue,
        firstSeen,
        lastSeen,
        occurrences,
        heldMs: longestContiguousRunMs(times),
        times: [...new Set(times)].sort((a, b) => a - b)
      },
      multiSampleRun,
      sampleCount,
      sampleTimes,
      finalFrame,
      finalFrameCovered
    )
  );
}
function hasTransientCoverAtFinalFrame(groups, multiSampleRun, sampleCount, finalFrameTime) {
  if (!multiSampleRun || finalFrameTime === void 0) return false;
  for (const { issue, occurrences, times } of groups) {
    if (issue.code !== "canvas_covered" || occurrences * 2 >= sampleCount) continue;
    if (times.some((time) => Math.abs(time - finalFrameTime) < 1e-3)) return true;
  }
  return false;
}
function longestContiguousRunMs(times) {
  const run = longestContiguousRun(times);
  return ((run.at(-1) ?? 0) - (run[0] ?? 0)) * 1e3;
}
function longestContiguousRun(times) {
  const sorted = [...new Set(times)].sort((a, b) => a - b);
  let longest = [];
  let run = [];
  const span = (values) => (values.at(-1) ?? 0) - (values[0] ?? 0);
  for (const current of sorted) {
    const previous = run.at(-1);
    if (previous !== void 0 && (current - previous) * 1e3 > CONTIGUOUS_SAMPLE_GAP_MS) {
      if (longest.length === 0 || span(run) > span(longest)) longest = run;
      run = [];
    }
    run.push(current);
  }
  return longest.length === 0 || span(run) > span(longest) ? run : longest;
}
function coverTier(issue, sampleCount) {
  return (issue.occurrences ?? 1) * 2 >= sampleCount ? issue : { ...issue, severity: "info" };
}
function tierIssue(issue, multiSampleRun, sampleCount, sampleTimes, finalFrame, finalFrameCovered = false) {
  if (multiSampleRun && issue.code === "canvas_covered") return coverTier(issue, sampleCount);
  return applyPersistenceTier(issue, multiSampleRun, sampleTimes, finalFrame, finalFrameCovered);
}
function caughtForWholeLifetime(issue, sampleTimes) {
  if (!issue.lifetime || !sampleTimes) return false;
  const { start, end } = issue.lifetime;
  const sampled = sampleTimes.filter((time) => time >= start && time < end).length;
  return (issue.occurrences ?? 1) >= sampled;
}
function caughtOnSettledFinalFrame(issue, finalFrame) {
  if (!finalFrame) return false;
  return Math.abs((issue.lastSeen ?? issue.time) - finalFrame.time) < 1e-3 && finalFrame.settledKeys.has(finalFrameIssueKey(issue));
}
function tierSingleOccurrence(issue, sampleTimes, finalFrame, finalFrameCovered = false) {
  if (caughtOnSettledFinalFrame(issue, finalFrame) && !(finalFrameCovered && issue.code === "text_occluded")) {
    const promoteOverflow = issue.code === "canvas_overflow" && isCanvasBreachLargeVisible(issue);
    return promoteOverflow ? { ...issue, severity: "warning" } : issue;
  }
  return caughtForWholeLifetime(issue, sampleTimes) ? issue : { ...issue, severity: "info" };
}
function applyPersistenceTier(issue, multiSampleRun, sampleTimes, finalFrame, finalFrameCovered = false) {
  if (!multiSampleRun || !PERSISTENCE_TIERED_CODES.has(issue.code)) return issue;
  const occurrences = issue.occurrences ?? 1;
  if (occurrences <= 1) {
    return tierSingleOccurrence(issue, sampleTimes, finalFrame, finalFrameCovered);
  }
  const promoted = heldPromotion(issue, occurrences);
  return promoted ? { ...issue, severity: promoted } : issue;
}
function heldPromotion(issue, occurrences) {
  if (issue.code === "content_overlap" && isContentOverlapHeldLongEnough(issue, occurrences)) {
    return "error";
  }
  if (issue.code === "canvas_overflow" && occurrences >= HELD_ACROSS_SAMPLES_MIN_OCCURRENCES && isCanvasBreachLargeVisible(issue)) {
    return "warning";
  }
  return null;
}
function isCanvasBreachLargeVisible(issue) {
  if (!issue.overflow || !issue.containerRect) return false;
  const breach = Math.max(
    ...Object.values(issue.overflow).filter((value) => typeof value === "number")
  );
  if (breach < Math.min(issue.containerRect.width, issue.containerRect.height) * 0.05) return false;
  const container = issue.containerRect;
  const overlapX = Math.min(issue.rect.right, container.right) - Math.max(issue.rect.left, container.left);
  const overlapY = Math.min(issue.rect.bottom, container.bottom) - Math.max(issue.rect.top, container.top);
  return overlapX > 0 && overlapY > 0;
}
function isContentOverlapHeldLongEnough(issue, occurrences) {
  if (occurrences < HELD_ACROSS_SAMPLES_MIN_OCCURRENCES) return false;
  const firstSeen = issue.firstSeen ?? issue.time;
  const lastSeen = issue.lastSeen ?? issue.time;
  const heldMs = issue.heldMs ?? (lastSeen - firstSeen) * 1e3;
  return heldMs >= CONTENT_OVERLAP_HELD_ERROR_MS;
}
function isGuidanceIssue(issue) {
  return issue.code === "outside_safe_zone";
}
function limitLayoutIssues(issues, maxIssues) {
  const limit = Math.max(1, Math.floor(maxIssues));
  const sortedIssues = [...issues].sort((a, b) => {
    const severityDelta = severityRank(a.severity) - severityRank(b.severity);
    if (severityDelta !== 0) return severityDelta;
    const guidanceDelta = Number(isGuidanceIssue(a)) - Number(isGuidanceIssue(b));
    return guidanceDelta !== 0 ? guidanceDelta : a.time - b.time;
  });
  return {
    issues: sortedIssues.slice(0, limit),
    totalIssueCount: issues.length,
    truncated: issues.length > limit
  };
}
function severityRank(severity) {
  if (severity === "error") return 0;
  if (severity === "warning") return 1;
  return 2;
}
function staticIssueKey(issue) {
  return [
    Reflect.get(issue, "sourceFile") ?? "",
    issue.code,
    issue.severity,
    issue.selector,
    issue.containerSelector ?? "",
    TEXT_AGNOSTIC_KEY_CODES.has(issue.code) ? "" : issue.text ?? "",
    issue.overflow ? formatOverflow(issue.overflow) : "",
    framePositionKey(issue)
  ].join("|");
}
function framePositionKey(issue) {
  return issue.code === "frame_out_of_frame" || issue.code === "connector_detached" || issue.code === "connector_orphan" ? `${Math.round(issue.rect.left)},${Math.round(issue.rect.top)}` : "";
}
function uniqueSortedTimes(times) {
  const rounded = times.map(roundTime);
  return [...new Set(rounded)].sort((a, b) => a - b);
}
function mergeSampleTimes(...lists) {
  return uniqueSortedTimes(lists.flat());
}
function formatOverflow(overflow) {
  return ["left", "right", "top", "bottom"].flatMap((side) => {
    const value = overflow[side];
    return value == null ? [] : `${side} ${formatNumber(value)}px`;
  }).join(", ");
}
function formatNumber(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}
function roundTime(value) {
  return Math.round(value * 1e3) / 1e3;
}
function relativeLuminance(color) {
  const channel = (value) => {
    const srgb = value / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(color[0]) + 0.7152 * channel(color[1]) + 0.0722 * channel(color[2]);
}
function contrastRatio(first, second) {
  const firstLuminance = relativeLuminance(first);
  const secondLuminance = relativeLuminance(second);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}
function requiredContrastRatio(large) {
  return large ? 3 : 4.5;
}
function suggestCompliantForegroundColor(foreground, background, requiredRatio) {
  if (contrastRatio(foreground, background) >= requiredRatio) return [...foreground];
  const black = [0, 0, 0];
  const white = [255, 255, 255];
  const target = contrastRatio(white, background) >= contrastRatio(black, background) ? white : black;
  for (let step = 1; step <= 255; step += 1) {
    const amount = step / 255;
    const candidate = [
      Math.round(foreground[0] + (target[0] - foreground[0]) * amount),
      Math.round(foreground[1] + (target[1] - foreground[1]) * amount),
      Math.round(foreground[2] + (target[2] - foreground[2]) * amount)
    ];
    if (contrastRatio(candidate, background) >= requiredRatio) return candidate;
  }
  return [...target];
}
function parseColorRGBA(color) {
  const body = /rgba?\(([^)]+)\)/.exec(color ?? "")?.[1];
  if (body == null) return null;
  const p = body.split(",").map((s) => parseFloat(s.trim()));
  if (p.length < 3 || p.some((n) => Number.isNaN(n))) return null;
  const [r, g, b, a] = p;
  if (r == null || g == null || b == null) return null;
  return [r, g, b, a ?? 1];
}
function computeSampleRect(bbox, canvasWidth, canvasHeight) {
  const x0 = Math.max(0, Math.round(bbox.x) + 1);
  const x1 = Math.min(canvasWidth - 1, Math.round(bbox.x + bbox.w) - 1);
  const y0 = Math.max(0, Math.round(bbox.y) + 1);
  const y1 = Math.min(canvasHeight - 1, Math.round(bbox.y + bbox.h) - 1);
  if (x1 <= x0 || y1 <= y0) return null;
  return { x0, x1, y0, y1 };
}
function sampleGridPoints(rect2, maxCols = 12, maxRows = 6) {
  const stepX = Math.max(1, Math.floor((rect2.x1 - rect2.x0) / maxCols));
  const stepY = Math.max(1, Math.floor((rect2.y1 - rect2.y0) / maxRows));
  const points = [];
  for (let y = rect2.y0; y <= rect2.y1; y += stepY) {
    for (let x = rect2.x0; x <= rect2.x1; x += stepX) {
      points.push([x, y]);
    }
  }
  return points;
}
function parseContrastCandidate(value) {
  if (typeof value !== "object" || value === null) return null;
  const { selector, text, fg, fgStops, stroke, ownBg, solidBg, large, bbox } = value;
  const fills = (Array.isArray(fgStops) ? fgStops : [fg]).map(rgba);
  const box = rect(bbox);
  if (typeof selector !== "string" || !selector || typeof text !== "string") return null;
  if (typeof large !== "boolean" || !box || !fills.every((fill) => fill !== null)) return null;
  return {
    selector,
    text,
    fills,
    stroke: rgba(stroke),
    knownBackdrop: opaque(rgba(ownBg)) ?? rgb(solidBg),
    large,
    bbox: box
  };
}
function contrastFailureHeld(entries, elementKey) {
  const sampledTimes = new Set(entries.map((entry) => entry.time)).size;
  const failureSamples = new Map();
  for (const entry of entries) {
    if (entry.wcagAA) continue;
    const key = elementKey(entry);
    const times = failureSamples.get(key) ?? new Set();
    times.add(entry.time);
    failureSamples.set(key, times);
  }
  return (entry) => sampledTimes < 2 || (failureSamples.get(elementKey(entry))?.size ?? 0) >= 2;
}
function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}
function numbers(value, count) {
  if (!Array.isArray(value) || value.length < count) return null;
  const read = value.slice(0, count);
  return read.every((entry) => typeof entry === "number" && Number.isFinite(entry)) ? read : null;
}
var rgba = (value) => numbers(value, 4);
var rgb = (value) => numbers(value, 3);
var opaque = (color) => color && color[3] >= 0.99 ? [color[0], color[1], color[2]] : null;
function rect(value) {
  if (typeof value !== "object" || value === null) return null;
  const { x, y, w, h } = value;
  const read = numbers([x, y, w, h], 4);
  return read ? { x: read[0], y: read[1], w: read[2], h: read[3] } : null;
}
function measuredInMotion(sample3) {
  if (Math.round(sample3.opacity * 1e3) < 1e3) return true;
  return sample3.tweens.some((tween) => !isAmbientTween(tween) && tween.active);
}
function isAmbientTween(tween) {
  return tween.infiniteAncestor || tween.repeat !== 0 || tween.duration >= AMBIENT_TWEEN_SECONDS;
}
function readContrastMotion() {
  const restores = Reflect.get(window, "__contrastAuditRestores");
  const registry = Reflect.get(window, "__timelines");
  const timelines = Object.values(typeof registry === "object" && registry ? registry : {}).filter(
    (timeline) => typeof timeline?.getChildren === "function" && typeof timeline.time === "function"
  );
  const registered = new Set(timelines);
  const byTarget = new Map();
  function nestedInAnother(timeline) {
    for (let parent = timeline.parent; parent; parent = parent.parent) {
      if (registered.has(parent)) return true;
    }
    return false;
  }
  function activeInRoot(animation, root) {
    if (animation === root) return true;
    const parent = animation.parent;
    if (!parent || animation.timeScale() === 0) return false;
    const time = parent.time();
    const seekedWithParent = registered.has(animation) && Math.abs(animation.time() - (time - animation.startTime())) <= 1e-3;
    if (animation.paused() && !seekedWithParent) return false;
    return animation.startTime() <= time + 1e-6 && time < animation.endTime() - 1e-6 && activeInRoot(parent, root);
  }
  function hasInfiniteAncestor(animation, root) {
    for (let parent = animation.parent; parent; parent = parent.parent) {
      if (parent.repeat() === -1) return true;
      if (parent === root) break;
    }
    return false;
  }
  function addTweens(timeline) {
    for (const tween of timeline.getChildren(true, true, false)) {
      const total = tween.totalDuration();
      if (!(total > 0)) continue;
      const state = {
        active: activeInRoot(tween, timeline),
        infiniteAncestor: hasInfiniteAncestor(tween, timeline),
        duration: tween.duration(),
        repeat: tween.repeat()
      };
      for (const target of tween.targets()) {
        if (target instanceof Element)
          byTarget.set(target, [...byTarget.get(target) ?? [], state]);
      }
    }
  }
  function tweensUnder(text) {
    const box = text.getBoundingClientRect();
    return [...byTarget].flatMap(([node, states]) => {
      if (node.contains(text) || text.contains(node)) return [];
      const other = node.getBoundingClientRect();
      const across = Math.min(box.right, other.right) - Math.max(box.left, other.left);
      const down = Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top);
      return across > 0 && down > 0 ? states : [];
    });
  }
  function sampleOf(element) {
    if (!(element instanceof Element)) return null;
    const tweens = [];
    let opacity = 1;
    for (let node = element; node; node = node.parentElement) {
      tweens.push(...byTarget.get(node) ?? []);
      const own = Number.parseFloat(getComputedStyle(node).opacity);
      if (Number.isFinite(own)) opacity *= own;
    }
    tweens.push(...tweensUnder(element));
    return tweens.length > 0 ? { opacity, tweens } : null;
  }
  for (const timeline of timelines) {
    try {
      if (!nestedInAnother(timeline)) addTweens(timeline);
    } catch {
      continue;
    }
  }
  return (Array.isArray(restores) ? restores : []).map(
    (restore) => typeof restore === "object" && restore ? sampleOf(Reflect.get(restore, "el")) : null
  );
}
var SOCIAL_SAFE_AREAS = {
  tiktok: {
    label: "TikTok",
    width: 720,
    height: 1280,
    clearBandsTopToBottom: [
      [160, 560, 80, 640],
      [560, 840, 80, 520]
    ]
  },
  reels: {
    label: "Instagram Reels",
    width: 100,
    height: 100,
    clearBandsTopToBottom: [[14, 65, 6, 94]]
  },
  shorts: {
    label: "YouTube Shorts",
    width: 1080,
    height: 1920,
    clearBandsTopToBottom: [[288, 1248, 48, 888]]
  }
};
function safeZoneEdgesCrossed(box, canvas, zone) {
  const area = SAFE_AREAS[zone];
  const x = (value) => value / area.width * canvas.width;
  const y = (value) => value / area.height * canvas.height;
  const edges = new Set();
  const first = area.clearBandsTopToBottom[0];
  const last = area.clearBandsTopToBottom.at(-1);
  if (first && box.top < y(first[0])) edges.add("top");
  if (last && box.bottom > y(last[1])) edges.add("bottom");
  for (const [top, bottom, left, right] of area.clearBandsTopToBottom) {
    if (box.bottom <= y(top) || box.top >= y(bottom)) continue;
    if (box.left < x(left)) edges.add("left");
    if (box.right > x(right)) edges.add("right");
  }
  return ["left", "top", "right", "bottom"].filter((edge) => edges.has(edge));
}
function safeZoneFinding(candidate, zones, canvas, time) {
  if (candidate.kind !== "block" || candidate.rect.width < 4 || candidate.rect.height < 4) {
    return null;
  }
  if ("data-layout-allow-safe-zone" in candidate.dataAttributes) return null;
  const crossed = zones.flatMap((zone) => {
    const edges = safeZoneEdgesCrossed(candidate.rect, canvas, zone);
    if (edges.length === 0) return [];
    return [`${safeZoneLabel(zone)} (${edges.join(" and ")} edge${edges.length > 1 ? "s" : ""})`];
  });
  if (crossed.length === 0) return null;
  const text = candidate.text.slice(0, 48);
  return {
    ...geometryIssueAnchor(candidate, time),
    code: "outside_safe_zone",
    severity: "warning",
    text,
    message: `<${candidate.tag}> "${text}" is outside the safe area: ${crossed.join(", ")}.`,
    fixHint: "Move the text inside the safe area, or mark text meant to sit there with data-layout-allow-safe-zone."
  };
}
function geometryIssueAnchor(candidate, time) {
  return {
    selector: candidate.selector,
    dataAttributes: candidate.dataAttributes,
    sourceFile: candidate.sourceFile,
    bbox: candidate.bbox,
    time,
    rect: candidate.rect
  };
}
function suggestedColor(fg, bg, requiredRatio) {
  const foreground = parseColorRGBA(fg);
  const background = parseColorRGBA(bg);
  if (!foreground || !background) return fg;
  const fgRgb = [foreground[0], foreground[1], foreground[2]];
  const bgRgb = [background[0], background[1], background[2]];
  const suggested = suggestCompliantForegroundColor(fgRgb, bgRgb, requiredRatio);
  return `rgb(${suggested[0]},${suggested[1]},${suggested[2]})`;
}
function selectContrastTimes(grid) {
  if (grid.length <= MAX_CONTRAST_TIMES) return [...grid];
  return Array.from({ length: MAX_CONTRAST_TIMES }, (_, index) => {
    const selected = Math.floor(index * (grid.length - 1) / (MAX_CONTRAST_TIMES - 1));
    return grid[selected] ?? grid[0] ?? 0;
  });
}
var MAX_CONTRAST_TIMES = 5;
function anAnimationIsStuck(samples) {
  const seenById = new Map();
  for (const sample of samples) {
    for (const clock of new Map(sample.clock.map((clock2) => [clock2.id, clock2])).values()) {
      seenById.set(clock.id, [...seenById.get(clock.id) ?? [], clock]);
    }
  }
  return [...seenById.values()].some(
    (seen) => seen.length > 1 && allSame(seen.map((clock) => clock.time)) && seen.every((clock) => !clock.done)
  );
}
function allSame(values) {
  return values.every((value) => value === values[0]);
}
function uniformTimes(duration, fill) {
  const step = duration / Math.max(1, fill - 1);
  return Array.from({ length: fill }, (_, i) => i * step);
}
function evenlyPicked(times, count) {
  if (times.length <= count) return times;
  const last = Math.max(1, count - 1);
  return Array.from(
    { length: count },
    (_, i) => times[Math.floor(i * (times.length - 1) / last)] ?? 0
  );
}
function buildOverlapSampleTimes(duration, clipEdges) {
  if (!Number.isFinite(duration) || duration <= 0) return [];
  const count = Math.min(
    OVERLAP_MAX_SAMPLES - OVERLAP_HOLD_PROBES,
    Math.max(2, Math.ceil(duration * OVERLAP_SAMPLE_FPS) + 1)
  );
  const cuts = [];
  for (const time of mergeSampleTimes(
    [0, duration],
    clipEdges.filter((t) => t > 0 && t < duration)
  ))
    if (time - (cuts.at(-1) ?? -Infinity) >= CONTENT_OVERLAP_HELD_ERROR_MS / 1e3) cuts.push(time);
  const uncovered = (fill2) => {
    const step = duration / Math.max(1, fill2 - 1);
    return cuts.slice(1).flatMap((end, i) => {
      const start = cuts[i] ?? 0;
      return Math.floor(start / step) === Math.floor(end / step) ? [(start + end) / 2] : [];
    });
  };
  let fill = count - Math.floor(count / 2);
  let windows = uncovered(fill);
  if (windows.length < count - fill) {
    fill = count - windows.length;
    windows = uncovered(fill);
  }
  const picked = evenlyPicked(windows, count - fill);
  return mergeSampleTimes(
    [...picked, ...uniformTimes(duration, fill)].map((t) => Math.round(t * 1e3) / 1e3)
  );
}
var OVERLAP_SAMPLE_FPS = 8;
var OVERLAP_MAX_SAMPLES = 240;
var OVERLAP_HOLD_PROBES = 60;
var SEVERITY = { info: 0, warning: 1, error: 2 };
function findingElementKey(finding) {
  return JSON.stringify([finding.sourceFile, finding.selector]);
}
function groupSampledFindings(findings, compareEvidence = () => 0) {
  const groups = new Map();
  for (const finding of findings) {
    const key = JSON.stringify([findingElementKey(finding), finding.code]);
    const times = finding.times ?? [finding.time];
    const group = groups.get(key);
    if (!group) {
      groups.set(key, { finding, times: new Set(times) });
      continue;
    }
    for (const time of times) group.times.add(time);
    const severity = SEVERITY[finding.severity] - SEVERITY[group.finding.severity];
    if (severity > 0 || severity === 0 && compareEvidence(finding, group.finding) > 0) {
      group.finding = finding;
    }
  }
  return [...groups.values()].map(({ finding, times }) => ({
    ...finding,
    times: [...times].sort((a, b) => a - b)
  }));
}
var AMBIENT_TWEEN_SECONDS = 4;
var SAFE_AREAS = SOCIAL_SAFE_AREAS;
function safeZoneLabel(zone) {
  return SAFE_AREAS[zone].label;
}

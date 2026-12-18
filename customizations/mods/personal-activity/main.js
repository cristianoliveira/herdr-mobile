import { View, div, h_flex, v_flex } from "herdr-ui";
import { run, terminals, theme } from "herdr";

const PINS = "activity.pins";

function coreId(address) {
  const separator = address.indexOf(":");
  return separator < 0 ? address : address.slice(0, separator);
}

function projectKey(terminal) {
  return terminal.space ? JSON.stringify([coreId(terminal.address), terminal.space]) : null;
}

function updatedAt(terminal) {
  return terminal.statusAt ?? terminal.createdAt ?? 0;
}

function compareAddress(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function ago(timestamp, now) {
  const minutes = Math.floor(Math.max(0, now - timestamp) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const STATUS = {
  blocked: "Needs attention",
  done: "Done",
  working: "Working",
  idle: "Idle",
};

export default class Activity extends View {
  init(_props, cx) {
    try {
      const saved = JSON.parse(localStorage.getItem(PINS) ?? "[]");
      this.pins = new Set(Array.isArray(saved) ? saved.filter((key) => typeof key === "string") : []);
    } catch {
      this.pins = new Set();
    }
    cx.timer.every(60_000, (cx) => cx.notify());
  }

  togglePin(key, cx) {
    if (this.pins.has(key)) this.pins.delete(key);
    else this.pins.add(key);
    localStorage.setItem(PINS, JSON.stringify([...this.pins].sort()));
    cx.notify();
  }

  row(terminal, now, t) {
    const key = projectKey(terminal);
    const pinned = key !== null && this.pins.has(key);
    const title = terminal.title || terminal.name || terminal.program.name;
    const project = terminal.space ? terminal.space_name || "Project" : "No project";
    const timeLabel = terminal.statusAt == null ? "Started" : "Updated";
    const status = STATUS[terminal.status] ?? "Active";
    const pin = key === null ? null : h_flex().id(`activity-pin-${terminal.address}`).h(44).px(10)
      .rounded(8).bg(pinned ? t.accent : t.raised).items_center().justify_center()
      .on_click((_event, cx) => {
        cx.stop_propagation();
        this.togglePin(key, cx);
      })
      .child(div().text_size(13).font_semibold().text_color(pinned ? t.accent_foreground : t.foreground)
        .child(pinned ? "Unpin project" : "Pin project"));

    return h_flex().id(`activity-${terminal.address}`).min_h(72).px(16).py(10).gap(12).items_center()
      .border_b(1).border_color(t.border)
      .on_click(() => run("terminal.show", { terminal: terminal.address }))
      .child(v_flex().flex_1().min_w(0).gap(4)
        .child(h_flex().gap(8).items_center()
          .child(div().flex_1().truncate().text_size(16).font_semibold().text_color(t.foreground).child(title))
          .child(div().text_size(12).font_semibold().text_color(t[terminal.status] ?? t.muted).child(status)))
        .child(div().truncate().text_size(13).text_color(t.muted).child(`${project} · ${terminal.machine}`))
        .child(div().text_size(12).text_color(t.dim).child(`${timeLabel} ${ago(updatedAt(terminal), now)}`)))
      .child(pin);
  }

  render(cx) {
    const t = theme();
    const now = Date.now();
    const sessions = terminals().filter((terminal) => terminal.state === "live");
    const compare = (a, b) => {
      const aPinned = this.pins.has(projectKey(a));
      const bPinned = this.pins.has(projectKey(b));
      return Number(bPinned) - Number(aPinned)
        || updatedAt(b) - updatedAt(a)
        || compareAddress(a.address, b.address);
    };
    const sorted = [...sessions].sort(compare);
    const pinned = sorted.filter((terminal) => this.pins.has(projectKey(terminal)));
    const other = sorted.filter((terminal) => !this.pins.has(projectKey(terminal)));
    const rows = [];

    if (pinned.length) {
      rows.push(div().px(16).pt(12).text_size(13).font_semibold().text_color(t.muted).child("Pinned projects"));
      rows.push(...pinned.map((terminal) => this.row(terminal, now, t)));
    }
    if (other.length) {
      rows.push(div().px(16).pt(12).text_size(13).font_semibold().text_color(t.muted)
        .child(pinned.length ? "Other activity" : "Recent activity"));
      rows.push(...other.map((terminal) => this.row(terminal, now, t)));
    }
    if (!rows.length) rows.push(div().p(24).text_size(14).text_color(t.muted).child("No live sessions yet."));

    return v_flex().size_full().bg(t.background).overflow_y_scroll().pb(24).children(rows);
  }
}

// ==UserScript==
// @name         The Seed 4.0.0
// @namespace    seed-modern
// @version      4.0.0
// @description  The Seed: modern modular enhancement suite
// @match        https://s*.kingsage.*/game.php*
// @match        https://*.kingsage.gameforge.com/*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_xmlhttpRequest
// ==/UserScript==

(function () {
    "use strict";

    const __SEED_NS__ = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    // ── CSS bundle (auto-generated) ──
    window.__SEED_CSS_RAW__ = "/* ── tokens.css ──────────────────────────────────────── */\n/* ═══════════════════════════════════════════════════════════════\r\n   tokens.css — The Seed Modern design system\r\n   ═══════════════════════════════════════════════════════════════ */\r\n\r\n:root {\r\n  /* ═══ Surfaces ═══════════════════════════════════════════ */\r\n  --seed-bg: #0a0f1a;\r\n  --seed-bg-2: #0f1624;\r\n  --seed-bg-3: #131c2e;\r\n  --seed-bg-4: #182338;\r\n  --seed-bg-input: #0d1420;\r\n  --seed-bg-hover: #1a2740;\r\n  --seed-bg-button: #162032;\r\n  --seed-bg-button-h: #1e2d45;\r\n\r\n  --seed-surface: linear-gradient(180deg, var(--seed-bg-2), var(--seed-bg));\r\n  --seed-surface-raised: linear-gradient(180deg, var(--seed-bg-3), var(--seed-bg-2));\r\n\r\n  --seed-bg-overlay: rgba(5, 10, 20, 0.8);\r\n  --seed-bg-overlay-2: rgba(0, 0, 0, 0.7);\r\n  --seed-bg-overlay-3: rgba(0, 0, 0, 0.5);\r\n\r\n  /* ═══ Borders ═══════════════════════════════════════════ */\r\n  --seed-border: #1a2332;\r\n  --seed-border-2: #253347;\r\n  --seed-border-3: #2f4055;\r\n  --seed-border-4: #3a4d66;\r\n  --seed-border-5: #455a75;\r\n  --seed-border-6: #4a5c78;\r\n\r\n  /* ═══ Text ══════════════════════════════════════════════ */\r\n  --seed-text: #f1f5f9;\r\n  --seed-text-2: #cbd5e1;\r\n  --seed-text-dim: #94a3b8;\r\n  --seed-text-mute: #64748b;\r\n  --seed-text-faint: #475569;\r\n\r\n  /* ═══ Accent (cyan) ═════════════════════════════════════ */\r\n  --seed-accent: #38bdf8;\r\n  --seed-accent-lo: #7dd3fc;\r\n  --seed-accent-hi: #0ea5e9;\r\n  --seed-accent-bg: rgba(56, 189, 248, 0.08);\r\n  --seed-accent-bg-2: rgba(56, 189, 248, 0.14);\r\n  --seed-accent-brd: rgba(56, 189, 248, 0.3);\r\n  --seed-accent-glow: rgba(56, 189, 248, 0.12);\r\n\r\n  /* ═══ Info (blue — Silent Spy, Auto-Rename) ═════════════ */\r\n  --seed-info: #3b82f6;\r\n  --seed-info-lo: #60a5fa;\r\n  --seed-info-hi: #2563eb;\r\n  --seed-info-deep: #1e3a8a;\r\n  --seed-info-bg: rgba(59, 130, 246, 0.10);\r\n  --seed-info-bg-2: rgba(30, 58, 138, 0.20);\r\n  --seed-info-bg-3: rgba(30, 58, 138, 0.30);\r\n  --seed-info-brd: rgba(59, 130, 246, 0.30);\r\n  --seed-info-glow: rgba(59, 130, 246, 0.20);\r\n  --seed-info-header: #1a4a6b;\r\n  --seed-info-header-brd: #2a7abf;\r\n\r\n  /* ═══ Success ═══════════════════════════════════════════ */\r\n  --seed-ok: #34d399;\r\n  --seed-ok-lo: #a7f3d0;\r\n  --seed-ok-hi: #22c55e;\r\n  --seed-ok-bg: rgba(52, 211, 153, 0.08);\r\n  --seed-ok-bg-2: rgba(52, 211, 153, 0.14);\r\n  --seed-ok-brd: rgba(52, 211, 153, 0.28);\r\n  --seed-ok-glow: rgba(52, 211, 153, 0.15);\r\n  --seed-ok-deep: #064e3b;\r\n\r\n  /* ═══ Error ═════════════════════════════════════════════ */\r\n  --seed-err: #f87171;\r\n  --seed-err-lo: #fca5a5;\r\n  --seed-err-bg: rgba(248, 113, 113, 0.08);\r\n  --seed-err-bg-2: rgba(248, 113, 113, 0.14);\r\n  --seed-err-brd: rgba(248, 113, 113, 0.28);\r\n  --seed-err-glow: rgba(248, 113, 113, 0.15);\r\n\r\n  /* ═══ Warning ═══════════════════════════════════════════ */\r\n  --seed-warn: #fbbf24;\r\n  --seed-warn-lo: #fde68a;\r\n  --seed-warn-2: #fb923c;\r\n  --seed-warn-3: #ff8c00;\r\n  --seed-warn-bg: rgba(251, 191, 36, 0.08);\r\n  --seed-warn-bg-2: rgba(251, 146, 60, 0.15);\r\n  --seed-warn-brd: rgba(251, 191, 36, 0.28);\r\n\r\n  /* ═══ Danger (deep red — Battle Mode) ═══════════════════ */\r\n  --seed-danger: #dc2626;\r\n  --seed-danger-lo: #ef4444;\r\n  --seed-danger-deep: #7f1d1d;\r\n  --seed-danger-bg: rgba(220, 38, 38, 0.10);\r\n  --seed-danger-bg-2: rgba(220, 38, 38, 0.18);\r\n  --seed-danger-brd: rgba(220, 38, 38, 0.35);\r\n\r\n  /* ═══ Brand — gold (Bob chapter) ════════════════════════ */\r\n  --seed-gold: #f9d423;\r\n  --seed-gold-2: #f4a460;\r\n  --seed-gold-deep: #4a2f0a;\r\n  --seed-gold-bg: rgba(249, 212, 35, 0.08);\r\n  --seed-gold-brd: rgba(249, 212, 35, 0.28);\r\n\r\n  /* ═══ Chapter signature gradients ═══════════════════════ */\r\n  --seed-ch1-grad: linear-gradient(135deg, #0ea5e9, #0369a1);\r\n  --seed-ch2-grad: linear-gradient(135deg, #6366f1, #4338ca);\r\n  --seed-ch3-grad: linear-gradient(135deg, #f9d423, #f4a460);\r\n  --seed-ch4-grad: linear-gradient(135deg, #8b5cf6, #6d28d9);\r\n\r\n  /* ═══ Intel System — chips & tag types ══════════════════ */\r\n  --seed-bg-chip: rgba(22, 28, 36, 0.82);\r\n  --seed-bg-chip-hover: rgba(32, 40, 50, 0.95);\r\n  --seed-bg-chip-empty: rgba(70, 70, 70, 0.45);\r\n  --seed-bg-panel-tinted: rgba(42, 48, 58, 0.96);\r\n  --seed-bg-tag-input: rgba(20, 24, 31, 0.97);\r\n\r\n  --seed-tag-intel: #22d3ee;\r\n  --seed-tag-intel-glow: rgba(34, 211, 238, 0.9);\r\n  --seed-tag-enemy: #ff4d4d;\r\n  --seed-tag-ally: #3ddc84;\r\n  --seed-tag-neutral: #9aa4b2;\r\n  --seed-tag-default: #6aa9ff;\r\n  --seed-tag-orange: #fb923c;\r\n  --seed-tag-purple: #a78bfa;\r\n\r\n  /* ═══ Log / dev panel accents ═══════════════════════════ */\r\n  --seed-log-bg: rgba(0, 0, 0, 0.2);\r\n  --seed-log-bg-2: rgba(255, 255, 255, 0.04);\r\n  --seed-log-text: #bbb;\r\n  --seed-log-text-2: #aaa;\r\n  --seed-log-text-3: #ccc;\r\n  --seed-log-ts: #667;\r\n  --seed-log-ts-2: #567;\r\n\r\n  /* ═══ Game resource highlight (overview-production) ═════ */\r\n  --seed-res-hl-1: rgba(226, 195, 90, 0.65);\r\n  --seed-res-hl-2: rgba(229, 139, 42, 0.65);\r\n  --seed-res-hl-3: rgba(217, 75, 61, 0.70);\r\n  --seed-res-hl-4: rgba(142, 42, 90, 0.80);\r\n  --seed-res-hl-4-dim: rgba(142, 42, 90, 0.35);\r\n\r\n  /* ═══ Tower (medieval in-game column) ═══════════════════ */\r\n  --seed-tower-gold: #d4a840;\r\n  --seed-tower-gold-2: #c8a040;\r\n  --seed-tower-gold-3: #ffe8b0;\r\n  --seed-tower-dark: rgba(18, 10, 4, 0.92);\r\n  --seed-tower-brd: #7a5a18;\r\n\r\n  /* ═══ Radius ════════════════════════════════════════════ */\r\n  --seed-r-xs: 4px;\r\n  --seed-r-sm: 6px;\r\n  --seed-r: 10px;\r\n  --seed-r-lg: 14px;\r\n  --seed-r-xl: 18px;\r\n  --seed-r-pill: 999px;\r\n\r\n  /* ═══ Spacing ═══════════════════════════════════════════ */\r\n  --seed-s-xs: 4px;\r\n  --seed-s-sm: 8px;\r\n  --seed-s: 12px;\r\n  --seed-s-md: 16px;\r\n  --seed-s-lg: 20px;\r\n  --seed-s-xl: 28px;\r\n  --seed-s-2xl: 40px;\r\n\r\n  /* ═══ Typography ════════════════════════════════════════ */\r\n  --seed-font: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;\r\n  --seed-font-mono: ui-monospace, 'SF Mono', 'Cascadia Code', 'Consolas', Menlo, Monaco, monospace;\r\n\r\n  --seed-fs-xs: 10px;\r\n  --seed-fs-sm: 11px;\r\n  --seed-fs-base: 12px;\r\n  --seed-fs-md: 13px;\r\n  --seed-fs-lg: 15px;\r\n  --seed-fs-xl: 18px;\r\n  --seed-fs-2xl: 22px;\r\n\r\n  --seed-fw-normal: 400;\r\n  --seed-fw-medium: 500;\r\n  --seed-fw-semibold: 600;\r\n  --seed-fw-bold: 700;\r\n\r\n  /* ═══ Shadows ═══════════════════════════════════════════ */\r\n  --seed-shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.2);\r\n  --seed-shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.25);\r\n  --seed-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);\r\n  --seed-shadow-lg: 0 16px 48px rgba(0, 0, 0, 0.45);\r\n  --seed-shadow-xl: 0 24px 64px rgba(0, 0, 0, 0.55);\r\n  --seed-glow: 0 0 24px var(--seed-accent-glow);\r\n\r\n  /* ═══ Transitions ═══════════════════════════════════════ */\r\n  --seed-t-fast: 120ms ease;\r\n  --seed-t: 200ms ease;\r\n  --seed-t-slow: 320ms ease;\r\n  --seed-t-bounce: 200ms cubic-bezier(0.34, 1.56, 0.64, 1);\r\n\r\n  /* ═══ Z-index ═══════════════════════════════════════════ */\r\n  --seed-z-fab: 999999;\r\n  --seed-z-panel: 999999;\r\n  --seed-z-overlay: 999998;\r\n  --seed-z-tower: 50;\r\n}\n\n/* ── base.css ────────────────────────────────────────── */\n\r\n#kes-fab,\r\n#kes-overlay,\r\n#kes-panel {\r\n    position: fixed !important;\r\n    isolation: isolate;\r\n}\r\n\r\n/* ─── Floating Action Button ────────────────────────────── */\r\n#kes-fab {\r\n    position: fixed;\r\n    bottom: 24px;\r\n    right: 24px;\r\n    width: 56px;\r\n    height: 56px;\r\n    border-radius: var(--seed-r-lg, 14px);\r\n    background: linear-gradient(145deg, #131c2e, #0a0f1a);\r\n    border: 1px solid rgba(56, 189, 248, 0.3);\r\n    box-shadow:\r\n        0 16px 48px rgba(0, 0, 0, 0.45),\r\n        0 0 0 4px rgba(56, 189, 248, 0.12),\r\n        inset 0 1px 0 rgba(255, 255, 255, 0.06);\r\n    z-index: 999999;\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    cursor: pointer;\r\n    user-select: none;\r\n    transition:\r\n        transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1),\r\n        box-shadow 200ms ease,\r\n        border-color 200ms ease;\r\n}\r\n\r\n#kes-fab:hover {\r\n    transform: translateY(-3px) scale(1.02);\r\n    border-color: #38bdf8;\r\n    box-shadow:\r\n        0 24px 64px rgba(0, 0, 0, 0.55),\r\n        0 0 0 6px rgba(56, 189, 248, 0.12),\r\n        inset 0 1px 0 rgba(255, 255, 255, 0.1);\r\n}\r\n\r\n#kes-fab:active {\r\n    transform: translateY(0) scale(0.96);\r\n}\r\n\r\n#kes-fab-icon {\r\n    font: 700 22px/1 'Inter', ui-sans-serif, system-ui, sans-serif;\r\n    color: #7dd3fc;\r\n    text-shadow: 0 0 20px rgba(56, 189, 248, 0.12);\r\n    pointer-events: none;\r\n}\r\n\r\n#kes-fab-pulse {\r\n    position: absolute;\r\n    inset: -6px;\r\n    border-radius: 18px;\r\n    border: 1px solid rgba(56, 189, 248, 0.3);\r\n    opacity: 0;\r\n    animation: seed-pulse 3.5s ease-in-out infinite;\r\n    pointer-events: none;\r\n}\r\n\r\n#kes-fab-warn {\r\n    position: absolute;\r\n    top: -3px;\r\n    right: -3px;\r\n    width: 16px;\r\n    height: 16px;\r\n    border-radius: 50%;\r\n    background: #f87171;\r\n    border: 2px solid #0a0f1a;\r\n    display: none;\r\n    pointer-events: none;\r\n    box-shadow: 0 0 12px rgba(248, 113, 113, 0.15);\r\n}\r\n\r\n#kes-fab.warn #kes-fab-warn {\r\n    display: block;\r\n    animation: warn-pulse 1.5s ease-in-out infinite;\r\n}\r\n\r\n@keyframes seed-pulse {\r\n\r\n    0%,\r\n    100% {\r\n        opacity: 0;\r\n        transform: scale(0.95);\r\n    }\r\n\r\n    50% {\r\n        opacity: 0.6;\r\n        transform: scale(1.05);\r\n    }\r\n}\r\n\r\n@keyframes warn-pulse {\r\n\r\n    0%,\r\n    100% {\r\n        opacity: 1;\r\n        transform: scale(1);\r\n    }\r\n\r\n    50% {\r\n        opacity: 0.7;\r\n        transform: scale(1.1);\r\n    }\r\n}\r\n\r\n/* ─── Overlay ───────────────────────────────────────────── */\r\n#kes-overlay {\r\n    position: fixed;\r\n    inset: 0;\r\n    z-index: 999998;\r\n    display: none;\r\n    background: rgba(5, 10, 20, 0.8);\r\n    backdrop-filter: blur(8px) saturate(1.2);\r\n    -webkit-backdrop-filter: blur(8px) saturate(1.2);\r\n}\r\n\r\n/* ─── Main Panel — CENTERED MODAL ───────────────────────── */\r\n#kes-panel {\r\n    font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;\r\n    position: fixed !important;\r\n    top: 50% !important;\r\n    left: 50% !important;\r\n    transform: translate(-50%, -50%) scale(0.94) translateY(10px);\r\n    z-index: 999999;\r\n    display: none;\r\n    width: 1125px;\r\n    max-width: 96vw;\r\n    max-height: 94vh;\r\n    opacity: 0;\r\n    transition:\r\n        opacity 320ms ease,\r\n        transform 320ms ease,\r\n        width 200ms ease;\r\n    filter: drop-shadow(0 24px 64px rgba(0, 0, 0, 0.55));\r\n}\r\n\r\n#kes-panel.seed-open {\r\n    opacity: 1;\r\n    transform: translate(-50%, -50%) scale(1) translateY(0);\r\n}\r\n\r\n#kes-panel.size-1080 {\r\n    width: 1125px;\r\n}\r\n\r\n#kes-panel.size-2k {\r\n    width: 1520px;\r\n}\r\n\r\n/* ─── ID Warning Banner ─────────────────────────────────── */\r\n#kes-id-warning {\r\n    display: none;\r\n    align-items: center;\r\n    gap: 12px;\r\n    padding: 12px 20px;\r\n    margin-bottom: 12px;\r\n    border-radius: 10px;\r\n    background: linear-gradient(135deg, rgba(251, 191, 36, 0.08), #0f1624);\r\n    border: 1px solid rgba(251, 191, 36, 0.28);\r\n    font: 500 12px/1.5 'Inter', ui-sans-serif, system-ui, sans-serif;\r\n}\r\n\r\n#kes-id-warning.visible {\r\n    display: flex;\r\n}\r\n\r\n#kes-id-warning .seed-id-warn-icon {\r\n    font-size: 20px;\r\n    line-height: 1;\r\n    flex-shrink: 0;\r\n    color: #fbbf24;\r\n}\r\n\r\n#kes-id-warning .seed-id-warn-text {\r\n    flex: 1;\r\n}\r\n\r\n#kes-id-warning .seed-id-warn-text strong {\r\n    display: block;\r\n    font: 600 13px/1.3 'Inter', ui-sans-serif, system-ui, sans-serif;\r\n    color: #fde68a;\r\n    margin-bottom: 2px;\r\n}\r\n\r\n#kes-id-warning .seed-id-warn-text span {\r\n    color: #94a3b8;\r\n}\r\n\r\n#kes-id-warning .seed-id-warn-btn {\r\n    padding: 8px 16px;\r\n    border-radius: 6px;\r\n    background: rgba(251, 191, 36, 0.08);\r\n    border: 1px solid rgba(251, 191, 36, 0.28);\r\n    color: #fde68a;\r\n    font: 600 11px/1 'Inter', ui-sans-serif, system-ui, sans-serif;\r\n    cursor: pointer;\r\n    transition: all 120ms ease;\r\n    white-space: nowrap;\r\n}\r\n\r\n#kes-id-warning .seed-id-warn-btn:hover {\r\n    background: rgba(251, 191, 36, 0.18);\r\n    border-color: #fbbf24;\r\n    transform: translateY(-1px);\r\n}\r\n\r\n/* ─── Buttons ───────────────────────────────────────────── */\r\n.sb-btn {\r\n    display: inline-flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    gap: 8px;\r\n    padding: 10px 18px;\r\n    border-radius: 10px;\r\n    font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;\r\n    font-size: 12px;\r\n    font-weight: 600;\r\n    line-height: 1;\r\n    letter-spacing: 0.02em;\r\n    white-space: nowrap;\r\n    color: #cbd5e1;\r\n    background: #162032;\r\n    border: 1px solid #3a4d66;\r\n    cursor: pointer;\r\n    user-select: none;\r\n    outline: none;\r\n    transition:\r\n        background 120ms ease,\r\n        border-color 120ms ease,\r\n        color 120ms ease,\r\n        transform 120ms ease,\r\n        box-shadow 120ms ease;\r\n}\r\n\r\n.sb-btn:hover {\r\n    background: #1e2d45;\r\n    border-color: #38bdf8;\r\n    color: #f1f5f9;\r\n    box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.12);\r\n}\r\n\r\n.sb-btn:active {\r\n    transform: translateY(1px);\r\n}\r\n\r\n.sb-btn:focus-visible {\r\n    border-color: #38bdf8;\r\n    box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.12);\r\n}\r\n\r\n.sb-btn:disabled,\r\n.sb-btn[disabled] {\r\n    opacity: 0.45;\r\n    cursor: not-allowed;\r\n    transform: none;\r\n    box-shadow: none;\r\n}\r\n\r\n.sb-btn.is-primary {\r\n    background: linear-gradient(135deg, rgba(56, 189, 248, 0.14), rgba(56, 189, 248, 0.08));\r\n    border-color: rgba(56, 189, 248, 0.3);\r\n    color: #7dd3fc;\r\n}\r\n\r\n.sb-btn.is-primary:hover {\r\n    background: linear-gradient(135deg, rgba(56, 189, 248, 0.22), rgba(56, 189, 248, 0.12));\r\n    border-color: #38bdf8;\r\n    color: #ffffff;\r\n    box-shadow:\r\n        0 0 0 3px rgba(56, 189, 248, 0.12),\r\n        0 4px 16px rgba(56, 189, 248, 0.12);\r\n}\r\n\r\n.sb-btn.is-danger {\r\n    background: rgba(248, 113, 113, 0.08);\r\n    border-color: rgba(248, 113, 113, 0.28);\r\n    color: #fca5a5;\r\n}\r\n\r\n.sb-btn.is-danger:hover {\r\n    background: rgba(248, 113, 113, 0.14);\r\n    border-color: #f87171;\r\n    color: #fef2f2;\r\n    box-shadow: 0 0 0 3px rgba(248, 113, 113, 0.15);\r\n}\r\n\r\n.sb-btn.is-sm {\r\n    padding: 8px 14px;\r\n    font-size: 11px;\r\n    border-radius: 6px;\r\n}\r\n\r\n/* ═══════════════════════════════════════════════════════════════\r\n   Shared module panel chrome\r\n   Every draggable adapter panel uses these base classes.\r\n   ═══════════════════════════════════════════════════════════════ */\r\n\r\n.seed-panel {\r\n    position: fixed;\r\n    z-index: var(--seed-z-panel);\r\n    display: none;\r\n    flex-direction: column;\r\n    background: var(--seed-surface);\r\n    border: 1px solid var(--seed-border-4);\r\n    border-radius: var(--seed-r-lg);\r\n    box-shadow: var(--seed-shadow-xl);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-base);\r\n    color: var(--seed-text-2);\r\n    overflow: hidden;\r\n}\r\n\r\n.seed-panel.is-open { display: flex; }\r\n\r\n.seed-panel__header {\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: space-between;\r\n    gap: var(--seed-s);\r\n    padding: var(--seed-s) var(--seed-s-md);\r\n    background: linear-gradient(180deg, var(--seed-bg-3), var(--seed-bg-2));\r\n    border-bottom: 1px solid var(--seed-border-2);\r\n    cursor: move;\r\n    user-select: none;\r\n    flex-shrink: 0;\r\n}\r\n\r\n.seed-panel__title {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-md);\r\n    font-weight: var(--seed-fw-semibold);\r\n    letter-spacing: 0.02em;\r\n    color: var(--seed-text);\r\n    flex: 1;\r\n}\r\n\r\n.seed-panel__close {\r\n    width: 24px;\r\n    height: 24px;\r\n    display: grid;\r\n    place-items: center;\r\n    border-radius: var(--seed-r-sm);\r\n    color: var(--seed-text-mute);\r\n    font-size: 16px;\r\n    line-height: 1;\r\n    cursor: pointer;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n.seed-panel__close:hover {\r\n    background: var(--seed-err-bg);\r\n    color: var(--seed-err-lo);\r\n}\r\n\r\n.seed-panel__body {\r\n    padding: var(--seed-s-md);\r\n    overflow-y: auto;\r\n    flex: 1;\r\n    min-height: 0;\r\n}\r\n\r\n.seed-panel__footer {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s-sm);\r\n    padding: var(--seed-s) var(--seed-s-md);\r\n    background: var(--seed-bg);\r\n    border-top: 1px solid var(--seed-border-2);\r\n    flex-shrink: 0;\r\n}\r\n\r\n/* ─── Progress bar (shared) ────────────────────────────────── */\r\n.seed-progress {\r\n    height: 6px;\r\n    background: var(--seed-bg-input);\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: var(--seed-r-sm);\r\n    margin: var(--seed-s-sm) 0;\r\n    overflow: hidden;\r\n}\r\n.seed-progress__bar {\r\n    height: 100%;\r\n    width: 0%;\r\n    background: linear-gradient(90deg, var(--seed-accent), var(--seed-accent-lo));\r\n    transition: width 0.3s ease;\r\n}\r\n\r\n/* ─── Status line ──────────────────────────────────────────── */\r\n.seed-status {\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-medium);\r\n    color: var(--seed-text-dim);\r\n    min-height: 16px;\r\n    margin-top: var(--seed-s-sm);\r\n}\r\n.seed-status.is-ok { color: var(--seed-ok); }\r\n.seed-status.is-err { color: var(--seed-err); }\r\n\r\n/* ─── Log list ─────────────────────────────────────────────── */\r\n.seed-log {\r\n    max-height: 160px;\r\n    overflow-y: auto;\r\n    background: var(--seed-log-bg);\r\n    border-radius: var(--seed-r-sm);\r\n    padding: var(--seed-s-sm);\r\n    font-family: var(--seed-font-mono);\r\n    font-size: var(--seed-fs-xs);\r\n}\r\n.seed-log__row {\r\n    padding: 2px 0;\r\n    border-bottom: 1px solid var(--seed-log-bg-2);\r\n    line-height: 1.4;\r\n    color: var(--seed-log-text);\r\n}\r\n.seed-log__row:last-child { border-bottom: none; }\r\n.seed-log__ts {\r\n    color: var(--seed-log-ts-2);\r\n    margin-right: var(--seed-s-xs);\r\n}\n\n/* ── book-shell.css ──────────────────────────────────── */\n\r\n.sb-book {\r\n    border-radius: var(--seed-r-xl);\r\n    overflow: hidden;\r\n    box-shadow:\r\n        0 0 0 1px rgba(148, 163, 184, 0.24),\r\n        0 18px 60px rgba(0, 0, 0, 0.28);\r\n}\r\n\r\n.sb-cover {\r\n    width: 18px !important;\r\n    border: 0 !important;\r\n    background: linear-gradient(180deg, var(--seed-bg-2), var(--seed-bg)) !important;\r\n}\r\n\r\n.sb-cover::before,\r\n.sb-cover::after {\r\n    display: none;\r\n}\r\n\r\n.sb-cover-l,\r\n.sb-cover-r {\r\n    border-radius: 0 !important;\r\n}\r\n\r\n.sb-spine {\r\n    width: 1px !important;\r\n    padding: 0 !important;\r\n    border: 0 !important;\r\n    background: var(--seed-border-3) !important;\r\n}\r\n\r\n.sb-gem {\r\n    display: none;\r\n}\r\n\r\n.sb-pages {\r\n    height: min(74vh, 760px) !important;\r\n    min-height: 440px;\r\n    border: 0 !important;\r\n    background: var(--seed-bg);\r\n    display: flex;\r\n    flex-direction: column;\r\n    overflow: hidden;\r\n}\r\n\r\n.sb-page,\r\n.sb-page-l,\r\n.sb-page-r {\r\n    padding: var(--seed-s-xl) var(--seed-s-xl) var(--seed-s-2xl) !important;\r\n    background: linear-gradient(145deg, var(--seed-bg-2), var(--seed-bg) 72%) !important;\r\n    border: 0 !important;\r\n    color: var(--seed-text);\r\n    flex: 1 1 auto;\r\n    min-height: 0;\r\n    display: flex;\r\n    flex-direction: column;\r\n    overflow: hidden;\r\n}\r\n\r\n.sb-page::before,\r\n.sb-page::after {\r\n    display: none !important;\r\n}\r\n\r\n.sb-page-title {\r\n    font-family: var(--seed-font) !important;\r\n    font-size: 16px !important;\r\n    font-weight: 700 !important;\r\n    line-height: 1.3 !important;\r\n    letter-spacing: 0.01em !important;\r\n    color: var(--seed-text) !important;\r\n    text-shadow: none !important;\r\n}\r\n\r\n.sb-page-sub {\r\n    font-family: var(--seed-font) !important;\r\n    font-size: 11px !important;\r\n    font-weight: 400 !important;\r\n    line-height: 1.5 !important;\r\n    font-style: normal !important;\r\n    color: var(--seed-text-dim) !important;\r\n}\r\n\r\n.sb-page-hdr {\r\n    text-align: left !important;\r\n    padding: 0 0 var(--seed-s-lg) !important;\r\n    margin-bottom: var(--seed-s-lg) !important;\r\n}\r\n\r\n.sb-page-hdr::after {\r\n    left: 0 !important;\r\n    right: 0 !important;\r\n    background: linear-gradient(90deg, var(--seed-accent), transparent) !important;\r\n}\r\n\r\n.sb-group-hdr {\r\n    border-color: var(--seed-border-2) !important;\r\n    margin-bottom: var(--seed-s-sm) !important;\r\n}\r\n\r\n.sb-group-name {\r\n    font-family: var(--seed-font) !important;\r\n    font-size: 10px !important;\r\n    font-weight: 700 !important;\r\n    line-height: 1.4 !important;\r\n    letter-spacing: 0.13em !important;\r\n    color: var(--seed-text-dim) !important;\r\n}\r\n\r\n.sb-group-rune {\r\n    color: var(--seed-accent) !important;\r\n    opacity: 1 !important;\r\n}\r\n\r\n.sb-group-ct {\r\n    font-family: var(--seed-font) !important;\r\n    font-size: 10px !important;\r\n    font-weight: 500 !important;\r\n    line-height: 1.4 !important;\r\n    font-style: normal !important;\r\n    color: var(--seed-ok) !important;\r\n}\r\n\r\n.sb-grid {\r\n    gap: var(--seed-s-sm) !important;\r\n}\r\n\r\n.sb-mod {\r\n    padding: var(--seed-s) !important;\r\n    gap: var(--seed-s-sm) !important;\r\n    border: 1px solid var(--seed-border-2) !important;\r\n    border-radius: var(--seed-r) !important;\r\n    background: var(--seed-bg-2) !important;\r\n    min-height: 40px;\r\n    transition:\r\n        transform var(--seed-t-fast),\r\n        border-color var(--seed-t-fast),\r\n        background var(--seed-t-fast),\r\n        box-shadow var(--seed-t-fast) !important;\r\n}\r\n\r\n.sb-mod:hover {\r\n    transform: translateY(-1px);\r\n    border-color: var(--seed-accent) !important;\r\n    background: var(--seed-bg-hover) !important;\r\n    box-shadow: var(--seed-shadow-sm);\r\n}\r\n\r\n.sb-mod-name,\r\n.sb-mod.is-on .sb-mod-name {\r\n    font-family: var(--seed-font) !important;\r\n    font-size: 12px !important;\r\n    font-weight: 500 !important;\r\n    line-height: 1.35 !important;\r\n    color: var(--seed-text-2) !important;\r\n}\r\n\r\n.sb-mod.is-on {\r\n    border-color: var(--seed-ok-brd) !important;\r\n    background: linear-gradient(110deg, var(--seed-ok-bg), var(--seed-bg-2)) !important;\r\n}\r\n\r\n.sb-mod.is-on .sb-mod-name {\r\n    color: var(--seed-text) !important;\r\n}\r\n\r\n.sb-seal {\r\n    width: 18px !important;\r\n    height: 18px !important;\r\n    border-radius: var(--seed-r-sm) !important;\r\n    border: 1px solid var(--seed-border-5) !important;\r\n    background: var(--seed-bg-2) !important;\r\n    color: var(--seed-text-mute) !important;\r\n    font-family: var(--seed-font) !important;\r\n    font-size: 10px !important;\r\n    font-weight: 700 !important;\r\n}\r\n\r\n.sb-mod.is-on .sb-seal {\r\n    border-color: var(--seed-ok) !important;\r\n    background: var(--seed-ok-deep) !important;\r\n    color: var(--seed-ok-lo) !important;\r\n    box-shadow: none !important;\r\n}\r\n\r\n.sb-note {\r\n    font-family: var(--seed-font) !important;\r\n    font-size: 10px !important;\r\n    font-weight: 400 !important;\r\n    line-height: 1.5 !important;\r\n    font-style: normal !important;\r\n    color: var(--seed-text-mute) !important;\r\n}\r\n\r\n.sb-nav {\r\n    padding: var(--seed-s) var(--seed-s-lg) !important;\r\n    background: var(--seed-bg) !important;\r\n    border: 1px solid var(--seed-border-2) !important;\r\n    border-top: 1px solid var(--seed-border-2) !important;\r\n    border-radius: 0 0 var(--seed-r-lg) var(--seed-r-lg) !important;\r\n    box-shadow: none !important;\r\n}\r\n\r\n.sb-nav-title {\r\n    font-family: var(--seed-font) !important;\r\n    font-size: 11px !important;\r\n    font-weight: 700 !important;\r\n    letter-spacing: 0.05em !important;\r\n    color: var(--seed-text) !important;\r\n    text-shadow: none !important;\r\n}\r\n\r\n.sb-nav-page {\r\n    font-family: var(--seed-font) !important;\r\n    font-size: 10px !important;\r\n    font-weight: 400 !important;\r\n    font-style: normal !important;\r\n    color: var(--seed-text-mute) !important;\r\n}\r\n\r\n/* ─── Nav buttons — smaller siblings of .sb-btn ───────── */\r\n.sb-nav-btn,\r\n.sb-size-btn {\r\n    display: inline-flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    gap: 6px;\r\n    padding: 8px 14px;\r\n    border-radius: var(--seed-r);\r\n    font-family: var(--seed-font);\r\n    font-size: 11px;\r\n    font-weight: 600;\r\n    line-height: 1;\r\n    letter-spacing: 0.02em;\r\n    white-space: nowrap;\r\n    color: var(--seed-text-2);\r\n    background: var(--seed-bg-button);\r\n    border: 1px solid var(--seed-border-4);\r\n    cursor: pointer;\r\n    user-select: none;\r\n    text-shadow: none;\r\n    outline: none;\r\n    transition:\r\n        background var(--seed-t-fast),\r\n        border-color var(--seed-t-fast),\r\n        color var(--seed-t-fast);\r\n}\r\n\r\n.sb-nav-btn:hover,\r\n.sb-size-btn:hover {\r\n    background: var(--seed-bg-button-h);\r\n    border-color: var(--seed-accent);\r\n    color: var(--seed-text);\r\n}\r\n\r\n.sb-nav-btn:disabled,\r\n.sb-nav-btn[disabled] {\r\n    opacity: 0.45;\r\n    cursor: not-allowed;\r\n}\r\n\r\n.sb-nav-btn:disabled:hover,\r\n.sb-nav-btn[disabled]:hover {\r\n    background: var(--seed-bg-button);\r\n    border-color: var(--seed-border-4);\r\n    color: var(--seed-text-2);\r\n}\r\n\r\n.sb-nav-btn.home,\r\n.sb-size-btn.active-2k {\r\n    background: var(--seed-accent-bg);\r\n    border-color: var(--seed-accent-brd);\r\n    color: var(--seed-accent-lo);\r\n}\r\n\r\n.sb-nav-btn.home:hover,\r\n.sb-size-btn.active-2k:hover {\r\n    background: var(--seed-accent-bg-2);\r\n    border-color: var(--seed-accent);\r\n    color: var(--seed-text);\r\n}\r\n\r\n/* ─── Responsive ──────────────────────────────────────── */\r\n@media (max-width: 760px) {\r\n    #kes-panel {\r\n        width: 98vw !important;\r\n        max-width: 98vw !important;\r\n    }\r\n\r\n    .sb-cover {\r\n        display: none !important;\r\n    }\r\n\r\n    .sb-pages {\r\n        height: 72vh !important;\r\n        min-height: 360px !important;\r\n    }\r\n\r\n    .sb-page,\r\n    .sb-page-l,\r\n    .sb-page-r {\r\n        padding: var(--seed-s-lg) var(--seed-s) var(--seed-s-2xl) !important;\r\n    }\r\n\r\n    .sb-grid {\r\n        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;\r\n    }\r\n\r\n    .sb-nav {\r\n        padding: var(--seed-s-sm) !important;\r\n        gap: var(--seed-s-sm) !important;\r\n    }\r\n\r\n    .sb-nav-btn {\r\n        padding: var(--seed-s-sm) var(--seed-s) !important;\r\n    }\r\n}\r\n\r\n@media (prefers-reduced-motion: reduce) {\r\n\r\n    #kes-panel,\r\n    .sb-mod,\r\n    .sb-page,\r\n    #kes-fab {\r\n        transition: none !important;\r\n        animation: none !important;\r\n    }\r\n}\n\n/* ── sc-dashboard.css ────────────────────────────────── */\n.sc-topbar {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s-md);\r\n    padding-bottom: var(--seed-s-lg);\r\n    margin-bottom: var(--seed-s-lg);\r\n    border-bottom: 1px solid var(--seed-border-2);\r\n}\r\n\r\n.sc-logo {\r\n    width: 48px;\r\n    height: 48px;\r\n    display: grid;\r\n    place-items: center;\r\n    font-size: 22px;\r\n    color: var(--seed-accent-lo);\r\n    background: var(--seed-ch1-grad);\r\n    border: 1px solid var(--seed-accent-brd);\r\n    border-radius: var(--seed-r-lg);\r\n    box-shadow:\r\n        0 0 24px var(--seed-accent-glow),\r\n        inset 0 1px 0 rgba(255, 255, 255, 0.08);\r\n}\r\n\r\n.sc-title-block {\r\n    flex: 1;\r\n}\r\n\r\n.sc-title {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-xl);\r\n    font-weight: var(--seed-fw-bold);\r\n    line-height: 1.2;\r\n    letter-spacing: 0.04em;\r\n    color: var(--seed-text);\r\n}\r\n\r\n.sc-subtitle {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-medium);\r\n    line-height: 1.4;\r\n    letter-spacing: 0.12em;\r\n    text-transform: uppercase;\r\n    color: var(--seed-text-mute);\r\n    margin-top: 2px;\r\n}\r\n\r\n.sc-online {\r\n    padding: 5px 12px;\r\n    border-radius: var(--seed-r-pill);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-xs);\r\n    font-weight: var(--seed-fw-bold);\r\n    letter-spacing: 0.08em;\r\n    text-transform: uppercase;\r\n    color: var(--seed-ok);\r\n    background: var(--seed-ok-bg);\r\n    border: 1px solid var(--seed-ok-brd);\r\n    box-shadow: 0 0 12px var(--seed-ok-glow);\r\n}\r\n\r\n/* ─── Stat cards ────────────────────────────────────────── */\r\n.sc-stats {\r\n    display: grid;\r\n    grid-template-columns: repeat(3, 1fr);\r\n    gap: var(--seed-s);\r\n    margin-bottom: var(--seed-s-lg);\r\n}\r\n\r\n.sc-stat {\r\n    display: flex;\r\n    flex-direction: column;\r\n    align-items: center;\r\n    gap: 4px;\r\n    padding: var(--seed-s-md);\r\n    border-radius: var(--seed-r-lg);\r\n    background: var(--seed-bg-2);\r\n    border: 1px solid var(--seed-border-2);\r\n    transition: all var(--seed-t);\r\n}\r\n\r\n.sc-stat:hover {\r\n    border-color: var(--seed-border-3);\r\n    transform: translateY(-2px);\r\n    box-shadow: var(--seed-shadow-sm);\r\n}\r\n\r\n.sc-stat.enabled {\r\n    background: linear-gradient(135deg, var(--seed-ok-bg), var(--seed-bg-2));\r\n    border-color: var(--seed-ok-brd);\r\n}\r\n\r\n.sc-stat.disabled {\r\n    background: linear-gradient(135deg, var(--seed-err-bg), var(--seed-bg-2));\r\n    border-color: var(--seed-err-brd);\r\n}\r\n\r\n.sc-stat-label {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-xs);\r\n    font-weight: var(--seed-fw-bold);\r\n    letter-spacing: 0.1em;\r\n    text-transform: uppercase;\r\n    color: var(--seed-text-mute);\r\n}\r\n\r\n.sc-stat-value {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-2xl);\r\n    font-weight: var(--seed-fw-bold);\r\n    line-height: 1;\r\n    color: var(--seed-text);\r\n}\r\n\r\n.sc-stat.enabled .sc-stat-value {\r\n    color: var(--seed-ok);\r\n}\r\n\r\n.sc-stat.disabled .sc-stat-value {\r\n    color: var(--seed-err);\r\n}\r\n\r\n.sc-stat-foot {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-xs);\r\n    font-weight: var(--seed-fw-medium);\r\n    color: var(--seed-text-mute);\r\n}\r\n\r\n/* ─── Search ────────────────────────────────────────────── */\r\n.sc-search-wrap {\r\n    position: relative;\r\n    display: flex;\r\n    align-items: center;\r\n    margin-bottom: var(--seed-s);\r\n}\r\n\r\n.sc-search-icon {\r\n    position: absolute;\r\n    left: 14px;\r\n    font-size: 14px;\r\n    opacity: 0.5;\r\n    pointer-events: none;\r\n}\r\n\r\n.sc-search {\r\n    width: 100%;\r\n    padding: 12px 16px 12px 42px;\r\n    background: var(--seed-bg-input);\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: var(--seed-r);\r\n    color: var(--seed-text);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-md);\r\n    font-weight: var(--seed-fw-medium);\r\n    outline: none;\r\n    transition:\r\n        border-color var(--seed-t-fast),\r\n        box-shadow var(--seed-t-fast);\r\n}\r\n\r\n.sc-search::placeholder {\r\n    color: var(--seed-text-faint);\r\n}\r\n\r\n.sc-search:focus {\r\n    border-color: var(--seed-accent);\r\n    box-shadow: 0 0 0 3px var(--seed-accent-glow);\r\n}\r\n\r\n.sc-search-hint {\r\n    position: absolute;\r\n    right: 14px;\r\n    padding: 4px 8px;\r\n    border-radius: var(--seed-r-xs);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-xs);\r\n    font-weight: var(--seed-fw-semibold);\r\n    color: var(--seed-text-faint);\r\n    background: var(--seed-bg-3);\r\n    border: 1px solid var(--seed-border);\r\n    pointer-events: none;\r\n}\r\n\r\n/* ─── Filter chips ──────────────────────────────────────── */\r\n.sc-chips {\r\n    display: flex;\r\n    flex-wrap: wrap;\r\n    gap: var(--seed-s-xs);\r\n    margin-bottom: var(--seed-s-md);\r\n}\r\n\r\n.sc-chip {\r\n    padding: 7px 14px;\r\n    border-radius: var(--seed-r-pill);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n    color: var(--seed-text-dim);\r\n    background: var(--seed-bg-2);\r\n    border: 1px solid var(--seed-border-2);\r\n    cursor: pointer;\r\n    user-select: none;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.sc-chip:hover {\r\n    border-color: var(--seed-border-4);\r\n    color: var(--seed-text);\r\n    background: var(--seed-bg-hover);\r\n}\r\n\r\n.sc-chip.active {\r\n    color: var(--seed-accent-lo);\r\n    background: var(--seed-accent-bg-2);\r\n    border-color: var(--seed-accent-brd);\r\n    box-shadow: 0 0 0 3px var(--seed-accent-glow);\r\n}\r\n\r\n/* ─── Module list ───────────────────────────────────────── */\r\n.sc-list {\r\n    flex: 1;\r\n    min-height: 0;\r\n    overflow-y: auto;\r\n    display: flex;\r\n    flex-direction: column;\r\n    gap: var(--seed-s-xs);\r\n    padding-right: 4px;\r\n    scrollbar-width: thin;\r\n    scrollbar-color: var(--seed-border-3) transparent;\r\n}\r\n\r\n.sc-list::-webkit-scrollbar {\r\n    width: 6px;\r\n}\r\n\r\n.sc-list::-webkit-scrollbar-thumb {\r\n    background: var(--seed-border-3);\r\n    border-radius: 3px;\r\n}\r\n\r\n/* ─── Module row ────────────────────────────────────────── */\r\n.sc-mod {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s);\r\n    padding: var(--seed-s) var(--seed-s-md);\r\n    border-radius: var(--seed-r);\r\n    background: var(--seed-bg-2);\r\n    border: 1px solid var(--seed-border);\r\n    cursor: pointer;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.sc-mod:hover {\r\n    border-color: var(--seed-border-4);\r\n    background: var(--seed-bg-hover);\r\n    transform: translateX(2px);\r\n}\r\n\r\n.sc-mod.is-on {\r\n    border-color: var(--seed-ok-brd);\r\n    background: linear-gradient(110deg, var(--seed-ok-bg), var(--seed-bg-2));\r\n}\r\n\r\n.sc-mod.is-on:hover {\r\n    border-color: var(--seed-ok);\r\n    box-shadow: 0 0 0 3px var(--seed-ok-glow);\r\n}\r\n\r\n.sc-mod-icon {\r\n    width: 32px;\r\n    height: 32px;\r\n    flex-shrink: 0;\r\n    display: grid;\r\n    place-items: center;\r\n    border-radius: var(--seed-r-sm);\r\n    background: var(--seed-bg-3);\r\n    border: 1px solid var(--seed-border-2);\r\n    font-size: 14px;\r\n    color: var(--seed-text-dim);\r\n}\r\n\r\n.sc-mod.is-on .sc-mod-icon {\r\n    background: var(--seed-ok-bg);\r\n    border-color: var(--seed-ok-brd);\r\n    color: var(--seed-ok);\r\n}\r\n\r\n.sc-mod-info {\r\n    flex: 1;\r\n    min-width: 0;\r\n}\r\n\r\n.sc-mod-name {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-md);\r\n    font-weight: var(--seed-fw-semibold);\r\n    line-height: 1.3;\r\n    color: var(--seed-text);\r\n}\r\n\r\n.sc-mod-desc {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-normal);\r\n    line-height: 1.4;\r\n    color: var(--seed-text-mute);\r\n    margin-top: 2px;\r\n    overflow: hidden;\r\n    text-overflow: ellipsis;\r\n    white-space: nowrap;\r\n}\r\n\r\n.sc-mod-badge {\r\n    flex-shrink: 0;\r\n    padding: 4px 10px;\r\n    border-radius: var(--seed-r-pill);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-xs);\r\n    font-weight: var(--seed-fw-bold);\r\n    letter-spacing: 0.04em;\r\n    text-transform: uppercase;\r\n    color: var(--seed-text-mute);\r\n    background: var(--seed-bg-3);\r\n    border: 1px solid var(--seed-border-2);\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.sc-mod.is-on .sc-mod-badge {\r\n    color: var(--seed-ok);\r\n    background: var(--seed-ok-bg);\r\n    border-color: var(--seed-ok-brd);\r\n}\r\n\r\n/* ─── Empty state ───────────────────────────────────────── */\r\n.sc-empty {\r\n    padding: 60px 20px;\r\n    text-align: center;\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-md);\r\n    font-weight: var(--seed-fw-medium);\r\n    color: var(--seed-text-mute);\r\n}\r\n\r\n/* ─── Responsive ────────────────────────────────────────── */\r\n@media (max-width: 700px) {\r\n    .sc-stats {\r\n        grid-template-columns: repeat(3, 1fr);\r\n    }\r\n\r\n    .sc-stat {\r\n        padding: var(--seed-s);\r\n    }\r\n\r\n    .sc-stat-value {\r\n        font-size: var(--seed-fs-xl);\r\n    }\r\n\r\n    .sc-mod-desc {\r\n        display: none;\r\n    }\r\n\r\n    .sc-mod-badge {\r\n        display: none;\r\n    }\r\n}\n\n/* ── data-mgmt.css ───────────────────────────────────── */\n/* ═══════════════════════════════════════════════════════════════\r\n   data-mgmt.css — Chapter IV: Data Management\r\n   ═══════════════════════════════════════════════════════════════ */\r\n\r\n/* ─── Topbar ──────────────────────────────────────────── */\r\n.dm-topbar {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s);\r\n    padding-bottom: var(--seed-s-lg);\r\n    margin-bottom: var(--seed-s-xl);\r\n    border-bottom: 1px solid var(--seed-border);\r\n}\r\n\r\n.dm-logo {\r\n    width: 46px;\r\n    height: 46px;\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    font-size: 22px;\r\n    color: #a5b4fc;\r\n    background: var(--seed-ch4-grad);\r\n    border: 1px solid #4338ca;\r\n    border-radius: var(--seed-r-lg);\r\n    box-shadow:\r\n        0 0 24px rgba(99, 102, 241, 0.18),\r\n        inset 0 1px 0 rgba(255, 255, 255, 0.06);\r\n}\r\n\r\n.dm-title-block {\r\n    flex: 1;\r\n}\r\n\r\n.dm-title {\r\n    font-family: var(--seed-font);\r\n    font-size: 18px;\r\n    font-weight: 700;\r\n    line-height: 1.2;\r\n    letter-spacing: 0.02em;\r\n    color: var(--seed-text);\r\n}\r\n\r\n.dm-subtitle {\r\n    font-family: var(--seed-font);\r\n    font-size: 11px;\r\n    font-weight: 500;\r\n    line-height: 1.4;\r\n    letter-spacing: 0.15em;\r\n    text-transform: uppercase;\r\n    color: var(--seed-text-mute);\r\n    margin-top: 2px;\r\n}\r\n\r\n/* ─── Scroll body ─────────────────────────────────────── */\r\n.dm-scroll {\r\n    flex: 1;\r\n    min-height: 0;\r\n    display: flex;\r\n    flex-direction: column;\r\n    gap: var(--seed-s);\r\n    padding-right: 4px;\r\n    overflow-y: auto;\r\n    scrollbar-width: thin;\r\n    scrollbar-color: var(--seed-border-3) transparent;\r\n}\r\n\r\n.dm-scroll::-webkit-scrollbar {\r\n    width: 6px;\r\n}\r\n\r\n.dm-scroll::-webkit-scrollbar-thumb {\r\n    background: var(--seed-border-3);\r\n    border-radius: 3px;\r\n}\r\n\r\n/* ─── Collapsible card ────────────────────────────────── */\r\n.dm-collapse {\r\n    flex-shrink: 0;\r\n    margin-bottom: 0;\r\n    overflow: hidden;\r\n    background: linear-gradient(180deg, var(--seed-bg-2), var(--seed-bg-3));\r\n    border: 1px solid var(--seed-border);\r\n    border-radius: var(--seed-r-lg);\r\n}\r\n\r\n.dm-collapse>summary {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s);\r\n    padding: var(--seed-s) var(--seed-s-lg);\r\n    list-style: none;\r\n    cursor: pointer;\r\n    user-select: none;\r\n    font-family: var(--seed-font);\r\n    font-size: 12px;\r\n    font-weight: 600;\r\n    line-height: 1.4;\r\n    letter-spacing: 0.02em;\r\n    color: var(--seed-text);\r\n    transition: background var(--seed-t-fast);\r\n}\r\n\r\n.dm-collapse>summary:hover {\r\n    background: var(--seed-accent-bg);\r\n}\r\n\r\n.dm-collapse>summary::-webkit-details-marker {\r\n    display: none;\r\n}\r\n\r\n.dm-collapse>summary::before {\r\n    content: '▸';\r\n    display: inline-block;\r\n    width: 12px;\r\n    font-size: 11px;\r\n    color: var(--seed-text-mute);\r\n    transition: transform var(--seed-t-fast);\r\n}\r\n\r\n.dm-collapse[open]>summary::before {\r\n    transform: rotate(90deg);\r\n    color: var(--seed-accent);\r\n}\r\n\r\n.dm-collapse[open]>summary {\r\n    background: var(--seed-accent-bg);\r\n    border-bottom: 1px solid var(--seed-border);\r\n}\r\n\r\n.dm-collapse-body {\r\n    padding: var(--seed-s-lg);\r\n    background: transparent;\r\n}\r\n\r\n/* ─── Sub-collapse ────────────────────────────────────── */\r\n.dm-subcollapse {\r\n    margin-top: var(--seed-s);\r\n    background: rgba(11, 22, 38, 0.6);\r\n    border-color: var(--seed-border);\r\n}\r\n\r\n/* ─── Advanced block ──────────────────────────────────── */\r\n.dm-advanced {\r\n    padding: var(--seed-s) var(--seed-s-lg);\r\n}\r\n\r\n.dm-advanced .dm-header {\r\n    margin-top: 0;\r\n}\r\n\r\n/* ─── Badge ───────────────────────────────────────────── */\r\n.dm-collapse .dm-badge {\r\n    margin-left: auto;\r\n    max-width: 260px;\r\n    padding: 5px 10px;\r\n    border-radius: var(--seed-r-pill);\r\n    font-family: var(--seed-font);\r\n    font-size: 10px;\r\n    font-weight: 600;\r\n    font-style: normal;\r\n    letter-spacing: 0.05em;\r\n    color: var(--seed-text-dim);\r\n    background: rgba(100, 116, 139, 0.12);\r\n    border: 1px solid var(--seed-border);\r\n    overflow: hidden;\r\n    text-overflow: ellipsis;\r\n    white-space: nowrap;\r\n}\r\n\r\n.dm-collapse .dm-badge.ok {\r\n    color: var(--seed-ok);\r\n    background: var(--seed-ok-bg);\r\n    border-color: var(--seed-ok-brd);\r\n}\r\n\r\n.dm-collapse .dm-badge.err {\r\n    color: var(--seed-err);\r\n    background: var(--seed-err-bg);\r\n    border-color: var(--seed-err-brd);\r\n}\r\n\r\n/* ─── Info note ──────────────────────────────────────── */\r\n.dm-note {\r\n    margin-bottom: var(--seed-s);\r\n    font-family: var(--seed-font);\r\n    font-size: 11.5px;\r\n    font-weight: 400;\r\n    line-height: 1.55;\r\n    font-style: normal;\r\n    color: var(--seed-text-dim);\r\n}\r\n\r\n/* ─── Field row ──────────────────────────────────────── */\r\n.dm-field {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s);\r\n    margin-bottom: var(--seed-s);\r\n}\r\n\r\n.dm-field-lbl {\r\n    flex: 0 0 100px;\r\n    font-family: var(--seed-font);\r\n    font-size: 11px;\r\n    font-weight: 600;\r\n    letter-spacing: 0.08em;\r\n    text-transform: uppercase;\r\n    color: var(--seed-text-mute);\r\n}\r\n\r\n.dm-field input[type=\"text\"] {\r\n    flex: 1;\r\n    box-sizing: border-box;\r\n    padding: 9px 12px;\r\n    background: var(--seed-bg-input);\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: var(--seed-r);\r\n    color: var(--seed-text);\r\n    font-family: var(--seed-font);\r\n    font-size: 12px;\r\n    font-weight: 500;\r\n    line-height: 1;\r\n    outline: none;\r\n    transition:\r\n        border-color var(--seed-t-fast),\r\n        box-shadow var(--seed-t-fast);\r\n}\r\n\r\n.dm-field input[type=\"text\"]:focus {\r\n    border-color: var(--seed-accent);\r\n    box-shadow: 0 0 0 3px var(--seed-accent-glow);\r\n}\r\n\r\n.dm-field input[readonly] {\r\n    opacity: 0.55;\r\n    cursor: not-allowed;\r\n}\r\n\r\n/* ─── Button row ─────────────────────────────────────── */\r\n.dm-btn-row {\r\n    display: flex;\r\n    flex-wrap: wrap;\r\n    gap: var(--seed-s-sm);\r\n    margin-top: var(--seed-s);\r\n}\r\n\r\n/* Dark sb-btn overrides inside DM */\r\n.dm-collapse-body .sb-btn,\r\n.dm-btn-row .sb-btn {\r\n    font: 600 11px/1 var(--seed-font);\r\n    letter-spacing: 0.03em;\r\n    color: #c4d5e9;\r\n    background: #142237;\r\n    border: 1px solid #31445e;\r\n    border-radius: 7px;\r\n    padding: 8px 14px;\r\n    text-shadow: none;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.dm-collapse-body .sb-btn:hover,\r\n.dm-btn-row .sb-btn:hover {\r\n    background: #1b304a;\r\n    border-color: var(--seed-accent);\r\n    color: #f0f9ff;\r\n}\r\n\r\n.dm-collapse-body .sb-btn:disabled,\r\n.dm-btn-row .sb-btn:disabled {\r\n    opacity: 0.5;\r\n    cursor: not-allowed;\r\n}\r\n\r\n.dm-btn-row .dm-btn-danger {\r\n    color: var(--seed-err-lo);\r\n    border-color: var(--seed-err-brd);\r\n    background: var(--seed-err-bg);\r\n}\r\n\r\n.dm-btn-row .dm-btn-danger:hover {\r\n    color: #fef2f2;\r\n    background: var(--seed-err-bg-2);\r\n    border-color: var(--seed-err);\r\n}\r\n\r\n.dm-btn-row .dm-btn-accent {\r\n    color: var(--seed-accent-lo);\r\n    border-color: var(--seed-accent-brd);\r\n    background: var(--seed-accent-bg);\r\n}\r\n\r\n.dm-btn-row .dm-btn-accent:hover {\r\n    color: #f0f9ff;\r\n    background: var(--seed-accent-bg-2);\r\n    border-color: var(--seed-accent);\r\n}\r\n\r\n/* ─── Checkbox rows ──────────────────────────────────── */\r\n.dm-check {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s);\r\n    margin-top: var(--seed-s);\r\n    font-family: var(--seed-font);\r\n    font-size: 12px;\r\n    font-weight: 500;\r\n    line-height: 1.4;\r\n    color: var(--seed-text-2);\r\n    cursor: pointer;\r\n    user-select: none;\r\n}\r\n\r\n.dm-check:hover {\r\n    color: var(--seed-text);\r\n}\r\n\r\n.dm-check input[type=\"checkbox\"] {\r\n    position: relative;\r\n    width: 18px;\r\n    height: 18px;\r\n    margin: 0;\r\n    flex-shrink: 0;\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    appearance: none;\r\n    background: var(--seed-bg-input);\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: 5px;\r\n    cursor: pointer;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.dm-check input[type=\"checkbox\"]:checked {\r\n    background: var(--seed-ok-deep);\r\n    border-color: var(--seed-ok);\r\n}\r\n\r\n.dm-check input[type=\"checkbox\"]:checked::after {\r\n    content: '✓';\r\n    font-family: var(--seed-font);\r\n    font-size: 12px;\r\n    font-weight: 700;\r\n    line-height: 1;\r\n    color: var(--seed-ok-lo);\r\n}\r\n\r\n/* ─── Filter bar ─────────────────────────────────────── */\r\n.dm-header {\r\n    display: flex;\r\n    flex-wrap: wrap;\r\n    align-items: center;\r\n    flex-shrink: 0;\r\n    gap: var(--seed-s);\r\n    margin-bottom: var(--seed-s);\r\n}\r\n\r\n.dm-search {\r\n    flex: 1;\r\n    min-width: 150px;\r\n    padding: 10px 12px 10px 36px;\r\n    background-color: var(--seed-bg-input);\r\n    background-image: url(\"data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3ccircle cx='11' cy='11' r='8'%3e%3c/circle%3e%3cpath d='m21 21-4.3-4.3'%3e%3c/path%3e%3c/svg%3e\");\r\n    background-repeat: no-repeat;\r\n    background-position: 12px center;\r\n    background-size: 14px;\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: var(--seed-r);\r\n    color: var(--seed-text);\r\n    font-family: var(--seed-font);\r\n    font-size: 12px;\r\n    font-weight: 500;\r\n    line-height: 1;\r\n    outline: none;\r\n    transition:\r\n        border-color var(--seed-t-fast),\r\n        box-shadow var(--seed-t-fast);\r\n}\r\n\r\n.dm-search::placeholder {\r\n    color: var(--seed-text-faint);\r\n}\r\n\r\n.dm-search:focus {\r\n    border-color: var(--seed-accent);\r\n    box-shadow: 0 0 0 3px var(--seed-accent-glow);\r\n}\r\n\r\n.dm-filter {\r\n    padding: 10px 30px 10px 12px;\r\n    appearance: none;\r\n    cursor: pointer;\r\n    background-color: var(--seed-bg-input);\r\n    background-image: url(\"data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e\");\r\n    background-repeat: no-repeat;\r\n    background-position: right 10px center;\r\n    background-size: 14px;\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: var(--seed-r);\r\n    color: var(--seed-text);\r\n    font-family: var(--seed-font);\r\n    font-size: 12px;\r\n    font-weight: 500;\r\n    line-height: 1;\r\n    outline: none;\r\n}\r\n\r\n.dm-filter option {\r\n    background: var(--seed-bg-input);\r\n    color: var(--seed-text);\r\n}\r\n\r\n.dm-filter:focus {\r\n    border-color: var(--seed-accent);\r\n}\r\n\r\n.dm-stats {\r\n    margin-left: auto;\r\n    padding: 6px 10px;\r\n    border-radius: var(--seed-r-pill);\r\n    background: rgba(100, 116, 139, 0.10);\r\n    border: 1px solid var(--seed-border);\r\n    font-family: var(--seed-font);\r\n    font-size: 11px;\r\n    font-weight: 500;\r\n    font-style: normal;\r\n    letter-spacing: 0.04em;\r\n    color: var(--seed-text-mute);\r\n}\r\n\r\n/* ─── Key accordion ──────────────────────────────────── */\r\n.dm-accordion {\r\n    margin-bottom: var(--seed-s-sm);\r\n    overflow: hidden;\r\n    background: rgba(17, 28, 45, 0.6);\r\n    border: 1px solid var(--seed-border);\r\n    border-radius: var(--seed-r);\r\n}\r\n\r\n.dm-accordion summary {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s-sm);\r\n    padding: 11px 14px;\r\n    cursor: pointer;\r\n    font-family: var(--seed-font);\r\n    font-size: 11px;\r\n    font-weight: 600;\r\n    line-height: 1.4;\r\n    letter-spacing: 0.05em;\r\n    text-transform: uppercase;\r\n    color: var(--seed-text-2);\r\n    transition: background var(--seed-t-fast);\r\n}\r\n\r\n.dm-accordion summary:hover {\r\n    background: var(--seed-accent-bg);\r\n}\r\n\r\n.dm-accordion summary::-webkit-details-marker {\r\n    display: none;\r\n}\r\n\r\n.dm-accordion summary::before {\r\n    content: '▸';\r\n    font-size: 10px;\r\n    color: var(--seed-text-mute);\r\n    transition: transform var(--seed-t-fast);\r\n}\r\n\r\n.dm-accordion[open] summary::before {\r\n    transform: rotate(90deg);\r\n    color: var(--seed-accent);\r\n}\r\n\r\n.dm-accordion[open] summary {\r\n    border-bottom: 1px solid var(--seed-border);\r\n}\r\n\r\n.dm-accordion summary span {\r\n    font-weight: 400;\r\n    font-size: 10px;\r\n    opacity: 0.6;\r\n    color: var(--seed-text-mute);\r\n}\r\n\r\n.dm-accordion .dm-key-list {\r\n    padding: 0;\r\n}\r\n\r\n/* ─── Key row ────────────────────────────────────────── */\r\n.dm-key-row {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s);\r\n    padding: var(--seed-s) var(--seed-s-md);\r\n    background: transparent;\r\n    border-bottom: 1px solid var(--seed-border);\r\n    border-radius: 0;\r\n    transition: background var(--seed-t-fast);\r\n}\r\n\r\n.dm-key-row:last-child {\r\n    border-bottom: none;\r\n}\r\n\r\n.dm-key-row:hover {\r\n    background: var(--seed-accent-bg);\r\n}\r\n\r\n.dm-key-name {\r\n    flex: 0 0 30%;\r\n    font-family: var(--seed-font-mono);\r\n    font-size: 12px;\r\n    font-weight: 500;\r\n    line-height: 1.4;\r\n    color: var(--seed-text);\r\n    overflow: hidden;\r\n    text-overflow: ellipsis;\r\n    white-space: nowrap;\r\n}\r\n\r\n.dm-key-value {\r\n    flex: 1;\r\n    max-width: none;\r\n    padding: 5px 8px;\r\n    background: rgba(11, 22, 38, 0.8);\r\n    border: 1px solid var(--seed-border);\r\n    border-radius: var(--seed-r-sm);\r\n    font-family: var(--seed-font-mono);\r\n    font-size: 11px;\r\n    font-weight: 400;\r\n    line-height: 1.4;\r\n    color: var(--seed-text-dim);\r\n    overflow: hidden;\r\n    text-overflow: ellipsis;\r\n    white-space: nowrap;\r\n}\r\n\r\n.dm-key-value .dm-type-badge {\r\n    display: inline-block;\r\n    margin-right: var(--seed-s-sm);\r\n    padding: 2px 7px;\r\n    background: var(--seed-accent-bg);\r\n    color: var(--seed-accent-lo);\r\n    border-radius: 4px;\r\n    font-family: var(--seed-font);\r\n    font-size: 9px;\r\n    font-weight: 700;\r\n    line-height: 1;\r\n    letter-spacing: 0.06em;\r\n    text-transform: uppercase;\r\n    vertical-align: middle;\r\n}\r\n\r\n.dm-key-actions {\r\n    display: flex;\r\n    flex-shrink: 0;\r\n    gap: 2px;\r\n}\r\n\r\n.dm-key-actions button {\r\n    width: 28px;\r\n    height: 28px;\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    padding: 0;\r\n    background: transparent;\r\n    border: 1px solid transparent;\r\n    border-radius: var(--seed-r-sm);\r\n    color: var(--seed-text-mute);\r\n    font-size: 12px;\r\n    cursor: pointer;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.dm-key-actions button:hover {\r\n    background: var(--seed-accent-bg);\r\n    color: var(--seed-accent-lo);\r\n    border-color: var(--seed-accent-brd);\r\n}\r\n\r\n.dm-key-actions .dm-del {\r\n    color: var(--seed-text-mute);\r\n}\r\n\r\n.dm-key-actions .dm-del:hover {\r\n    background: var(--seed-err-bg);\r\n    color: var(--seed-err);\r\n    border-color: var(--seed-err-brd);\r\n}\r\n\r\n/* ─── Full JSON preview ──────────────────────────────── */\r\n.dm-full-json {\r\n    padding: var(--seed-s);\r\n    max-height: 220px;\r\n    overflow: auto;\r\n    background: var(--seed-bg-input);\r\n    border: 1px solid var(--seed-border);\r\n    border-radius: var(--seed-r);\r\n    font-family: var(--seed-font-mono);\r\n    font-size: 11px;\r\n    font-weight: 400;\r\n    line-height: 1.5;\r\n    color: var(--seed-text-2);\r\n    white-space: pre-wrap;\r\n    word-break: break-all;\r\n    outline: none;\r\n    transition: border-color var(--seed-t-fast);\r\n}\r\n\r\n.dm-full-json:focus {\r\n    border-color: var(--seed-accent);\r\n    box-shadow: 0 0 0 3px var(--seed-accent-glow);\r\n}\r\n\r\n/* ─── Empty state ────────────────────────────────────── */\r\n.dm-empty {\r\n    padding: 40px 20px;\r\n    font-family: var(--seed-font);\r\n    font-size: 12px;\r\n    font-weight: 500;\r\n    font-style: normal;\r\n    line-height: 1.6;\r\n    color: var(--seed-text-mute);\r\n    text-align: center;\r\n}\n\n/* ── bob.css ─────────────────────────────────────────── */\n/* ═══════════════════════════════════════════════════════════════\r\n   bob.css — Chapter III: Bob the Builder settings panel\r\n   Scope: these rules live inside #kes-panel .sb-page.\r\n   In-game Bob widgets (icons, pills, tower button) are in\r\n   src/ui/styles/adapters/bob-the-builder.css\r\n   ═══════════════════════════════════════════════════════════════ */\r\n\r\n/* ─── Topbar ──────────────────────────────────────────── */\r\n.bob-topbar {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s-md);\r\n    margin-bottom: var(--seed-s-lg);\r\n    padding-bottom: var(--seed-s-md);\r\n    border-bottom: 1px solid var(--seed-border);\r\n}\r\n\r\n.bob-logo {\r\n    width: 44px;\r\n    height: 44px;\r\n    display: grid;\r\n    place-items: center;\r\n    font-size: 22px;\r\n    border-radius: var(--seed-r-lg);\r\n    background: var(--seed-ch3-grad);\r\n    box-shadow: 0 4px 14px rgba(244, 164, 96, 0.25);\r\n    color: var(--seed-gold-deep);\r\n}\r\n\r\n.bob-title {\r\n    font-family: var(--seed-font);\r\n    font-size: 18px;\r\n    font-weight: 600;\r\n    line-height: 1.2;\r\n    letter-spacing: 0.01em;\r\n    color: var(--seed-text);\r\n}\r\n\r\n.bob-subtitle {\r\n    font-family: var(--seed-font);\r\n    font-size: 12px;\r\n    font-weight: 400;\r\n    line-height: 1.4;\r\n    color: var(--seed-text-dim);\r\n    margin-top: 2px;\r\n}\r\n\r\n/* ─── Scroll body ─────────────────────────────────────── */\r\n.bob-scroll {\r\n    flex: 1;\r\n    min-height: 0;\r\n    overflow-y: auto;\r\n    padding-right: 4px;\r\n    display: flex;\r\n    flex-direction: column;\r\n    gap: var(--seed-s-md);\r\n}\r\n\r\n/* ─── Settings sections ───────────────────────────────── */\r\n.bob-section {\r\n    background: linear-gradient(180deg, var(--seed-bg-2), var(--seed-bg-3));\r\n    border: 1px solid var(--seed-border);\r\n    border-radius: var(--seed-r-lg);\r\n    padding: var(--seed-s-md) var(--seed-s-lg) var(--seed-s);\r\n}\r\n\r\n.bob-section-title {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s-sm);\r\n    font-family: var(--seed-font);\r\n    font-size: 12px;\r\n    font-weight: 600;\r\n    letter-spacing: 0.08em;\r\n    text-transform: uppercase;\r\n    color: var(--seed-accent-lo);\r\n    margin-bottom: var(--seed-s);\r\n}\r\n\r\n.bob-section-rune {\r\n    font-size: 13px;\r\n    color: var(--seed-accent);\r\n}\r\n\r\n.bob-row {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s);\r\n    padding: var(--seed-s-sm) var(--seed-s-xs);\r\n    border-radius: var(--seed-r);\r\n    transition: background var(--seed-t-fast);\r\n}\r\n\r\n.bob-row+.bob-row {\r\n    border-top: 1px solid var(--seed-border);\r\n}\r\n\r\n.bob-row:hover {\r\n    background: var(--seed-accent-bg);\r\n}\r\n\r\n.bob-label {\r\n    flex: 1;\r\n    font-family: var(--seed-font);\r\n    font-size: 13px;\r\n    font-weight: 400;\r\n    line-height: 1.5;\r\n    color: var(--seed-text-2);\r\n    cursor: pointer;\r\n    user-select: none;\r\n}\r\n\r\n/* ─── Toggle seal (settings panel) ────────────────────── */\r\n.bob-seal {\r\n    width: 22px;\r\n    height: 22px;\r\n    flex-shrink: 0;\r\n    display: grid;\r\n    place-items: center;\r\n    border-radius: var(--seed-r-sm);\r\n    background: var(--seed-bg-2);\r\n    border: 1px solid var(--seed-border-5);\r\n    color: var(--seed-text-mute);\r\n    font-size: 13px;\r\n    font-weight: 700;\r\n    cursor: pointer;\r\n    user-select: none;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.bob-seal:hover {\r\n    border-color: var(--seed-accent);\r\n    color: var(--seed-text-dim);\r\n}\r\n\r\n.bob-seal.on {\r\n    color: var(--seed-gold-deep);\r\n    background: var(--seed-ch3-grad);\r\n    border-color: var(--seed-gold-2);\r\n    box-shadow: 0 0 10px rgba(249, 212, 35, 0.3);\r\n}\r\n\r\n/* ─── Inputs ──────────────────────────────────────────── */\r\n.bob-num,\r\n.bob-sel {\r\n    min-width: 70px;\r\n    padding: 6px 10px;\r\n    background: var(--seed-bg-input);\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: var(--seed-r-sm);\r\n    color: var(--seed-text);\r\n    font-family: var(--seed-font);\r\n    font-size: 13px;\r\n    font-weight: 500;\r\n    transition:\r\n        border-color var(--seed-t-fast),\r\n        box-shadow var(--seed-t-fast);\r\n}\r\n\r\n.bob-num:focus,\r\n.bob-sel:focus {\r\n    outline: none;\r\n    border-color: var(--seed-accent);\r\n    box-shadow: 0 0 0 3px var(--seed-accent-glow);\r\n}\r\n\r\n.bob-sel {\r\n    min-width: 160px;\r\n    cursor: pointer;\r\n}\r\n\r\n.bob-sel option {\r\n    background: var(--seed-bg-2);\r\n    color: var(--seed-text);\r\n}\r\n\r\n.bob-suffix {\r\n    font-family: var(--seed-font);\r\n    font-size: 12px;\r\n    font-weight: 500;\r\n    color: var(--seed-text-mute);\r\n    margin-left: -4px;\r\n}\r\n\r\n/* ─── Empty state ─────────────────────────────────────── */\r\n.bob-empty {\r\n    display: flex;\r\n    flex-direction: column;\r\n    align-items: center;\r\n    justify-content: center;\r\n    gap: var(--seed-s);\r\n    padding: 40px 20px;\r\n    text-align: center;\r\n}\r\n\r\n.bob-empty-icon {\r\n    font-size: 52px;\r\n    opacity: 0.35;\r\n    filter: grayscale(0.6);\r\n}\r\n\r\n.bob-empty-title {\r\n    font-family: var(--seed-font);\r\n    font-size: 16px;\r\n    font-weight: 600;\r\n    color: var(--seed-text);\r\n}\r\n\r\n.bob-empty-hint {\r\n    font-family: var(--seed-font);\r\n    font-size: 13px;\r\n    font-weight: 400;\r\n    line-height: 1.6;\r\n    color: var(--seed-text-dim);\r\n    max-width: 340px;\r\n}\r\n\r\n/* ─── Footer note ─────────────────────────────────────── */\r\n.bob-footer-note {\r\n    flex-shrink: 0;\r\n    margin-top: var(--seed-s);\r\n    padding-top: var(--seed-s);\r\n    border-top: 1px solid var(--seed-border);\r\n    font-family: var(--seed-font);\r\n    font-size: 11px;\r\n    font-weight: 400;\r\n    line-height: 1.4;\r\n    color: var(--seed-text-mute);\r\n    text-align: center;\r\n}\n\n/* ── presets.css ─────────────────────────────────────── */\n.mp-page { display:flex; flex-direction:column; height:100%; }\r\n\r\n/* ── Topbar (mirrors chapter I) ─────────────────────────── */\r\n.mp-topbar {\r\n    display:flex; align-items:center; gap:14px;\r\n    padding-bottom:18px; margin-bottom:22px;\r\n    border-bottom:1px solid var(--seed-border);\r\n}\r\n.mp-logo {\r\n    width:46px; height:46px; border-radius:12px;\r\n    background: linear-gradient(135deg,#1e3a5f,#0f1f38);\r\n    border:1px solid var(--seed-border-2);\r\n    display:flex; align-items:center; justify-content:center;\r\n    font-size:22px; color: var(--seed-accent-lo);\r\n    box-shadow: 0 0 24px rgba(56,189,248,.15), inset 0 1px 0 rgba(255,255,255,.06);\r\n}\r\n.mp-title-block { flex:1; }\r\n.mp-title {\r\n    font: 700 18px/1.2 Inter,ui-sans-serif,system-ui,sans-serif;\r\n    letter-spacing:.4px; color:var(--seed-text);\r\n}\r\n.mp-subtitle {\r\n    font: 500 11px/1.4 Inter,ui-sans-serif,system-ui,sans-serif;\r\n    letter-spacing:2px; color:var(--seed-text-mute); text-transform:uppercase; margin-top:2px;\r\n}\r\n\r\n/* ── Section label ─────────────────────────────────────── */\r\n.mp-section-label {\r\n    font: 600 10px/1 Inter,ui-sans-serif,system-ui,sans-serif;\r\n    letter-spacing:1.5px; color:var(--seed-text-mute); text-transform:uppercase;\r\n    margin-bottom:10px;\r\n}\r\n\r\n/* ── Scroll container ──────────────────────────────────── */\r\n.mp-scroll {\r\n    flex:1; overflow-y:auto; padding-right:4px;\r\n    scrollbar-width:thin; scrollbar-color:var(--seed-border-3) transparent;\r\n    display:flex; flex-direction:column; gap:10px;\r\n}\r\n.mp-scroll::-webkit-scrollbar { width:6px; }\r\n.mp-scroll::-webkit-scrollbar-thumb {\r\n    background:var(--seed-border-3); border-radius:3px;\r\n}\r\n\r\n/* ── Card ──────────────────────────────────────────────── */\r\n.mp-card {\r\n    display:flex; align-items:center; gap:14px;\r\n    padding:14px 18px;\r\n    background: linear-gradient(180deg, var(--seed-bg-2),var(--seed-bg-3));\r\n    border:1px solid var(--seed-border); border-radius:12px;\r\n    transition:border-color .15s, background .15s;\r\n}\r\n.mp-card:hover { border-color:var(--seed-border-2); background: linear-gradient(180deg,var(--seed-bg-hover),var(--seed-bg-2)); }\r\n.mp-card.mp-disabled { opacity:.45; }\r\n\r\n/* ── Seal toggle (enable/disable) ──────────────────────── */\r\n.mp-seal {\r\n    width:20px; height:20px; border-radius:6px; flex-shrink:0;\r\n    border:1px solid var(--seed-border-2); background:#111c2d;\r\n    display:flex; align-items:center; justify-content:center;\r\n    font: 700 10px Inter,ui-sans-serif,system-ui,sans-serif;\r\n    color:var(--seed-text-mute); cursor:pointer;\r\n    transition:all .15s;\r\n}\r\n.mp-seal:hover { border-color:var(--seed-text-mute); }\r\n.mp-seal.on {\r\n    border-color:var(--seed-ok); background:#064e3b; color:var(--seed-ok);\r\n    box-shadow: 0 0 12px rgba(52,211,153,.15);\r\n}\r\n\r\n/* ── Name input ────────────────────────────────────────── */\r\n.mp-name {\r\n    width:90px; flex-shrink:0;\r\n    padding:8px 10px;\r\n    background:var(--seed-bg-input); border:1px solid var(--seed-border-3); border-radius:8px;\r\n    color:var(--seed-text);\r\n    font: 600 13px/1 Inter,ui-sans-serif,system-ui,sans-serif;\r\n    text-align:center; outline:none;\r\n    transition:border-color .15s, box-shadow .15s;\r\n}\r\n.mp-name:focus {\r\n    border-color:var(--seed-accent);\r\n    box-shadow: 0 0 0 3px rgba(56,189,248,.12);\r\n}\r\n.mp-name::placeholder { color:var(--seed-text-faint); }\r\n\r\n/* ── Resource group ────────────────────────────────────── */\r\n.mp-res-group {\r\n    display:flex; gap:10px; flex:1; min-width:0;\r\n}\r\n.mp-res-wrap {\r\n    display:flex; flex-direction:column; gap:4px;\r\n    flex:1; min-width:0;\r\n}\r\n.mp-res-lbl {\r\n    font: 600 9px/1 Inter,ui-sans-serif,system-ui,sans-serif;\r\n    letter-spacing:1.2px; color:var(--seed-text-mute); text-transform:uppercase;\r\n    text-align:center;\r\n}\r\n.mp-res-inp {\r\n    padding:8px 10px;\r\n    background:var(--seed-bg-input); border:1px solid var(--seed-border-3); border-radius:8px;\r\n    color:var(--seed-text);\r\n    font: 600 12px/1 Inter,ui-sans-serif,system-ui,sans-serif;\r\n    text-align:center; outline:none;\r\n    min-width:0; box-sizing:border-box;\r\n    transition:border-color .15s, box-shadow .15s;\r\n}\r\n.mp-res-inp:focus {\r\n    border-color:var(--seed-accent);\r\n    box-shadow: 0 0 0 3px rgba(56,189,248,.12);\r\n}\r\n/* color accents per resource */\r\n.mp-res-wrap[data-res=\"stone\"] .mp-res-inp:focus { border-color:var(--seed-text-dim); box-shadow: 0 0 0 3px rgba(148,163,184,.15); }\r\n.mp-res-wrap[data-res=\"wood\"]  .mp-res-inp:focus { border-color:#a3e635; box-shadow: 0 0 0 3px rgba(163,230,53,.12); }\r\n.mp-res-wrap[data-res=\"ore\"]   .mp-res-inp:focus { border-color:#fb923c; box-shadow: 0 0 0 3px rgba(251,146,60,.12); }\r\n\r\n/* ── \"All resources\" label ─────────────────────────────── */\r\n.mp-all-lbl {\r\n    flex:1;\r\n    font: 500 12px/1.4 Inter,ui-sans-serif,system-ui,sans-serif;\r\n    color:var(--seed-text-dim);\r\n    padding:8px 12px;\r\n    background: rgba(56,189,248,.06);\r\n    border:1px dashed rgba(56,189,248,.25);\r\n    border-radius:8px;\r\n    text-align:center;\r\n}\r\n\r\n/* ── Delete button ─────────────────────────────────────── */\r\n.mp-del {\r\n    width:32px; height:32px; flex-shrink:0; cursor:pointer;\r\n    display:flex; align-items:center; justify-content:center;\r\n    font-size:14px; color:var(--seed-text-mute); border-radius:8px;\r\n    transition:all .15s;\r\n}\r\n.mp-del:hover { color:var(--seed-err); background: rgba(248,113,113,.1); }\r\n\r\n/* ── Add button ────────────────────────────────────────── */\r\n.mp-add-btn {\r\n    display:flex; align-items:center; justify-content:center; gap:8px;\r\n    padding:16px; margin-top:6px; cursor:pointer;\r\n    background: transparent;\r\n    border:1px dashed var(--seed-border-3); border-radius:12px;\r\n    color:var(--seed-text-dim);\r\n    font: 600 13px/1 Inter,ui-sans-serif,system-ui,sans-serif;\r\n    letter-spacing:.3px;\r\n    transition:all .15s;\r\n}\r\n.mp-add-btn:hover {\r\n    border-color:var(--seed-accent); color: var(--seed-accent-lo);\r\n    background: rgba(56,189,248,.06);\r\n}\r\n\r\n/* ── Footer note ──────────────────────────────────────── */\r\n.mp-footer-note {\r\n    font: 400 11px/1.5 Inter,ui-sans-serif,system-ui,sans-serif;\r\n    color:var(--seed-text-mute);\r\n    text-align:center;\r\n    padding:14px 0 2px;\r\n    flex-shrink:0;\r\n}\n\n/* ── tower.css ───────────────────────────────────────── */\n\r\n#am_fab,#seed_attackspam_toggle,#seed_spy_toggle,\r\n#fksp_fab,#ara_fab,#seed_ap2_fab,#sfa3_fab,#fa3_fab,\r\n#kes-fab,#seed_CommandCenter_toggle,\r\n.tw-hide-fab{\r\n    display:none!important;\r\n}\r\n.tw-container{\r\n    position:absolute;\r\n    top:0;\r\n    left:0;\r\n    right:0;\r\n    bottom:0;\r\n    display:flex;\r\n    flex-direction:column;\r\n    align-items:center;\r\n    padding-top:340px;\r\n    pointer-events:none;\r\n    z-index:50;\r\n}\r\n.tw-win{position:relative;\r\n    width:58px;\r\n    height:62px;\r\n    margin-bottom:4px;\r\n    pointer-events:auto;\r\n    cursor:default;\r\n    flex-shrink:0;\r\n}\r\n.tw-win.tw-on{\r\n    cursor:pointer;\r\n}\r\n.tw-win.tw-on:hover .tw-glow{\r\n    opacity:.7;\r\n}\r\n.tw-win.tw-on:hover .tw-lbl{\r\n    color:#ffe8b0;\r\n}\r\n.tw-win.tw-on:active{\r\n    transform:scale(.95);\r\n}\r\n.tw-svg{\r\n    position:absolute;\r\n    top:0;\r\n    left:0;\r\n    width:100%;\r\n    height:50px;\r\n    filter:drop-shadow(0 2px 3px rgba(0,0,0,.55));\r\n}\r\n.tw-glow{\r\n    position:absolute;\r\n    top:6px;\r\n    left:10px;\r\n    right:10px;\r\n    height:38px;\r\n    border-radius:50%;\r\n    background:radial-gradient(ellipse at 50% 60%,rgba(255,190,70,.5),rgba(240,140,30,.18) 50%,transparent 78%);\r\n    opacity:.35;\r\n    pointer-events:none;\r\n    transition:opacity .25s;\r\n    animation:twGlow 2.8s ease-in-out infinite alternate;\r\n}\r\n@keyframes twGlow{\r\n    0%{opacity:.28;}\r\n    50%{opacity:.42;}\r\n    100%{opacity:.32;}\r\n}\r\n.tw-ico{\r\n    position:absolute;\r\n    top:11px;\r\n    left:0;\r\n    right:0;\r\n    text-align:center;\r\n    font-size:16px;\r\n    line-height:1;\r\n    color:#fde8c0;\r\n    text-shadow:0 0 8px rgba(255,200,80,.7),0 0 18px rgba(200,140,40,.3);\r\n    pointer-events:none;\r\n    z-index:2;\r\n}\r\n.tw-sill{\r\n    position:absolute;\r\n    top:48px;\r\n    left:2px;\r\n    right:2px;\r\n    height:5px;\r\n    background:linear-gradient(180deg,#908070,#68604e,#504838);\r\n    border-top:1px solid rgba(180,160,140,.35);\r\n    box-shadow:0 2px 3px rgba(0,0,0,.5);\r\n}\r\n.tw-lbl{\r\n    position:absolute;\r\n    top:54px;\r\n    left:-6px;\r\n    right:-6px;\r\n    text-align:center;\r\n    font:bold 10px/1 Georgia,serif;\r\n    color:#d4a840;\r\n    text-shadow:0 1px 3px rgba(0,0,0,1),0 0 8px rgba(0,0,0,.6);\r\n    white-space:nowrap;\r\n    pointer-events:none;\r\n    transition:color .2s;\r\n}\r\n.tw-badge{\r\n    margin-top:auto;\r\n    margin-bottom:12px;\r\n    width:42px;\r\n    height:28px;\r\n    background:rgba(18,10,4,.92);\r\n    border:1.5px solid #7a5a18;\r\n    border-radius:5px;\r\n    display:flex;\r\n    flex-direction:column;\r\n    align-items:center;\r\n    justify-content:center;\r\n    cursor:pointer;\r\n    pointer-events:auto;\r\n    transition:border-color .3s,box-shadow .3s;\r\n    flex-shrink:0;\r\n    box-shadow:0 2px 8px rgba(0,0,0,.6);\r\n}\r\n.tw-badge:hover{\r\n    border-color:#d4a840;\r\n    box-shadow:0 2px 14px rgba(200,160,64,.35);\r\n}\r\n.tw-badge-i{\r\n    font-size:12px;\r\n    line-height:1;\r\n}\r\n.tw-badge-t{\r\n    font:bold 5.5px/1 Georgia,serif;\r\n    color:#c8a040;\r\n    letter-spacing:.4px;\r\n    margin-top:1px;\r\n} \n\n/* ── adapters/silent-spy.css ──────────────────────────────── */\n/* src/ui/styles/adapters/silent-spy.css */\r\n#seed_spy_toggle {\r\n    position: fixed;\r\n    bottom: 80px;\r\n    right: 20px;\r\n    background: linear-gradient(135deg, var(--seed-info-deep) 0%, var(--seed-info) 100%);\r\n    color: #e0f2fe;\r\n    padding: 10px;\r\n    border-radius: 50%;\r\n    width: 25px;\r\n    height: 25px;\r\n    text-align: center;\r\n    line-height: 25px;\r\n    font-size: 18px;\r\n    cursor: pointer;\r\n    z-index: 999998;\r\n    box-shadow: 0 4px 12px rgba(30, 58, 138, 0.5), 0 0 20px rgba(59, 130, 246, 0.3);\r\n    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);\r\n    user-select: none;\r\n    border: 2px solid rgba(147, 197, 253, 0.3);\r\n}\r\n\r\n#seed_spy_toggle:hover {\r\n    background: linear-gradient(135deg, #1e40af 0%, var(--seed-info-lo) 100%);\r\n    transform: scale(1.15) rotate(360deg);\r\n    box-shadow: 0 6px 16px rgba(30, 58, 138, 0.6), 0 0 30px rgba(59, 130, 246, 0.5);\r\n}\r\n\r\n#seed_spy_toolbox {\r\n    position: fixed;\r\n    top: 100px;\r\n    right: 100px;\r\n    background: linear-gradient(135deg, var(--seed-bg) 0%, var(--seed-bg-2) 100%);\r\n    border: 2px solid var(--seed-info);\r\n    border-radius: 16px;\r\n    padding: 0;\r\n    z-index: 999999;\r\n    width: 450px;\r\n    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6), 0 0 40px rgba(59, 130, 246, 0.2);\r\n    font-family: var(--seed-font);\r\n    overflow: hidden;\r\n    backdrop-filter: blur(10px);\r\n}\r\n\r\n#seed_spy_toolbox .spy_header {\r\n    cursor: move;\r\n    background: linear-gradient(135deg, var(--seed-info-deep) 0%, var(--seed-info) 100%);\r\n    padding: 16px;\r\n    display: flex;\r\n    justify-content: space-between;\r\n    align-items: center;\r\n    border-bottom: 2px solid rgba(59, 130, 246, 0.3);\r\n    position: relative;\r\n    overflow: hidden;\r\n}\r\n\r\n#seed_spy_toolbox .spy_header::before {\r\n    content: '';\r\n    position: absolute;\r\n    top: -50%;\r\n    left: -50%;\r\n    width: 200%;\r\n    height: 200%;\r\n    background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%);\r\n    animation: spy_glow 3s ease-in-out infinite;\r\n}\r\n\r\n@keyframes spy_glow {\r\n\r\n    0%,\r\n    100% {\r\n        transform: translate(0, 0);\r\n        opacity: 0.3;\r\n    }\r\n\r\n    50% {\r\n        transform: translate(10%, 10%);\r\n        opacity: 0.6;\r\n    }\r\n}\r\n\r\n#seed_spy_toolbox .spy_title {\r\n    font-weight: 900;\r\n    font-size: 18px;\r\n    color: #e0f2fe;\r\n    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);\r\n    letter-spacing: 1px;\r\n    z-index: 1;\r\n    display: flex;\r\n    align-items: center;\r\n    gap: 10px;\r\n}\r\n\r\n#seed_spy_toolbox .spy_close {\r\n    cursor: pointer;\r\n    font-size: 24px;\r\n    color: #e0f2fe;\r\n    z-index: 1;\r\n    transition: all 0.2s;\r\n    width: 30px;\r\n    height: 30px;\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    border-radius: 50%;\r\n    background: rgba(255, 255, 255, 0.1);\r\n}\r\n\r\n#seed_spy_toolbox .spy_close:hover {\r\n    background: rgba(239, 68, 68, 0.3);\r\n    transform: rotate(90deg);\r\n}\r\n\r\n#seed_spy_toolbox .spy_content {\r\n    padding: 20px;\r\n}\r\n\r\n#seed_spy_toolbox .spy_hint {\r\n    font-size: 13px;\r\n    color: #93c5fd;\r\n    margin-bottom: 16px;\r\n    padding: 12px;\r\n    background: rgba(59, 130, 246, 0.1);\r\n    border-left: 3px solid var(--seed-info);\r\n    border-radius: 4px;\r\n}\r\n\r\n#seed_spy_toolbox .spy_section {\r\n    margin-bottom: 20px;\r\n}\r\n\r\n#seed_spy_toolbox .spy_section_title {\r\n    font-weight: 700;\r\n    color: #93c5fd;\r\n    margin-bottom: 10px;\r\n    font-size: 14px;\r\n    display: flex;\r\n    align-items: center;\r\n    gap: 8px;\r\n}\r\n\r\n#seed_spy_toolbox input[type=\"number\"] {\r\n    background: rgba(30, 58, 138, 0.2);\r\n    border: 1px solid var(--seed-info);\r\n    border-radius: 8px;\r\n    padding: 10px 12px;\r\n    width: 100%;\r\n    box-sizing: border-box;\r\n    color: #e0f2fe;\r\n    font-size: 14px;\r\n    transition: all 0.2s;\r\n}\r\n\r\n#seed_spy_toolbox input[type=\"number\"]:focus {\r\n    border-color: var(--seed-info-lo);\r\n    outline: none;\r\n    background: rgba(30, 58, 138, 0.3);\r\n    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);\r\n}\r\n\r\n#seed_spy_toolbox textarea {\r\n    background: rgba(30, 58, 138, 0.2);\r\n    border: 1px solid var(--seed-info);\r\n    border-radius: 8px;\r\n    padding: 12px;\r\n    color: #e0f2fe;\r\n    width: 100%;\r\n    box-sizing: border-box;\r\n    font-family: var(--seed-font-mono);\r\n    font-size: 13px;\r\n    resize: vertical;\r\n    transition: all 0.2s;\r\n}\r\n\r\n#seed_spy_toolbox textarea:focus {\r\n    border-color: var(--seed-info-lo);\r\n    outline: none;\r\n    background: rgba(30, 58, 138, 0.3);\r\n    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);\r\n}\r\n\r\n#seed_spy_toolbox textarea::placeholder {\r\n    color: #64748b;\r\n}\r\n\r\n#seed_spy_toolbox button {\r\n    border-radius: 8px;\r\n    font-weight: 700;\r\n    transition: all 0.2s;\r\n    cursor: pointer;\r\n    border: 1px solid;\r\n    padding: 12px 16px;\r\n    font-size: 14px;\r\n    text-transform: uppercase;\r\n    letter-spacing: 0.5px;\r\n}\r\n\r\n#seed_spy_toolbox button:hover:not(:disabled) {\r\n    transform: translateY(-2px);\r\n    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);\r\n}\r\n\r\n#seed_spy_toolbox button:disabled {\r\n    opacity: 0.5;\r\n    cursor: not-allowed;\r\n}\r\n\r\n.spy_progress_container {\r\n    background: rgba(30, 58, 138, 0.2);\r\n    border-radius: 12px;\r\n    padding: 16px;\r\n    margin-bottom: 20px;\r\n    border: 1px solid rgba(59, 130, 246, 0.3);\r\n}\r\n\r\n.spy_progress_text {\r\n    font-size: 13px;\r\n    color: #93c5fd;\r\n    margin-bottom: 8px;\r\n    text-align: center;\r\n    font-weight: 600;\r\n}\r\n\r\n.spy_progress_bar_outer {\r\n    background: rgba(15, 23, 42, 0.5);\r\n    border-radius: 999px;\r\n    height: 8px;\r\n    overflow: hidden;\r\n    position: relative;\r\n}\r\n\r\n#seed_spy_progress_bar {\r\n    width: 0%;\r\n    height: 100%;\r\n    background: linear-gradient(90deg, var(--seed-info) 0%, var(--seed-info-lo) 100%);\r\n    transition: width 0.3s ease;\r\n    position: relative;\r\n    overflow: hidden;\r\n}\r\n\r\n#seed_spy_progress_bar::after {\r\n    content: '';\r\n    position: absolute;\r\n    top: 0;\r\n    left: 0;\r\n    right: 0;\r\n    bottom: 0;\r\n    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);\r\n    animation: spy_shimmer 1.5s infinite;\r\n}\r\n\r\n@keyframes spy_shimmer {\r\n    0% {\r\n        transform: translateX(-100%);\r\n    }\r\n\r\n    100% {\r\n        transform: translateX(100%);\r\n    }\r\n}\r\n\r\n#seed_spy_status {\r\n    margin-bottom: 16px;\r\n    text-align: center;\r\n    font-style: italic;\r\n    min-height: 20px;\r\n    font-size: 13px;\r\n    color: #93c5fd;\r\n}\r\n\r\n.spy_button_container {\r\n    display: flex;\r\n    gap: 10px;\r\n}\r\n\r\n#seed_spy_start_btn {\r\n    background: linear-gradient(135deg, #1e40af 0%, var(--seed-info) 100%);\r\n    color: #e0f2fe;\r\n    border-color: var(--seed-info-lo);\r\n    flex: 1;\r\n}\r\n\r\n#seed_spy_start_btn:hover:not(:disabled) {\r\n    background: linear-gradient(135deg, var(--seed-info-deep) 0%, #2563eb 100%);\r\n}\r\n\r\n#seed_spy_pause_btn {\r\n    background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);\r\n    color: #78350f;\r\n    border-color: #fcd34d;\r\n    flex: 1;\r\n}\r\n\r\n#seed_spy_pause_btn:hover:not(:disabled) {\r\n    background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%);\r\n}\r\n\r\n#seed_spy_stop_btn {\r\n    background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);\r\n    color: #fef2f2;\r\n    border-color: #f87171;\r\n    flex: 1;\r\n}\r\n\r\n#seed_spy_stop_btn:hover:not(:disabled) {\r\n    background: linear-gradient(135deg, #b91c1c 0%, #dc2626 100%);\r\n}\r\n\r\n.spy_emoji {\r\n    font-size: 20px;\r\n    animation: spy_pulse 2s ease-in-out infinite;\r\n}\r\n\r\n@keyframes spy_pulse {\r\n\r\n    0%,\r\n    100% {\r\n        transform: scale(1);\r\n    }\r\n\r\n    50% {\r\n        transform: scale(1.1);\r\n    }\r\n}\r\n\r\n.spy_filter_row {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: 8px;\r\n    font-size: 13px;\r\n    color: #93c5fd;\r\n    margin-bottom: 8px;\r\n}\r\n\r\n.spy_filter_row input {\r\n    width: 80px;\r\n}\r\n\r\n#seed_spy_filter_label {\r\n    font-size: 12px;\r\n    opacity: 0.85;\r\n    white-space: nowrap;\r\n}\r\n\r\n#seed_spy_toolbox.capture-glow {\r\n    box-shadow: 0 0 20px #22c55e, 0 20px 60px rgba(0, 0, 0, 0.6);\r\n}\r\n\r\n#seed_spy_toolbox.capture-glow-red {\r\n    box-shadow: 0 0 18px #ff4444, 0 20px 60px rgba(0, 0, 0, 0.6);\r\n}\r\n\r\n.spy_burst_row {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: 10px;\r\n    font-size: 13px;\r\n    color: #93c5fd;\r\n    margin-bottom: 12px;\r\n}\r\n\r\n.spy_burst_row input[type=\"number\"] {\r\n    width: 70px;\r\n}\r\n\r\n.spy_burst_row input[type=\"checkbox\"] {\r\n    width: auto;\r\n    margin: 0;\r\n}\n\n/* ── adapters/attack-planner.css ──────────────────────────── */\n/* src/ui/styles/adapters/attack-planner.css */\r\n\r\n#seed_ap2_panel.seed-ap-visible {\r\n    display: flex;\r\n    flex-direction: column;\r\n}\r\n\r\n#seed_ap2_panel {\r\n    position: fixed;\r\n    z-index: var(--seed-z-panel);\r\n    display: none;\r\n    min-width: 320px;\r\n    min-height: 220px;\r\n    width: 430px;\r\n    height: 520px;\r\n    resize: both;\r\n    overflow: hidden;\r\n    background: var(--seed-surface);\r\n    border: 1px solid var(--seed-border-4);\r\n    border-radius: var(--seed-r-lg);\r\n    box-shadow: var(--seed-shadow-xl);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-base);\r\n    color: var(--seed-text-2);\r\n}\r\n\r\n#seed_ap2_panel * {\r\n    box-sizing: border-box;\r\n}\r\n\r\n.ap2-hdr {\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: space-between;\r\n    gap: var(--seed-s);\r\n    padding: var(--seed-s) var(--seed-s-md);\r\n    background: linear-gradient(180deg, var(--seed-bg-3), var(--seed-bg-2));\r\n    border-bottom: 1px solid var(--seed-border-2);\r\n    cursor: move;\r\n    user-select: none;\r\n    flex-shrink: 0;\r\n}\r\n\r\n.ap2-title {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-md);\r\n    font-weight: var(--seed-fw-semibold);\r\n    color: var(--seed-text);\r\n}\r\n\r\n.ap2-close {\r\n    cursor: pointer;\r\n    font-size: 16px;\r\n    color: var(--seed-text-mute);\r\n    padding: 0 var(--seed-s-xs);\r\n    line-height: 1;\r\n    transition: color var(--seed-t-fast);\r\n}\r\n\r\n.ap2-close:hover {\r\n    color: var(--seed-err-lo);\r\n}\r\n\r\n.ap2-tabs {\r\n    display: flex;\r\n    border-bottom: 1px solid var(--seed-border-2);\r\n    flex-shrink: 0;\r\n    background: var(--seed-bg-2);\r\n    padding: 0 var(--seed-s-sm);\r\n    gap: 2px;\r\n}\r\n\r\n.ap2-tab {\r\n    flex: 1;\r\n    padding: 9px 0;\r\n    text-align: center;\r\n    cursor: pointer;\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n    letter-spacing: 0.05em;\r\n    text-transform: uppercase;\r\n    color: var(--seed-text-dim);\r\n    border-bottom: 2px solid transparent;\r\n    transition: all var(--seed-t-fast);\r\n    user-select: none;\r\n}\r\n\r\n.ap2-tab:hover {\r\n    color: var(--seed-text);\r\n    background: var(--seed-bg-hover);\r\n}\r\n\r\n.ap2-tab.active {\r\n    color: var(--seed-accent-lo);\r\n    border-bottom-color: var(--seed-accent);\r\n    background: var(--seed-accent-bg);\r\n}\r\n\r\n.ap2-body {\r\n    display: flex;\r\n    flex-direction: column;\r\n    height: calc(100% - 68px);\r\n    overflow: hidden;\r\n}\r\n\r\n.ap2-pane {\r\n    display: none;\r\n    flex: 1;\r\n    overflow-y: auto;\r\n    overflow-x: hidden;\r\n    padding: var(--seed-s-md);\r\n}\r\n\r\n.ap2-pane.active {\r\n    display: flex;\r\n    flex-direction: column;\r\n}\r\n\r\n.ap2-pane::-webkit-scrollbar {\r\n    width: 6px;\r\n}\r\n\r\n.ap2-pane::-webkit-scrollbar-track {\r\n    background: transparent;\r\n}\r\n\r\n.ap2-pane::-webkit-scrollbar-thumb {\r\n    background: var(--seed-border-3);\r\n    border-radius: 3px;\r\n}\r\n\r\n.ap2-lbl {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-xs);\r\n    font-weight: var(--seed-fw-semibold);\r\n    color: var(--seed-text-mute);\r\n    text-transform: uppercase;\r\n    letter-spacing: 0.05em;\r\n    min-width: 56px;\r\n    flex-shrink: 0;\r\n}\r\n\r\n.ap2-row {\r\n    display: flex;\r\n    gap: var(--seed-s-sm);\r\n    align-items: center;\r\n    margin-bottom: var(--seed-s-sm);\r\n}\r\n\r\n.ap2-input,\r\n.ap2-select,\r\n.ap2-ta {\r\n    background: var(--seed-bg-input);\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: var(--seed-r-sm);\r\n    color: var(--seed-text);\r\n    font-family: var(--seed-font);\r\n    padding: 6px 9px;\r\n    font-size: var(--seed-fs-md);\r\n    outline: none;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.ap2-input:focus,\r\n.ap2-select:focus,\r\n.ap2-ta:focus {\r\n    border-color: var(--seed-accent);\r\n    box-shadow: 0 0 0 3px var(--seed-accent-glow);\r\n}\r\n\r\n.ap2-ta {\r\n    width: 100%;\r\n    min-height: 120px;\r\n    resize: vertical;\r\n    font-family: var(--seed-font-mono);\r\n    font-size: var(--seed-fs-base);\r\n}\r\n\r\n.ap2-btn {\r\n    cursor: pointer;\r\n    border: 1px solid var(--seed-border-4);\r\n    border-radius: var(--seed-r-sm);\r\n    background: var(--seed-bg-button);\r\n    color: var(--seed-text-2);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n    padding: 7px 12px;\r\n    letter-spacing: 0.02em;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.ap2-btn:hover {\r\n    background: var(--seed-bg-button-h);\r\n    border-color: var(--seed-accent);\r\n    color: var(--seed-text);\r\n}\r\n\r\n.ap2-btn:disabled {\r\n    opacity: 0.4;\r\n    cursor: not-allowed;\r\n}\r\n\r\n.ap2-btn.primary {\r\n    background: var(--seed-accent-bg-2);\r\n    border-color: var(--seed-accent-brd);\r\n    color: var(--seed-accent-lo);\r\n}\r\n\r\n.ap2-btn.primary:hover {\r\n    background: var(--seed-accent-bg-2);\r\n    border-color: var(--seed-accent);\r\n    color: #ffffff;\r\n    box-shadow: 0 0 0 3px var(--seed-accent-glow);\r\n}\r\n\r\n.ap2-btn.danger {\r\n    background: var(--seed-err-bg);\r\n    border-color: var(--seed-err-brd);\r\n    color: var(--seed-err-lo);\r\n}\r\n\r\n.ap2-btn.danger:hover {\r\n    background: var(--seed-err-bg-2);\r\n    border-color: var(--seed-err);\r\n    color: #fef2f2;\r\n}\r\n\r\n.ap2-units {\r\n    display: grid;\r\n    grid-template-columns: repeat(6, 1fr);\r\n    gap: var(--seed-s-xs);\r\n    margin: var(--seed-s-sm) 0;\r\n}\r\n\r\n.ap2-unit-cell {\r\n    display: flex;\r\n    flex-direction: column;\r\n    align-items: center;\r\n    gap: 2px;\r\n    background: var(--seed-bg-2);\r\n    border: 1px solid var(--seed-border);\r\n    border-radius: var(--seed-r-sm);\r\n    padding: var(--seed-s-xs);\r\n}\r\n\r\n.ap2-unit-cell .ap2-ulbl {\r\n    font-family: var(--seed-font);\r\n    font-size: 9px;\r\n    font-weight: var(--seed-fw-semibold);\r\n    color: var(--seed-text-mute);\r\n    text-transform: uppercase;\r\n    letter-spacing: 0.02em;\r\n    text-align: center;\r\n    line-height: 1.1;\r\n}\r\n\r\n.ap2-unit-cell .ap2-input {\r\n    width: 100%;\r\n    text-align: center;\r\n    padding: 3px;\r\n    font-size: var(--seed-fs-base);\r\n    min-width: 0;\r\n}\r\n\r\n.ap2-arrival {\r\n    display: flex;\r\n    gap: var(--seed-s-xs);\r\n    align-items: center;\r\n    flex-wrap: wrap;\r\n}\r\n\r\n.ap2-arrival .ap2-input {\r\n    width: 36px;\r\n    text-align: center;\r\n    padding: 4px;\r\n}\r\n\r\n.ap2-arrival .ap2-input.yr {\r\n    width: 50px;\r\n}\r\n\r\n.ap2-arrival span {\r\n    color: var(--seed-text-mute);\r\n    font-size: var(--seed-fs-md);\r\n    font-weight: var(--seed-fw-semibold);\r\n}\r\n\r\n.ap2-progress {\r\n    height: 6px;\r\n    background: var(--seed-bg-input);\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: var(--seed-r-sm);\r\n    margin: var(--seed-s-sm) 0;\r\n    overflow: hidden;\r\n}\r\n\r\n.ap2-progress-bar {\r\n    height: 100%;\r\n    width: 0%;\r\n    background: linear-gradient(90deg, var(--seed-accent), var(--seed-accent-lo));\r\n    transition: width 0.3s ease;\r\n}\r\n\r\n.ap2-slider-row {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s-sm);\r\n    margin-bottom: var(--seed-s-sm);\r\n}\r\n\r\n.ap2-slider-row .ap2-lbl {\r\n    min-width: 68px;\r\n    font-size: var(--seed-fs-xs);\r\n}\r\n\r\n.ap2-slider-row input[type=range] {\r\n    flex: 1;\r\n    cursor: pointer;\r\n    accent-color: var(--seed-accent);\r\n    height: 16px;\r\n}\r\n\r\n.ap2-slider-val {\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-bold);\r\n    font-family: var(--seed-font-mono);\r\n    min-width: 48px;\r\n    text-align: right;\r\n    color: var(--seed-accent-lo);\r\n}\r\n\r\n#seed_ap2_log {\r\n    flex: 1;\r\n    overflow-y: auto;\r\n    font-family: var(--seed-font-mono);\r\n    font-size: var(--seed-fs-sm);\r\n    line-height: 1.4;\r\n    min-height: 0;\r\n    background: var(--seed-log-bg);\r\n    border-radius: var(--seed-r-sm);\r\n    padding: var(--seed-s-sm);\r\n}\r\n\r\n#seed_ap2_log .log-line {\r\n    padding: 3px 0;\r\n    border-bottom: 1px solid var(--seed-log-bg-2);\r\n    color: var(--seed-log-text);\r\n}\r\n\r\n#seed_ap2_log .log-ts {\r\n    opacity: 0.4;\r\n    font-size: 10px;\r\n    margin-right: 5px;\r\n    color: var(--seed-log-ts-2);\r\n}\r\n\r\n#seed_ap2_log .log-err {\r\n    color: var(--seed-err);\r\n}\r\n\r\n.ap2-hl-row {\r\n    display: flex;\r\n    gap: var(--seed-s-xs);\r\n    align-items: center;\r\n    margin-bottom: var(--seed-s-xs);\r\n}\r\n\r\n.ap2-swatch {\r\n    width: 20px;\r\n    height: 20px;\r\n    border-radius: var(--seed-r-xs);\r\n    cursor: pointer;\r\n    flex-shrink: 0;\r\n    border: 2px solid var(--seed-border-3);\r\n    transition: border-color var(--seed-t-fast);\r\n}\r\n\r\n.ap2-swatch:hover,\r\n.ap2-swatch.sel {\r\n    border-color: var(--seed-text);\r\n}\r\n\r\n.ap2-hl-del {\r\n    cursor: pointer;\r\n    color: var(--seed-err);\r\n    font-size: 14px;\r\n    font-weight: var(--seed-fw-bold);\r\n    padding: 0 3px;\r\n}\r\n\r\n.ap2-hl-del:hover {\r\n    color: var(--seed-err-lo);\r\n}\r\n\r\n.ap2-palette {\r\n    display: flex;\r\n    gap: 3px;\r\n    flex-wrap: wrap;\r\n    margin: var(--seed-s-xs) 0;\r\n}\r\n\r\n.ap2-multibox {\r\n    border: 1px solid var(--seed-border-3);\r\n    background: var(--seed-bg-input);\r\n    border-radius: var(--seed-r-sm);\r\n    padding: var(--seed-s-sm);\r\n    max-height: 200px;\r\n    overflow: auto;\r\n    display: none;\r\n    margin-bottom: var(--seed-s-sm);\r\n}\r\n\r\n.ap2-multibox label {\r\n    display: flex;\r\n    gap: var(--seed-s-xs);\r\n    align-items: center;\r\n    font-size: var(--seed-fs-base);\r\n    padding: 3px 0;\r\n    cursor: pointer;\r\n    color: var(--seed-text-2);\r\n}\r\n\r\n.ap2-status {\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n    margin-top: var(--seed-s-xs);\r\n    min-height: 16px;\r\n    color: var(--seed-text-dim);\r\n}\r\n\r\n.ap2-status.err {\r\n    color: var(--seed-err);\r\n}\r\n\r\n.ap2-status.ok {\r\n    color: var(--seed-ok);\r\n}\r\n\r\n.ap2-empty {\r\n    color: var(--seed-text-mute);\r\n    font-style: italic;\r\n    font-size: var(--seed-fs-base);\r\n    padding: var(--seed-s-xs) 0;\r\n}\r\n\r\n.ap2-hint {\r\n    font-size: var(--seed-fs-sm);\r\n    color: var(--seed-text-mute);\r\n    margin-top: var(--seed-s-xs);\r\n    font-style: italic;\r\n}\r\n\r\n.ap2-autoref {\r\n    padding: 7px 12px;\r\n    text-align: center;\r\n    border-radius: var(--seed-r-sm);\r\n    cursor: pointer;\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n    text-transform: uppercase;\r\n    letter-spacing: 0.04em;\r\n    border: 1px solid var(--seed-border-4);\r\n    background: var(--seed-bg-button);\r\n    color: var(--seed-text-dim);\r\n    transition: all var(--seed-t-fast);\r\n    margin-bottom: var(--seed-s-sm);\r\n}\r\n\r\n.ap2-autoref.on {\r\n    border-color: var(--seed-ok-brd);\r\n    color: var(--seed-ok);\r\n    background: var(--seed-ok-bg);\r\n}\r\n\r\n.ap2-cleaner-info {\r\n    font-size: var(--seed-fs-md);\r\n    color: var(--seed-text-2);\r\n    line-height: 1.5;\r\n    margin-bottom: var(--seed-s-sm);\r\n}\r\n\r\n.ap2-cleaner-count {\r\n    font-size: var(--seed-fs-xl);\r\n    font-weight: var(--seed-fw-bold);\r\n    color: var(--seed-accent-lo);\r\n    margin: var(--seed-s-sm) 0;\r\n}\r\n\r\n/* Layout helpers */\r\n.ap2-count {\r\n    font-size: var(--seed-fs-xs);\r\n    opacity: 0.6;\r\n}\r\n\r\n.ap2-lbl.is-tiny {\r\n    min-width: 10px;\r\n}\r\n\r\n.ap2-input.is-coord {\r\n    width: 50px;\r\n}\r\n\r\n.ap2-input.is-num-sm {\r\n    width: 50px;\r\n}\r\n\r\n.ap2-input.is-hl-new {\r\n    width: 70px;\r\n}\r\n\r\n.ap2-input.is-hl-row {\r\n    width: 60px;\r\n    font-size: var(--seed-fs-xs);\r\n}\r\n\r\n.ap2-btn.is-tiny {\r\n    font-size: var(--seed-fs-xs);\r\n}\r\n\r\n.ap2-btn.is-right {\r\n    margin-left: auto;\r\n}\r\n\r\n.ap2-btn.is-full-lg {\r\n    width: 100%;\r\n    padding: var(--seed-s-sm);\r\n}\r\n\r\n.ap2-select.is-full {\r\n    width: 100%;\r\n    margin-bottom: 3px;\r\n}\r\n\r\n.ap2-select.is-md {\r\n    min-width: 80px;\r\n}\r\n\r\n.ap2-row.is-top {\r\n    align-items: flex-start;\r\n}\r\n\r\n.ap2-row.is-actions {\r\n    gap: 4px;\r\n    margin-top: 4px;\r\n}\r\n\r\n.ap2-row.is-tight {\r\n    margin-bottom: 6px;\r\n}\r\n\r\n.ap2-row.is-mt-sm {\r\n    margin-top: 4px;\r\n}\r\n\r\n.ap2-row.is-mt-xs {\r\n    margin-top: 3px;\r\n}\r\n\r\n.ap2-radio-label {\r\n    font-size: var(--seed-fs-xs);\r\n    cursor: pointer;\r\n    display: inline-flex;\r\n    align-items: center;\r\n    color: var(--seed-text-dim);\r\n}\r\n\r\n.ap2-kata-wrap {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: 4px;\r\n    border-left: 1px solid var(--seed-border-2);\r\n    padding-left: 6px;\r\n    margin-left: 2px;\r\n}\r\n\r\n.ap2-kata-label {\r\n    cursor: pointer;\r\n    display: flex;\r\n    align-items: center;\r\n}\r\n\r\n.ap2-kata-check {\r\n    margin: 0 4px 0 0;\r\n}\r\n\r\n.ap2-select.is-disabled {\r\n    opacity: 0.4;\r\n    pointer-events: none;\r\n}\r\n\r\n.ap2-progtxt {\r\n    font-size: var(--seed-fs-xs);\r\n    font-weight: var(--seed-fw-bold);\r\n    color: var(--seed-text-mute);\r\n}\r\n\r\n.ap2-log-wrap {\r\n    margin-top: 4px;\r\n}\r\n\r\n.ap2-status.is-mt-md {\r\n    margin-top: 8px;\r\n}\n\n/* ── adapters/battle-mode.css ─────────────────────────────── */\n/* src/ui/styles/adapters/battle-mode.css */\r\n\r\n#seed-bm-panel {\r\n    position: fixed;\r\n    z-index: var(--seed-z-panel);\r\n    display: none;\r\n    width: 380px;\r\n    min-height: 180px;\r\n    background: var(--seed-surface);\r\n    border: 1px solid var(--seed-border-4);\r\n    border-radius: var(--seed-r-lg);\r\n    box-shadow: var(--seed-shadow-xl);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-base);\r\n    color: var(--seed-text-2);\r\n    right: 60px;\r\n    top: 100px;\r\n}\r\n\r\n#seed-bm-panel * {\r\n    box-sizing: border-box;\r\n}\r\n\r\n.bm-row.is-actions {\r\n    gap: var(--seed-s-sm);\r\n}\r\n\r\n.bm-hdr {\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: space-between;\r\n    gap: var(--seed-s);\r\n    padding: var(--seed-s) var(--seed-s-md);\r\n    background: linear-gradient(180deg, var(--seed-danger-deep), var(--seed-danger));\r\n    border-bottom: 1px solid var(--seed-border-2);\r\n    cursor: move;\r\n    user-select: none;\r\n}\r\n\r\n.bm-title {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-md);\r\n    font-weight: var(--seed-fw-semibold);\r\n    letter-spacing: 0.02em;\r\n    color: var(--seed-text);\r\n    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);\r\n}\r\n\r\n.bm-close {\r\n    cursor: pointer;\r\n    font-size: 16px;\r\n    color: rgba(255, 255, 255, 0.75);\r\n    padding: 0 var(--seed-s-xs);\r\n    transition: color var(--seed-t-fast);\r\n}\r\n\r\n.bm-close:hover {\r\n    color: var(--seed-text);\r\n}\r\n\r\n.bm-body {\r\n    padding: var(--seed-s-md);\r\n}\r\n\r\n.bm-row {\r\n    display: flex;\r\n    gap: var(--seed-s-sm);\r\n    align-items: center;\r\n    margin-bottom: var(--seed-s-sm);\r\n}\r\n\r\n.bm-lbl {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n    color: var(--seed-text-mute);\r\n    text-transform: uppercase;\r\n    letter-spacing: 0.05em;\r\n    min-width: 56px;\r\n}\r\n\r\n.bm-input {\r\n    background: var(--seed-bg-input);\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: var(--seed-r-sm);\r\n    color: var(--seed-text);\r\n    font-family: var(--seed-font);\r\n    padding: 7px 10px;\r\n    font-size: var(--seed-fs-md);\r\n    flex: 1;\r\n    outline: none;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.bm-input:focus {\r\n    border-color: var(--seed-accent);\r\n    box-shadow: 0 0 0 3px var(--seed-accent-glow);\r\n}\r\n\r\n.bm-btn {\r\n    cursor: pointer;\r\n    border: 1px solid var(--seed-border-4);\r\n    border-radius: var(--seed-r-sm);\r\n    background: var(--seed-bg-button);\r\n    color: var(--seed-text-2);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n    padding: 8px 14px;\r\n    text-transform: uppercase;\r\n    letter-spacing: 0.03em;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.bm-btn:hover {\r\n    background: var(--seed-bg-button-h);\r\n    border-color: var(--seed-accent);\r\n    color: var(--seed-text);\r\n}\r\n\r\n.bm-btn:disabled {\r\n    opacity: 0.4;\r\n    cursor: not-allowed;\r\n}\r\n\r\n.bm-btn.danger {\r\n    background: var(--seed-danger-bg);\r\n    border-color: var(--seed-danger-brd);\r\n    color: var(--seed-err-lo);\r\n}\r\n\r\n.bm-btn.danger:hover {\r\n    background: var(--seed-danger-bg-2);\r\n    border-color: var(--seed-danger-lo);\r\n    color: #fef2f2;\r\n}\r\n\r\n.bm-btn.armed {\r\n    background: var(--seed-ok-bg);\r\n    border-color: var(--seed-ok-brd);\r\n    color: var(--seed-ok);\r\n}\r\n\r\n.bm-btn.armed:hover {\r\n    background: var(--seed-ok-bg-2);\r\n    border-color: var(--seed-ok);\r\n    color: var(--seed-ok-lo);\r\n}\r\n\r\n.bm-toggle-wrap {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s);\r\n    margin-bottom: var(--seed-s-sm);\r\n    padding: var(--seed-s-sm);\r\n    border-radius: var(--seed-r-sm);\r\n    border: 1px solid var(--seed-border-2);\r\n}\r\n\r\n.bm-toggle-wrap.on {\r\n    background: var(--seed-danger-bg);\r\n    border-color: var(--seed-danger-brd);\r\n}\r\n\r\n.bm-toggle-wrap.off {\r\n    background: var(--seed-ok-bg);\r\n    border-color: var(--seed-ok-brd);\r\n}\r\n\r\n.bm-toggle-label {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-md);\r\n    font-weight: var(--seed-fw-semibold);\r\n    flex: 1;\r\n}\r\n\r\n.bm-toggle-label.on {\r\n    color: var(--seed-err-lo);\r\n}\r\n\r\n.bm-toggle-label.off {\r\n    color: var(--seed-ok);\r\n}\r\n\r\n.bm-progress {\r\n    height: 6px;\r\n    background: var(--seed-bg-input);\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: var(--seed-r-sm);\r\n    margin: var(--seed-s-sm) 0;\r\n    overflow: hidden;\r\n}\r\n\r\n.bm-progress-bar {\r\n    height: 100%;\r\n    width: 0%;\r\n    background: linear-gradient(90deg, var(--seed-danger-deep), var(--seed-danger-lo));\r\n    transition: width 0.3s ease;\r\n}\r\n\r\n.bm-status {\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n    margin-top: var(--seed-s-xs);\r\n    min-height: 16px;\r\n    color: var(--seed-text-dim);\r\n}\r\n\r\n.bm-status.err {\r\n    color: var(--seed-err);\r\n}\r\n\r\n.bm-log {\r\n    max-height: 100px;\r\n    overflow-y: auto;\r\n    font-family: var(--seed-font-mono);\r\n    font-size: var(--seed-fs-xs);\r\n    margin-top: var(--seed-s-sm);\r\n    color: var(--seed-log-text);\r\n    line-height: 1.4;\r\n    background: var(--seed-log-bg);\r\n    border-radius: var(--seed-r-sm);\r\n    padding: var(--seed-s-sm);\r\n}\r\n\r\n.bm-log-line {\r\n    padding: 2px 0;\r\n    border-bottom: 1px solid var(--seed-log-bg-2);\r\n}\r\n\r\n.bm-hint {\r\n    font-size: var(--seed-fs-sm);\r\n    color: var(--seed-text-mute);\r\n    margin-top: var(--seed-s-sm);\r\n    font-style: italic;\r\n    line-height: 1.4;\r\n}\n\n/* ── adapters/auto-rename-attacks.css ─────────────────────── */\n/* src/ui/styles/adapters/auto-rename-attacks.css */\r\n\r\n#ara_panel {\r\n    position: fixed;\r\n    left: 58px;\r\n    top: 165px;\r\n    z-index: var(--seed-z-panel);\r\n    width: 380px;\r\n    background: var(--seed-surface);\r\n    border: 1px solid var(--seed-border-4);\r\n    border-radius: var(--seed-r-lg);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-base);\r\n    color: var(--seed-text-2);\r\n    box-shadow: var(--seed-shadow-lg);\r\n    display: none;\r\n}\r\n\r\n.ara-bar {\r\n    background: linear-gradient(180deg, var(--seed-bg-3), var(--seed-bg-2));\r\n    padding: var(--seed-s) var(--seed-s-md);\r\n    border-radius: var(--seed-r-lg) var(--seed-r-lg) 0 0;\r\n    border-bottom: 1px solid var(--seed-border-2);\r\n    cursor: move;\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: space-between;\r\n    user-select: none;\r\n    font-weight: var(--seed-fw-semibold);\r\n    font-size: var(--seed-fs-md);\r\n    color: var(--seed-text);\r\n}\r\n\r\n.ara-x {\r\n    cursor: pointer;\r\n    font-size: 16px;\r\n    line-height: 1;\r\n    padding: 0 4px;\r\n    color: var(--seed-text-mute);\r\n    transition: color var(--seed-t-fast);\r\n}\r\n\r\n.ara-x:hover {\r\n    color: var(--seed-err-lo);\r\n}\r\n\r\n.ara-body {\r\n    padding: var(--seed-s-md);\r\n}\r\n\r\n.ara-info {\r\n    font-size: var(--seed-fs-sm);\r\n    color: var(--seed-text-dim);\r\n    margin-bottom: var(--seed-s-sm);\r\n    padding: var(--seed-s-sm);\r\n    background: var(--seed-info-bg);\r\n    border-left: 3px solid var(--seed-info);\r\n    border-radius: var(--seed-r-sm);\r\n    line-height: 1.5;\r\n}\r\n\r\n.ara-msg {\r\n    font-size: var(--seed-fs-sm);\r\n    color: var(--seed-text-dim);\r\n    margin-bottom: var(--seed-s-sm);\r\n    padding: var(--seed-s-sm);\r\n    background: var(--seed-log-bg-2);\r\n    border-radius: var(--seed-r-sm);\r\n    min-height: 16px;\r\n    line-height: 1.4;\r\n    word-break: break-word;\r\n    font-family: var(--seed-font-mono);\r\n}\r\n\r\n.ara-btns {\r\n    display: flex;\r\n    gap: 6px;\r\n    margin-bottom: var(--seed-s-sm);\r\n    flex-wrap: wrap;\r\n}\r\n\r\n.ara-b {\r\n    padding: 7px 12px;\r\n    border-radius: var(--seed-r-sm);\r\n    cursor: pointer;\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n    user-select: none;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.ara-bg {\r\n    background: var(--seed-ok-bg);\r\n    border: 1px solid var(--seed-ok-brd);\r\n    color: var(--seed-ok);\r\n}\r\n\r\n.ara-bg:hover {\r\n    background: var(--seed-ok-bg-2);\r\n    border-color: var(--seed-ok);\r\n    color: var(--seed-ok-lo);\r\n}\r\n\r\n.ara-by {\r\n    background: var(--seed-warn-bg);\r\n    border: 1px solid var(--seed-warn-brd);\r\n    color: var(--seed-warn);\r\n}\r\n\r\n.ara-by:hover {\r\n    background: var(--seed-warn-bg-2);\r\n    border-color: var(--seed-warn);\r\n    color: var(--seed-warn-lo);\r\n}\r\n\r\n.ara-br {\r\n    background: var(--seed-info-bg);\r\n    border: 1px solid var(--seed-info-brd);\r\n    color: var(--seed-info-lo);\r\n}\r\n\r\n.ara-br:hover {\r\n    background: var(--seed-info-bg-2);\r\n    border-color: var(--seed-info);\r\n    color: #ffffff;\r\n}\r\n\r\n.ara-bw {\r\n    background: var(--seed-err-bg);\r\n    border: 1px solid var(--seed-err-brd);\r\n    color: var(--seed-err-lo);\r\n}\r\n\r\n.ara-bw:hover {\r\n    background: var(--seed-err-bg-2);\r\n    border-color: var(--seed-err);\r\n    color: #fef2f2;\r\n}\r\n\r\n.ara-log-label {\r\n    font-size: var(--seed-fs-xs);\r\n    color: var(--seed-text-mute);\r\n    margin-bottom: var(--seed-s-xs);\r\n    text-transform: uppercase;\r\n    letter-spacing: 0.05em;\r\n    font-weight: var(--seed-fw-semibold);\r\n}\r\n\r\n.ara-log {\r\n    max-height: 160px;\r\n    overflow-y: auto;\r\n    background: var(--seed-log-bg);\r\n    border-radius: var(--seed-r-sm);\r\n    padding: var(--seed-s-sm);\r\n    font-family: var(--seed-font-mono);\r\n}\r\n\r\n.ara-lrow {\r\n    font-size: var(--seed-fs-xs);\r\n    color: var(--seed-log-text);\r\n    padding: 2px 0;\r\n    border-bottom: 1px solid var(--seed-log-bg-2);\r\n    line-height: 1.4;\r\n}\r\n\r\n.ara-lrow:last-child {\r\n    border-bottom: none;\r\n}\r\n\r\n.ara-lts {\r\n    color: var(--seed-log-ts-2);\r\n    margin-right: 5px;\r\n}\r\n\r\n.ara-empty-log {\r\n    color: var(--seed-text-mute);\r\n    text-align: left;\r\n    font-style: italic;\r\n}\n\n/* ── adapters/full-army-calc.css ──────────────────────────── */\n/* src/ui/styles/adapters/full-army-calc.css */\r\n\r\n#army-calculator-wrapper {\r\n    position: fixed;\r\n    top: 15px;\r\n    right: 25px;\r\n    z-index: 10000;\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    display: flex;\r\n    flex-direction: column;\r\n    align-items: flex-end;\r\n    pointer-events: none;\r\n}\r\n\r\n#army-points-calculator {\r\n    border: 1px solid var(--seed-border-4);\r\n    background: var(--seed-surface);\r\n    box-shadow: var(--seed-shadow-lg);\r\n    width: 260px;\r\n    border-radius: var(--seed-r-lg);\r\n    user-select: none;\r\n    pointer-events: auto;\r\n    display: flex;\r\n    flex-direction: column;\r\n    overflow: hidden;\r\n    color: var(--seed-text-2);\r\n}\r\n\r\n.ka-header-bar {\r\n    display: flex;\r\n    justify-content: space-between;\r\n    align-items: center;\r\n    background: linear-gradient(180deg, var(--seed-bg-3), var(--seed-bg-2));\r\n    border-bottom: 1px solid var(--seed-border-2);\r\n    padding: var(--seed-s-sm);\r\n    cursor: move;\r\n}\r\n\r\n.ka-header-bar:hover {\r\n    background: linear-gradient(180deg, var(--seed-bg-hover), var(--seed-bg-2));\r\n}\r\n\r\n.ka-title {\r\n    font-weight: var(--seed-fw-bold);\r\n    color: var(--seed-text);\r\n    letter-spacing: 0.06em;\r\n    flex: 1;\r\n    text-align: center;\r\n    pointer-events: none;\r\n    font-size: var(--seed-fs-sm);\r\n    text-transform: uppercase;\r\n}\r\n\r\n.ka-btn {\r\n    background: var(--seed-bg-button);\r\n    color: var(--seed-text-2);\r\n    border: 1px solid var(--seed-border-4);\r\n    padding: 3px 10px;\r\n    cursor: pointer;\r\n    font-family: var(--seed-font);\r\n    font-weight: var(--seed-fw-semibold);\r\n    font-size: var(--seed-fs-xs);\r\n    border-radius: var(--seed-r-sm);\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.ka-btn:hover {\r\n    background: var(--seed-bg-button-h);\r\n    border-color: var(--seed-accent);\r\n    color: var(--seed-text);\r\n}\r\n\r\n.ka-btn-reset:hover {\r\n    background: var(--seed-err-bg);\r\n    border-color: var(--seed-err);\r\n    color: var(--seed-err-lo);\r\n}\r\n\r\n.ka-btn-close:hover {\r\n    background: var(--seed-bg-button-h);\r\n    border-color: var(--seed-accent);\r\n    color: var(--seed-text);\r\n}\r\n\r\n.acc-section {\r\n    border-bottom: 1px solid var(--seed-border-2);\r\n}\r\n\r\n.acc-section:last-child {\r\n    border-bottom: none;\r\n}\r\n\r\n.acc-header {\r\n    background: var(--seed-bg-2);\r\n    padding: 8px 12px;\r\n    cursor: pointer;\r\n    color: var(--seed-text-2);\r\n    font-weight: var(--seed-fw-semibold);\r\n    font-size: var(--seed-fs-sm);\r\n    display: flex;\r\n    align-items: center;\r\n    transition: background var(--seed-t-fast);\r\n}\r\n\r\n.acc-header:hover {\r\n    background: var(--seed-bg-hover);\r\n    color: var(--seed-text);\r\n}\r\n\r\n.acc-icon {\r\n    display: inline-block;\r\n    width: 15px;\r\n    font-size: 10px;\r\n    color: var(--seed-text-mute);\r\n}\r\n\r\n.acc-body {\r\n    background: var(--seed-bg);\r\n    padding: var(--seed-s-sm);\r\n    border-top: 1px solid var(--seed-border-2);\r\n}\r\n\r\n#army-points-calculator table {\r\n    width: 100%;\r\n    border-collapse: collapse;\r\n}\r\n\r\n#army-points-calculator th {\r\n    background: var(--seed-bg-2);\r\n    color: var(--seed-accent-lo);\r\n    padding: 4px;\r\n    border: 1px solid var(--seed-border-2);\r\n    font-weight: var(--seed-fw-semibold);\r\n    text-align: center;\r\n    font-size: var(--seed-fs-xs);\r\n    text-transform: uppercase;\r\n    letter-spacing: 0.04em;\r\n}\r\n\r\n#army-points-calculator td {\r\n    padding: 3px 4px;\r\n    border: 1px solid var(--seed-border-2);\r\n    color: var(--seed-text-2);\r\n    text-align: center;\r\n    font-size: var(--seed-fs-sm);\r\n}\r\n\r\n#army-points-calculator input[type=\"number\"] {\r\n    padding: 3px 4px;\r\n    text-align: right;\r\n    border: 1px solid var(--seed-border-3);\r\n    background: var(--seed-bg-input);\r\n    color: var(--seed-text);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    border-radius: var(--seed-r-xs);\r\n    box-sizing: border-box;\r\n    width: 65px;\r\n    outline: none;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n#army-points-calculator input[type=\"number\"]:focus {\r\n    border-color: var(--seed-accent);\r\n    box-shadow: 0 0 0 2px var(--seed-accent-glow);\r\n}\r\n\r\n.unit-icon-cell {\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    padding: 2px;\r\n    width: 24px;\r\n    background: var(--seed-bg-2);\r\n    border: none;\r\n    margin: 0 auto;\r\n}\r\n\r\n.unit-icon-cell img {\r\n    width: 16px;\r\n    height: 16px;\r\n}\r\n\r\n.total-row td {\r\n    font-weight: var(--seed-fw-bold);\r\n    background: var(--seed-bg-3);\r\n    color: var(--seed-accent-lo);\r\n    border-top: 2px solid var(--seed-accent-brd);\r\n}\r\n\r\n.custom-legend-box {\r\n    padding: var(--seed-s-sm);\r\n    border-top: 1px solid var(--seed-border-2);\r\n    background: var(--seed-bg-2);\r\n    font-weight: var(--seed-fw-semibold);\r\n}\r\n\r\n.legend-item {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s-xs);\r\n    margin-bottom: 3px;\r\n    font-size: var(--seed-fs-xs);\r\n    color: var(--seed-text-dim);\r\n}\r\n\r\n#dyn-copy-btn {\r\n    background: var(--seed-bg-button);\r\n    color: var(--seed-text-2);\r\n    border: 1px solid var(--seed-border-4);\r\n    padding: 2px 8px;\r\n    cursor: pointer;\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-xs);\r\n    font-weight: var(--seed-fw-semibold);\r\n    border-radius: var(--seed-r-sm);\r\n    margin-right: 5px;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n#dyn-copy-btn:hover {\r\n    background: var(--seed-bg-button-h);\r\n    border-color: var(--seed-accent);\r\n    color: var(--seed-text);\r\n}\r\n\r\n/* Layout helpers */\r\n#army-points-calculator th.col-icon {\r\n    width: 25px;\r\n}\r\n\r\n#army-points-calculator td.cell-left {\r\n    text-align: left;\r\n}\r\n\r\n#army-points-calculator td.cell-center {\r\n    text-align: center;\r\n}\r\n\r\n#army-points-calculator td.cell-right {\r\n    text-align: right;\r\n}\r\n\r\n#army-points-calculator th.cell-center {\r\n    text-align: center;\r\n}\r\n\r\n.dyn-controls-row {\r\n    display: flex;\r\n    align-items: center;\r\n    margin-bottom: var(--seed-s-xs);\r\n    gap: var(--seed-s-xs);\r\n}\r\n\r\n.dyn-wall-icon {\r\n    width: 16px;\r\n    height: 16px;\r\n}\r\n\r\n#dyn-wall-level {\r\n    background: var(--seed-bg-input);\r\n    color: var(--seed-text);\r\n    border: 1px solid var(--seed-border-3);\r\n    padding: 3px;\r\n    flex: 1;\r\n    border-radius: var(--seed-r-xs);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-xs);\r\n    outline: none;\r\n}\r\n\r\n.dyn-monument-label {\r\n    color: var(--seed-text-2);\r\n    font-size: var(--seed-fs-xs);\r\n}\r\n\r\n#dyn-monument-toggle {\r\n    vertical-align: middle;\r\n    width: auto;\r\n}\r\n\r\n.dyn-bonus-display {\r\n    text-align: center;\r\n    color: var(--seed-accent-lo);\r\n    font-size: var(--seed-fs-xs);\r\n    background: var(--seed-bg-2);\r\n    border: 1px solid var(--seed-border-2);\r\n    padding: 4px;\r\n    margin-bottom: var(--seed-s-xs);\r\n    border-radius: var(--seed-r-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n}\n\n/* ── adapters/attacks-flag-banner.css ─────────────────────── */\n/* src/ui/styles/adapters/attacks-flag-banner.css */\r\n\r\n#kes_attacks_wrapper {\r\n    margin: 0;\r\n}\r\n\r\n#kes_attacks_header_table,\r\n#kes_attacks_table {\r\n    width: 100%;\r\n    border-collapse: collapse;\r\n}\r\n\r\n#kes_attacks_header_table th,\r\n#kes_attacks_header_table td,\r\n#kes_attacks_table th,\r\n#kes_attacks_table td {\r\n    padding: 4px 8px;\r\n    font-size: 11px;\r\n    vertical-align: middle;\r\n}\r\n\r\n#kes_attacks_count {\r\n    font-size: 24px;\r\n    font-weight: bold;\r\n}\r\n\r\n.kes-filter-section {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: 6px;\r\n    flex-wrap: wrap;\r\n}\r\n\r\n.kes-filter-section input[type=\"text\"] {\r\n    width: 100px;\r\n    padding: 2px 6px;\r\n}\r\n\r\n.kes-filter-section label {\r\n    font-size: 11px;\r\n    cursor: pointer;\r\n}\r\n\r\n.kes-top-controls {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: 15px;\r\n    justify-content: flex-end;\r\n    flex-wrap: wrap;\r\n}\r\n\r\n.kes-top-controls label {\r\n    font-size: 11px;\r\n    cursor: pointer;\r\n    white-space: nowrap;\r\n}\r\n\r\n.kes-btn-small {\r\n    padding: 3px 10px;\r\n    font-size: 11px;\r\n    cursor: pointer;\r\n}\r\n\r\n.kes-unit-icon {\r\n    width: 18px;\r\n    height: 18px;\r\n    vertical-align: middle;\r\n    margin-right: 4px;\r\n}\r\n\r\n.kes-attack-link {\r\n    text-decoration: none;\r\n    font-weight: bold;\r\n    font-size: 11px;\r\n}\r\n\r\n.kes-attack-link:hover {\r\n    text-decoration: underline;\r\n}\r\n\r\ntr.kes-snob-row {\r\n    background: var(--seed-err-bg);\r\n}\r\n\r\ntr.kes-snob-row:hover {\r\n    background: var(--seed-err-bg-2);\r\n}\r\n\r\ntr.kes-swapped-row td {\r\n    box-shadow: inset 0 0 0 2px var(--seed-warn-3);\r\n}\r\n\r\ntr.kes-swapped-row td:first-child {\r\n    box-shadow: inset 2px 0 0 var(--seed-warn-3), inset 0 2px 0 var(--seed-warn-3), inset 0 -2px 0 var(--seed-warn-3);\r\n}\r\n\r\ntr.kes-swapped-row td:last-child {\r\n    box-shadow: inset -2px 0 0 var(--seed-warn-3), inset 0 2px 0 var(--seed-warn-3), inset 0 -2px 0 var(--seed-warn-3);\r\n}\r\n\r\n.kes-swap-warning {\r\n    display: inline-block;\r\n    margin-right: 3px;\r\n    color: var(--seed-warn-3);\r\n    font-weight: bold;\r\n    cursor: help;\r\n}\r\n\r\n.kes-time-green {\r\n    background-color: rgba(144, 238, 144, 0.5);\r\n}\r\n\r\n.kes-time-yellow {\r\n    background-color: rgba(255, 255, 150, 0.6);\r\n}\r\n\r\n.kes-time-red {\r\n    background-color: rgba(255, 160, 160, 0.6);\r\n}\r\n\r\n#kes_loading_indicator {\r\n    padding: 20px;\r\n    text-align: center;\r\n    font-size: 14px;\r\n    font-weight: bold;\r\n}\r\n\r\n#kes_attacks_hoverbox {\r\n    position: fixed;\r\n    top: 56px;\r\n    right: 10px;\r\n    z-index: 999999;\r\n    width: 360px;\r\n    max-width: 40vw;\r\n    background: var(--seed-bg-overlay);\r\n    color: #fff;\r\n    border: 1px solid rgba(255, 255, 255, 0.2);\r\n    border-radius: 8px;\r\n    padding: 10px 12px;\r\n    font: var(--seed-fs-sm)/1.4 var(--seed-font);\r\n    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);\r\n    display: none;\r\n    pointer-events: none;\r\n}\r\n\r\n#kes_attacks_hoverbox b {\r\n    font-weight: 900;\r\n}\r\n\r\n#kes_attacks_hoverbox .kes-dim {\r\n    opacity: 0.7;\r\n}\r\n\r\n#kes_attacks_hoverbox .kes-sep {\r\n    height: 1px;\r\n    background: rgba(255, 255, 255, 0.15);\r\n    margin: 6px 0;\r\n}\r\n\r\n#kes_attacks_hoverbox .kes-mono {\r\n    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\r\n}\r\n\r\n#kes_attacks_hoverbox .kes-warn {\r\n    color: var(--seed-warn);\r\n    font-weight: bold;\r\n}\r\n\r\n#kes_origins_overlay,\r\n#kes_extract_overlay {\r\n    position: fixed;\r\n    inset: 0;\r\n    background: rgba(0, 0, 0, 0.5);\r\n    z-index: 999998;\r\n    display: none;\r\n}\r\n\r\n#kes_origins_modal,\r\n#kes_extract_modal {\r\n    position: fixed;\r\n    top: 50%;\r\n    left: 50%;\r\n    transform: translate(-50%, -50%);\r\n    background: var(--seed-bg-2);\r\n    border: 1px solid var(--seed-border-4);\r\n    border-radius: 6px;\r\n    padding: 15px;\r\n    z-index: 999999;\r\n    width: 350px;\r\n    max-width: 90vw;\r\n    display: none;\r\n}\r\n\r\n#kes_origins_modal h3,\r\n#kes_extract_modal h3 {\r\n    margin: 0 0 10px 0;\r\n    font-size: 14px;\r\n}\r\n\r\n#kes_origins_modal textarea,\r\n#kes_extract_modal textarea {\r\n    width: 100%;\r\n    height: 120px;\r\n    font-family: var(--seed-font-mono);\r\n    font-size: 11px;\r\n    resize: vertical;\r\n    box-sizing: border-box;\r\n}\r\n\r\n#kes_origins_modal .kes-modal-hint,\r\n#kes_extract_modal .kes-modal-hint {\r\n    font-size: 10px;\r\n    color: var(--seed-text-mute);\r\n    margin: 5px 0 10px 0;\r\n}\r\n\r\n#kes_origins_modal button,\r\n#kes_extract_modal button {\r\n    margin-right: 8px;\r\n    padding: 5px 12px;\r\n    cursor: pointer;\r\n}\r\n\r\n#kes_attacks_footer {\r\n    padding: 6px 10px;\r\n    font-size: 11px;\r\n}\r\n\r\n#kes_attacks_footer span.kes-link {\r\n    cursor: pointer;\r\n    font-weight: bold;\r\n    text-decoration: underline;\r\n}\r\n\r\n/* ─── Header table alignment ──────────────────────────── */\r\n#kes_attacks_header_table th {\r\n    text-align: center;\r\n}\r\n\r\n#kes_attacks_header_table td {\r\n    vertical-align: middle;\r\n}\r\n\r\n/* ─── Scroll container ────────────────────────────────── */\r\n#kes_scroll_container {\r\n    max-height: 600px;\r\n    overflow-y: auto;\r\n    position: relative;\r\n}\r\n\r\n/* ─── Spacer (positioning only; height is set from JS) ── */\r\n#kes_scroll_spacer {\r\n    width: 1px;\r\n    height: 0;\r\n    position: absolute;\r\n    top: 0;\r\n    left: 0;\r\n    pointer-events: none;\r\n}\r\n\r\n/* ─── Main table relative positioning ─────────────────── */\r\n#kes_attacks_table {\r\n    position: relative;\r\n}\r\n\r\n/* ─── Select-all column width ─────────────────────────── */\r\n#kes_attacks_tbody>tr>th:first-child {\r\n    width: 25px;\r\n}\r\n\r\n/* ─── Hover box tiny text + top spacing ───────────────── */\r\n#kes_attacks_hoverbox .kes-dim-sm {\r\n    opacity: 0.7;\r\n    font-size: 10px;\r\n}\r\n\r\n#kes_attacks_hoverbox .kes-sep-top {\r\n    margin-top: 4px;\r\n}\r\n\r\n/* ─── Modal tweaks not covered by the shared rule ─────── */\r\n#kes_origins_modal .kes-btn-clear {\r\n    float: right;\r\n    background: var(--seed-err-bg-2);\r\n    color: var(--seed-err-lo);\r\n    border: 1px solid var(--seed-err-brd);\r\n    border-radius: var(--seed-r-sm);\r\n}\r\n\r\n#kes_extract_modal textarea {\r\n    height: 200px;\r\n}\n\n/* ── adapters/market.css ──────────────────────────────────── */\n/* src/ui/styles/adapters/market.css */\r\n.kes_mark_wrap {\r\n    margin-top: 6px;\r\n}\r\n\r\n.kes_mark_btn {\r\n    cursor: pointer;\r\n    text-decoration: none !important;\r\n    font-weight: normal !important;\r\n    margin-right: 10px;\r\n    white-space: nowrap;\r\n    color: inherit;\r\n}\r\n\r\n.kes_mark_btn:hover {\r\n    text-decoration: underline;\r\n}\r\n\r\n.kes_mark_btn.kes_active {\r\n    text-decoration: underline;\r\n}\r\n\r\n.kes_mark_row td {\r\n    padding: 6px;\r\n}\r\n\r\n#kes-fav-target-select {\r\n    margin-left: 8px;\r\n    min-width: 140px;\r\n}\n\n/* ── adapters/overview-production.css ─────────────────────── */\n/* src/ui/styles/adapters/overview-production.css */\r\n\r\n.seed-res-1 {\r\n    background: var(--seed-res-hl-1) !important;\r\n}\r\n\r\n.seed-res-2 {\r\n    background: var(--seed-res-hl-2) !important;\r\n}\r\n\r\n.seed-res-3 {\r\n    background: var(--seed-res-hl-3) !important;\r\n    font-weight: bold;\r\n}\r\n\r\n.seed-res-4 {\r\n    background: var(--seed-res-hl-4) !important;\r\n    font-weight: bold;\r\n    animation: seed-res-pulse-bg 1.5s ease-in-out infinite;\r\n}\r\n\r\n@keyframes seed-res-pulse-bg {\r\n    0% {\r\n        background: var(--seed-res-hl-4);\r\n    }\r\n\r\n    50% {\r\n        background: var(--seed-res-hl-4-dim);\r\n    }\r\n\r\n    100% {\r\n        background: var(--seed-res-hl-4);\r\n    }\r\n}\n\n/* ── adapters/troop-points.css ────────────────────────────── */\n/* src/ui/styles/adapters/troop-points.css */\r\n.kes_progressOuter {\r\n    border: 1px solid var(--seed-accent-brd);\r\n    overflow: hidden;\r\n    width: 120px;\r\n    height: 10px;\r\n    background: var(--seed-accent-brd);\r\n    display: inline-block;\r\n    vertical-align: middle;\r\n    margin-left: 8px;\r\n    border-radius: var(--seed-r-sm);\r\n}\r\n\r\n.kes_progressInner {\r\n    width: 0;\r\n    height: 10px;\r\n    background: var(--seed-accent-lo);\r\n    transition: width 0.3s ease;\r\n}\r\n\r\n.kes_tp_wrap {\r\n    margin-top: 10px;\r\n}\r\n\r\n.kes_tp_table td,\r\n.kes_tp_table th {\r\n    padding: 2px 6px;\r\n}\r\n\r\n.kes_tp_btnlike {\r\n    cursor: pointer;\r\n    text-decoration: underline;\r\n    color: var(--seed-accent-lo);\r\n}\r\n\r\n.kes_tp_cancel {\r\n    margin-left: 10px;\r\n    cursor: pointer;\r\n    text-decoration: underline;\r\n    color: var(--seed-text-dim);\r\n}\r\n\r\n.kes_bbcode_box {\r\n    width: 98%;\r\n    height: 260px;\r\n    margin-top: 6px;\r\n    display: none;\r\n    background: var(--seed-bg-input);\r\n    color: var(--seed-text);\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: var(--seed-r-sm);\r\n    padding: 8px;\r\n    font-family: var(--seed-font-mono);\r\n    font-size: var(--seed-fs-base);\r\n    resize: vertical;\r\n}\r\n\r\n/* ─── Progress row cells ─────────────────────────────────── */\r\n.kes_tp_cell-nowrap {\r\n    white-space: nowrap;\r\n}\r\n\r\n/* ─── Cancel link in \"pending\" state ─────────────────────── */\r\n.kes_tp_cancel.is-pending {\r\n    pointer-events: none;\r\n    opacity: 0.7;\r\n}\r\n\r\n/* ─── Alliance results table ─────────────────────────────── */\r\n.kes_tp_table.is-full {\r\n    width: 100%;\r\n}\n\n/* ── adapters/settlement-navigator.css ────────────────────── */\n/* src/ui/styles/adapters/settlement-navigator.css */\r\n\r\n#seed-nav-corridor {\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: space-between;\r\n    gap: var(--seed-s-sm);\r\n    margin: var(--seed-s-sm) auto;\r\n    padding: 0;\r\n    max-width: 820px;\r\n    font-family: var(--seed-font);\r\n}\r\n\r\n.snc-door {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s-sm);\r\n    padding: 7px 16px;\r\n    border: 1px solid var(--seed-border-5);\r\n    border-radius: var(--seed-r);\r\n    text-decoration: none;\r\n    color: var(--seed-text);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n    letter-spacing: 0.02em;\r\n    transition: all var(--seed-t-fast);\r\n    min-width: 120px;\r\n    box-shadow:\r\n        0 2px 8px rgba(0, 0, 0, 0.35),\r\n        inset 0 1px 0 rgba(255, 255, 255, 0.06);\r\n}\r\n\r\n.snc-door:hover {\r\n    border-color: var(--seed-accent);\r\n    color: var(--seed-danger);\r\n    box-shadow:\r\n        0 4px 14px rgba(0, 0, 0, 0.45),\r\n        0 0 0 3px var(--seed-accent-glow),\r\n        inset 0 1px 0 rgba(255, 255, 255, 0.1);\r\n    transform: translateY(-1px);\r\n}\r\n\r\n.snc-door:active {\r\n    transform: translateY(0);\r\n    box-shadow:\r\n        0 1px 4px rgba(0, 0, 0, 0.35),\r\n        inset 0 1px 0 rgba(255, 255, 255, 0.08);\r\n}\r\n\r\n.snc-prev {\r\n    justify-content: flex-start;\r\n}\r\n\r\n.snc-next {\r\n    justify-content: flex-end;\r\n}\r\n\r\n.snc-arrow {\r\n    font-size: 14px;\r\n    color: var(--seed-accent-lo);\r\n    /* ← brighter cyan */\r\n    line-height: 1;\r\n    font-weight: var(--seed-fw-bold);\r\n    transition: transform var(--seed-t-fast);\r\n}\r\n\r\n.snc-door:hover .snc-arrow {\r\n    transform: scale(1.25);\r\n    color: var(--seed-accent);\r\n}\r\n\r\n.snc-label {\r\n    overflow: hidden;\r\n    text-overflow: ellipsis;\r\n    white-space: nowrap;\r\n    max-width: 180px;\r\n}\r\n\r\n.snc-current {\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    padding: 4px 12px;\r\n    background: rgba(15, 22, 36, 0.7);\r\n    /* ← subtle dark chip */\r\n    border-radius: var(--seed-r-pill);\r\n    backdrop-filter: blur(4px);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-xs);\r\n    font-weight: var(--seed-fw-semibold);\r\n    color: var(--seed-text-dim);\r\n    letter-spacing: 0.05em;\r\n    text-transform: uppercase;\r\n}\r\n\r\n.snc-pos {\r\n    color: var(--seed-text-2);\r\n}\n\n/* ── adapters/message-center-pro.css ──────────────────────── */\n/* src/ui/styles/adapters/message-center-pro.css */\r\n\r\n#msg_pro_bar {\r\n    width: 100%;\r\n    max-width: 100%;\r\n    box-sizing: border-box;\r\n    margin: 2px auto;\r\n    padding: var(--seed-s-sm);\r\n    background-image: url(img/layout/lay_content_bg.png);\r\n}\r\n\r\n.mc-nav-disabled {\r\n    opacity: 0.45;\r\n    pointer-events: none;\r\n    text-decoration: none !important;\r\n}\r\n\r\n.mc-row {\r\n    display: flex;\r\n    flex-wrap: wrap;\r\n    gap: 5px;\r\n    align-items: center;\r\n    margin-bottom: 7px;\r\n}\r\n\r\n.mc-row:last-child {\r\n    margin-bottom: 0;\r\n    padding-top: 7px;\r\n    border-top: 1px solid var(--seed-border-2);\r\n}\r\n\r\n.mc-btn {\r\n    min-width: 60px;\r\n    height: 28px;\r\n    padding: 0 12px;\r\n    display: flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n    cursor: pointer;\r\n    user-select: none;\r\n    border: 1px solid var(--seed-border-4);\r\n    border-radius: var(--seed-r-sm);\r\n    background: var(--seed-bg-button);\r\n    color: var(--seed-text-2);\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.mc-btn:hover {\r\n    background: var(--seed-bg-button-h);\r\n    border-color: var(--seed-accent);\r\n    color: var(--seed-text);\r\n}\r\n\r\n.mc-btn:active {\r\n    transform: translateY(1px);\r\n}\r\n\r\n.mc-green {\r\n    border-bottom: 3px solid var(--seed-ok);\r\n}\r\n\r\n.mc-yellow {\r\n    border-bottom: 3px solid var(--seed-warn);\r\n}\r\n\r\n.mc-blue {\r\n    border-bottom: 3px solid var(--seed-info);\r\n}\r\n\r\n.mc-red {\r\n    border-bottom: 3px solid var(--seed-err);\r\n}\r\n\r\n.mc-orange {\r\n    border-bottom: 3px solid var(--seed-warn-2);\r\n}\r\n\r\n.mc-purple {\r\n    border-bottom: 3px solid var(--seed-tag-purple);\r\n}\r\n\r\n.mc-gold {\r\n    border-bottom: 3px solid var(--seed-gold);\r\n}\r\n\r\n.mc-gray {\r\n    border-bottom: 3px solid var(--seed-text-mute);\r\n}\r\n\r\n.mc-danger {\r\n    background: var(--seed-danger-bg);\r\n    color: #fef2f2;\r\n    border-color: var(--seed-danger-brd);\r\n    min-width: 80px;\r\n}\r\n\r\n.mc-danger:hover {\r\n    background: var(--seed-danger-bg-2);\r\n    border-color: var(--seed-danger);\r\n}\n\n/* ── adapters/bob-the-builder.css ─────────────────────────── */\n/* src/ui/styles/adapters/bob-the-builder.css */\r\n/* ingame */\r\n.bob-icon,\r\n.bob-icon-link {\r\n    font-size: 16px;\r\n    line-height: 16px;\r\n    display: inline-flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    width: 20px;\r\n    height: 20px;\r\n    margin: 0;\r\n    color: #2a2a2a;\r\n    opacity: 0.85;\r\n    transition: opacity 0.15s ease, color 0.15s ease;\r\n    text-decoration: none;\r\n}\r\n\r\n.bob-icon-repeat-active {\r\n    background-color: #d4edda;\r\n    border-radius: 4px;\r\n    padding: 0 2px;\r\n    box-sizing: border-box;\r\n}\r\n\r\n.bob-icon:hover,\r\n.bob-icon-link:hover {\r\n    opacity: 1;\r\n}\r\n\r\n.bob-icon-group {\r\n    display: flex;\r\n    flex-wrap: nowrap;\r\n    justify-content: center;\r\n    align-items: center;\r\n    gap: 2px;\r\n}\r\n\r\n.bob-icon-group>* {\r\n    flex: 1 1 0;\r\n    display: flex;\r\n    justify-content: center;\r\n    align-items: center;\r\n    min-width: 0;\r\n}\r\n\r\n.bob-icon-worker {\r\n    background: #ffe066 !important;\r\n    border-radius: 4px;\r\n    padding: 0 3px;\r\n}\r\n\r\n.bob-pill {\r\n    display: inline-flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    min-width: 20px;\r\n    height: 20px;\r\n    padding: 0 5px;\r\n    border-radius: 4px;\r\n    font-size: 11px;\r\n    line-height: 1;\r\n    color: #2a2a2a;\r\n    background: transparent;\r\n    border: 1px solid transparent;\r\n    cursor: pointer;\r\n    user-select: none;\r\n    transition: all 0.15s ease;\r\n    box-sizing: border-box;\r\n    vertical-align: middle;\r\n}\r\n\r\n.bob-pill.lock-off {\r\n    background: transparent;\r\n    border-color: transparent;\r\n}\r\n\r\n/* ON = highlighted box */\r\n.bob-pill.lock-on {\r\n    background: #d4edda;\r\n    border-color: #a3d9a5;\r\n    box-shadow: 0 0 0 1px rgba(163, 217, 165, 0.4);\r\n}\r\n\r\n.bob-pill.lock-on:hover {\r\n    background: #c8e6c9;\r\n    border-color: #86c98a;\r\n}\r\n\r\n.bob-pill.repeat-off {\r\n    background: transparent;\r\n    border-color: transparent;\r\n}\r\n\r\n/* ON = highlighted box */\r\n.bob-pill.repeat-on {\r\n    background: #d4edda;\r\n    border-color: #a3d9a5;\r\n    box-shadow: 0 0 0 1px rgba(163, 217, 165, 0.4);\r\n}\r\n\r\n.bob-pill.repeat-on:hover {\r\n    background: #c8e6c9;\r\n    border-color: #86c98a;\r\n}\r\n\r\n.tower[data-module=\"bobTheBuilder\"] {\r\n    background: linear-gradient(135deg, #f9d423, #f4a460) !important;\r\n    border-radius: 6px !important;\r\n    border: 1px solid #c98c3a !important;\r\n    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);\r\n    font-weight: bold;\r\n    color: #4a2f0a;\r\n    transition: transform 0.1s, box-shadow 0.2s;\r\n}\r\n\r\n.tower[data-module=\"bobTheBuilder\"]:hover {\r\n    transform: scale(1.02);\r\n    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);\r\n}\n\n/* ── adapters/barracks-research.css ───────────────────────── */\n/* src/ui/styles/adapters/barracks-research.css */\r\n\r\n#seed-research-all-btn {\r\n    display: block;\r\n    margin: 0 0 var(--seed-s-sm);\r\n    padding: 10px 18px;\r\n    background: var(--seed-danger-bg);\r\n    border: 1px solid var(--seed-danger-brd);\r\n    border-radius: var(--seed-r);\r\n    color: var(--seed-err-lo);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-md);\r\n    font-weight: var(--seed-fw-semibold);\r\n    cursor: pointer;\r\n    text-align: center;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n#seed-research-all-btn:hover {\r\n    background: var(--seed-danger-bg-2);\r\n    border-color: var(--seed-danger-lo);\r\n    color: #fef2f2;\r\n    box-shadow: 0 0 0 3px var(--seed-danger-bg);\r\n}\r\n\r\n#seed-research-all-btn:active {\r\n    transform: translateY(1px);\r\n}\r\n\r\n#seed-research-all-btn:disabled,\r\n#seed-research-all-btn[disabled] {\r\n    cursor: not-allowed;\r\n    opacity: 0.85;\r\n}\r\n\r\n/* Layout variants */\r\n#seed-research-all-btn[data-layout=\"modern\"] {\r\n    width: 100%;\r\n}\r\n\r\n#seed-research-all-btn[data-layout=\"classicBox\"] {\r\n    width: calc(100% - 2px);\r\n    padding: 10px 14px;\r\n}\r\n\r\n#seed-research-all-btn[data-layout=\"classicTable\"] {\r\n    display: inline-block;\r\n    padding: 10px 24px;\r\n}\r\n\r\n/* State variants */\r\n#seed-research-all-btn[data-state=\"running\"] {\r\n    background: var(--seed-warn-bg);\r\n    border-color: var(--seed-warn-brd);\r\n    color: var(--seed-warn);\r\n}\r\n\r\n#seed-research-all-btn[data-state=\"done\"] {\r\n    background: var(--seed-ok-bg);\r\n    border-color: var(--seed-ok-brd);\r\n    color: var(--seed-ok);\r\n    cursor: default;\r\n}\r\n\r\n#seed-research-all-btn[data-state=\"partial\"] {\r\n    background: var(--seed-warn-bg-2);\r\n    border-color: var(--seed-warn);\r\n    color: var(--seed-warn-lo);\r\n}\n\n/* ── adapters/quick-notes-village.css ─────────────────────── */\n/* src/ui/styles/adapters/quick-notes-village.css */\r\n.seed-note-cell {\r\n    padding: 0 !important;\r\n    margin: 0 !important;\r\n    background: transparent !important;\r\n    border: none !important;\r\n}\r\n\r\n#seed-note-village-box {\r\n    margin: var(--seed-s-sm) 0;\r\n    width: 100%;\r\n    box-sizing: border-box;\r\n    clear: both;\r\n    font-family: var(--seed-font);\r\n}\r\n\r\n.seed-note-header {\r\n    background: linear-gradient(180deg, var(--seed-bg-3), var(--seed-bg-2));\r\n    border: 1px solid var(--seed-border-3);\r\n    border-bottom: none;\r\n    padding: 6px 10px;\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-sm);\r\n    font-weight: var(--seed-fw-semibold);\r\n    color: var(--seed-text);\r\n    cursor: pointer;\r\n    user-select: none;\r\n    display: flex;\r\n    justify-content: space-between;\r\n    align-items: center;\r\n    border-radius: var(--seed-r-sm) var(--seed-r-sm) 0 0;\r\n}\r\n\r\n.seed-note-header:hover {\r\n    background: linear-gradient(180deg, var(--seed-bg-hover), var(--seed-bg-2));\r\n}\r\n\r\n.seed-note-body {\r\n    border: 1px solid var(--seed-border-3);\r\n    border-top: none;\r\n    background: var(--seed-bg-2);\r\n    padding: var(--seed-s-sm) var(--seed-s-sm) var(--seed-s);\r\n    border-radius: 0 0 var(--seed-r-sm) var(--seed-r-sm);\r\n}\r\n\r\n.seed-note-block {\r\n    margin-bottom: var(--seed-s-sm);\r\n}\r\n\r\n.seed-note-block:last-child {\r\n    margin-bottom: 0;\r\n}\r\n\r\n.seed-note-label {\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-xs);\r\n    font-weight: var(--seed-fw-semibold);\r\n    color: var(--seed-text-mute);\r\n    text-transform: uppercase;\r\n    letter-spacing: 0.05em;\r\n    margin-bottom: 4px;\r\n    display: flex;\r\n    align-items: center;\r\n    gap: var(--seed-s-xs);\r\n}\r\n\r\n.seed-note-wrap {\r\n    position: relative;\r\n}\r\n\r\n.seed-note-ta {\r\n    width: 100%;\r\n    box-sizing: border-box;\r\n    background: var(--seed-bg-input);\r\n    border: 1px solid var(--seed-border-3);\r\n    border-radius: var(--seed-r-sm);\r\n    color: var(--seed-text);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-md);\r\n    padding: 8px 10px 20px;\r\n    resize: vertical;\r\n    outline: none;\r\n    display: block;\r\n    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.15);\r\n    transition: all var(--seed-t-fast);\r\n    line-height: 1.4;\r\n}\r\n\r\n.seed-note-ta:focus {\r\n    border-color: var(--seed-accent);\r\n    background: var(--seed-bg-input);\r\n    box-shadow: 0 0 0 3px var(--seed-accent-glow);\r\n}\r\n\r\n.seed-note-counter {\r\n    position: absolute;\r\n    bottom: 5px;\r\n    right: 8px;\r\n    font-size: 9px;\r\n    color: var(--seed-text-faint);\r\n    pointer-events: none;\r\n    font-family: var(--seed-font-mono);\r\n}\r\n\r\n.seed-note-saved {\r\n    position: absolute;\r\n    bottom: 5px;\r\n    left: 8px;\r\n    font-size: 9px;\r\n    color: var(--seed-ok);\r\n    pointer-events: none;\r\n    font-family: var(--seed-font);\r\n    opacity: 0;\r\n    transition: opacity 0.3s;\r\n}\r\n\r\n.seed-note-saved.show {\r\n    opacity: 1;\r\n}\r\n\r\n.seed-note-divider {\r\n    border: none;\r\n    border-top: 1px solid var(--seed-border-2);\r\n    margin: var(--seed-s-sm) 0;\r\n}\r\n\r\n.seed-note-chevron {\r\n    font-size: var(--seed-fs-sm);\r\n    color: var(--seed-text-mute);\r\n}\n\n/* ── adapters/quick-notes-map.css ─────────────────────────── */\n/* src/ui/styles/adapters/quick-notes-map.css */\r\n.seed-note-chip {\r\n    position: absolute;\r\n    bottom: 1px;\r\n    left: 1px;\r\n    font-size: 7px;\r\n    line-height: 1;\r\n    padding: 1px 3px;\r\n    border-radius: 3px;\r\n    background: var(--seed-bg-chip);\r\n    color: var(--seed-accent-lo);\r\n    z-index: 19;\r\n    pointer-events: none;\r\n    white-space: nowrap;\r\n    max-width: 52px;\r\n    overflow: hidden;\r\n    text-overflow: ellipsis;\r\n    font-family: var(--seed-font);\r\n    font-weight: var(--seed-fw-medium);\r\n}\n\n/* ── adapters/intel-system.css ────────────────────────────── */\n/* src/ui/styles/adapters/intel-system.css */\r\n\r\n.seed-tag-chip {\r\n    position: absolute;\r\n    top: 10px;\r\n    left: -2px;\r\n    display: flex;\r\n    align-items: center;\r\n    height: 16px;\r\n    max-width: 85px;\r\n    padding: 0 6px;\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-xs);\r\n    font-weight: var(--seed-fw-semibold);\r\n    line-height: 16px;\r\n    color: #ffffff;\r\n    background: var(--seed-bg-chip);\r\n    backdrop-filter: blur(5px);\r\n    border-radius: var(--seed-r-pill);\r\n    border: 1px solid rgba(255, 255, 255, 0.08);\r\n    box-shadow:\r\n        0 2px 6px rgba(0, 0, 0, 0.25),\r\n        inset 0 1px 0 rgba(255, 255, 255, 0.08);\r\n    overflow: hidden;\r\n    white-space: nowrap;\r\n    text-overflow: ellipsis;\r\n    cursor: pointer;\r\n    z-index: 20;\r\n    pointer-events: all;\r\n    transition: all var(--seed-t-fast);\r\n}\r\n\r\n.seed-tag-chip:hover {\r\n    transform: translateY(-1px);\r\n    background: var(--seed-bg-chip-hover);\r\n    box-shadow:\r\n        0 4px 12px rgba(0, 0, 0, 0.35),\r\n        inset 0 1px 0 rgba(255, 255, 255, 0.08);\r\n}\r\n\r\n.seed-tag-chip.empty {\r\n    background: var(--seed-bg-chip-empty);\r\n    color: rgba(255, 255, 255, 0.65);\r\n}\r\n\r\n.seed-tag-chip::before {\r\n    content: none;\r\n}\r\n\r\n.seed-tag-chip:not(.empty)::before {\r\n    content: '';\r\n    width: 6px;\r\n    height: 6px;\r\n    border-radius: 50%;\r\n    margin-right: 4px;\r\n    flex-shrink: 0;\r\n    box-shadow: 0 0 6px rgba(0, 0, 0, 0.4);\r\n}\r\n\r\n.seed-tag-chip.intel::before {\r\n    background: var(--seed-tag-intel);\r\n    box-shadow: 0 0 8px var(--seed-tag-intel-glow);\r\n}\r\n\r\n.seed-tag-chip.intel {\r\n    border: 1px solid rgba(34, 211, 238, 0.35);\r\n    box-shadow:\r\n        0 0 0 1px rgba(34, 211, 238, 0.15),\r\n        0 2px 8px rgba(0, 0, 0, 0.25);\r\n}\r\n\r\n.seed-tag-chip.enemy::before {\r\n    background: var(--seed-tag-enemy);\r\n}\r\n\r\n.seed-tag-chip.ally::before {\r\n    background: var(--seed-tag-ally);\r\n}\r\n\r\n.seed-tag-chip.neutral::before {\r\n    background: var(--seed-tag-neutral);\r\n}\r\n\r\n.seed-tag-chip.default::before {\r\n    background: var(--seed-tag-default);\r\n    opacity: 0.85;\r\n}\r\n\r\n.seed-tag-chip.orange::before {\r\n    background: var(--seed-tag-orange);\r\n}\r\n\r\n.seed-tag-chip.purple::before {\r\n    background: var(--seed-tag-purple);\r\n}\r\n\r\n.seed-tag-chip.has-intel {\r\n    border: 1px solid rgba(45, 212, 191, 0.25);\r\n    box-shadow:\r\n        0 0 0 1px rgba(45, 212, 191, 0.12),\r\n        0 2px 6px rgba(0, 0, 0, 0.25);\r\n}\r\n\r\n.seed-tag-chip.not-exported {\r\n    border: 1px solid rgba(250, 204, 21, 0.7) !important;\r\n    box-shadow:\r\n        0 0 0 1px rgba(250, 204, 21, 0.3),\r\n        0 2px 6px rgba(0, 0, 0, 0.3) !important;\r\n}\r\n\r\n#seed-intel-panel {\r\n    position: fixed;\r\n    z-index: 9999;\r\n    min-width: 220px;\r\n    max-width: 300px;\r\n    background: var(--seed-bg-panel-tinted);\r\n    color: #eef2f7;\r\n    border-radius: var(--seed-r-lg);\r\n    overflow: hidden;\r\n    border: 1px solid rgba(255, 255, 255, 0.08);\r\n    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);\r\n    backdrop-filter: blur(12px);\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-base);\r\n    pointer-events: none;\r\n}\r\n\r\n#seed-intel-panel .sip-header {\r\n    display: flex;\r\n    justify-content: space-between;\r\n    align-items: center;\r\n    padding: 10px 12px;\r\n    background: rgba(255, 255, 255, 0.10);\r\n    border-bottom: 1px solid rgba(255, 255, 255, 0.06);\r\n    font-weight: var(--seed-fw-bold);\r\n    font-size: var(--seed-fs-md);\r\n}\r\n\r\n#seed-intel-panel .sip-header-name {\r\n    flex: 1;\r\n    overflow: hidden;\r\n    white-space: nowrap;\r\n    text-overflow: ellipsis;\r\n}\r\n\r\n#seed-intel-panel .sip-age {\r\n    font-size: var(--seed-fs-xs);\r\n    color: rgba(255, 255, 255, 0.55);\r\n}\r\n\r\n#seed-intel-panel .sip-section {\r\n    padding: 10px 12px;\r\n    border-bottom: 1px solid rgba(255, 255, 255, 0.05);\r\n}\r\n\r\n#seed-intel-panel .sip-section:last-child {\r\n    border-bottom: none;\r\n}\r\n\r\n#seed-intel-panel .sip-units-row {\r\n    display: flex;\r\n    flex-wrap: wrap;\r\n    gap: 8px 10px;\r\n    align-items: center;\r\n}\r\n\r\n#seed-intel-panel .sip-res-row {\r\n    display: flex;\r\n    flex-wrap: nowrap;\r\n    gap: 8px 10px;\r\n    align-items: center;\r\n}\r\n\r\n#seed-intel-panel .sip-unit-cell,\r\n#seed-intel-panel .sip-res-cell {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: 4px;\r\n    padding: 3px 6px;\r\n    border-radius: var(--seed-r-sm);\r\n    background: rgba(255, 255, 255, 0.06);\r\n}\r\n\r\n#seed-intel-panel .sip-unit-cell img,\r\n#seed-intel-panel .sip-res-cell img {\r\n    width: 20px;\r\n    height: 20px;\r\n    padding: 3px;\r\n    border-radius: var(--seed-r-sm);\r\n    background: rgba(255, 255, 255, 0.22);\r\n    border: 1px solid rgba(255, 255, 255, 0.12);\r\n    object-fit: contain;\r\n    object-position: center;\r\n    filter: brightness(1.35) contrast(1.15) drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35));\r\n    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);\r\n}\r\n\r\n#seed-intel-panel .sip-unit-val,\r\n#seed-intel-panel .sip-res-val {\r\n    color: #f8fafc;\r\n    font-size: var(--seed-fs-base);\r\n    font-weight: var(--seed-fw-bold);\r\n    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);\r\n}\r\n\r\n#seed-intel-panel .sip-empty {\r\n    color: rgba(255, 255, 255, 0.5);\r\n    font-style: italic;\r\n    font-size: var(--seed-fs-sm);\r\n}\r\n\r\n#seed-intel-panel .sip-export-info {\r\n    font-size: var(--seed-fs-sm);\r\n    padding: 8px 12px;\r\n    color: rgba(255, 255, 255, 0.75);\r\n    background: rgba(0, 0, 0, 0.15);\r\n}\r\n\r\n.seed-tag-input {\r\n    position: fixed;\r\n    z-index: 10000;\r\n    width: 100px;\r\n    padding: 5px 8px;\r\n    font-family: var(--seed-font);\r\n    font-size: var(--seed-fs-base);\r\n    color: #ffffff;\r\n    background: var(--seed-bg-tag-input);\r\n    border: 1px solid var(--seed-info-brd);\r\n    border-radius: var(--seed-r-sm);\r\n    outline: none;\r\n    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);\r\n}\r\n\r\n.seed-tag-input:focus {\r\n    border-color: var(--seed-info);\r\n    box-shadow:\r\n        0 0 0 2px var(--seed-info-glow),\r\n        0 8px 20px rgba(0, 0, 0, 0.35);\r\n}\n\n/* ── adapters/arrival-time.css ────────────────────────────── */\n/* src/ui/styles/adapters/arrival-time.css */\r\n\r\n/* NO CSS FOR RHIS */";
    window.__SEED_CSS_ADAPTERS__ = {};


    // ════════════════════════════════════════════════════════════
    // §core
    // ════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// packages/core/src/seed.js
// ═══════════════════════════════════════════════════════════

    // packages/core/src/seed.js
    (function () {
      "use strict";
      const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
      const SEED = {
        version: "4.0.0",
        name: "The Seed",
        killSwitchKey: "SEED_DISABLE",
        prefix: "SEED:",
        log() {},
        warn(...args) {
          console.warn("[SEED]", ...args);
        },
        error(...args) {
          console.error("[SEED]", ...args);
        },
      };
    
      SEED.fetchWithTimeout = async (url, opts = {}, timeoutMs = 5000) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
          return await fetch(url, { ...opts, signal: controller.signal });
        } finally {
          clearTimeout(timer);
        }
      };
    
      window.KES = window.KES || {};
      if (typeof window.KES.log !== "function") {
        window.KES.log = (...args) => console.log("[SEED]", ...args);
      }
    
      Core.SEED = SEED;
    })();
// ═══════════════════════════════════════════════════════════
// packages/core/src/semaphore.js
// ═══════════════════════════════════════════════════════════

    // packages/core/src/semaphore.js
    (function () {
      "use strict";
      const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
      Core.Semaphore = class Semaphore {
        constructor(max) {
          this.max = max;
          this.running = 0;
          this.queue = [];
        }
        acquire() {
          return new Promise((resolve) => {
            const tryAcquire = () => {
              if (this.running < this.max) {
                this.running++;
                resolve();
              } else {
                this.queue.push(tryAcquire);
              }
            };
            tryAcquire();
          });
        }
        release() {
          this.running--;
          const next = this.queue.shift();
          if (next) next();
        }
      };
    })();
// ═══════════════════════════════════════════════════════════
// packages/core/src/identity.js
// ═══════════════════════════════════════════════════════════

    // packages/core/src/identity.js
    (function () {
      "use strict";
      const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
      const { SEED } = Core;
    
      function _migrateNamespace(oldNs, newNs) {
        if (oldNs === newNs) return 0;
    
        const oldPrefix = `${SEED.prefix}${oldNs}:`;
        const newPrefix = `${SEED.prefix}${newNs}:`;
    
        const moves = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(oldPrefix)) {
            moves.push([k, newPrefix + k.slice(oldPrefix.length)]);
          }
        }
    
        for (const [from, to] of moves) {
          if (localStorage.getItem(to) == null) {
            localStorage.setItem(to, localStorage.getItem(from));
          }
          localStorage.removeItem(from);
        }
    
        SEED.log(`Migrated ${moves.length} keys ${oldNs} → ${newNs}`);
        return moves.length;
      }
    
      Core.Identity = {
        _deviceUid: null,
        _syncNamespace: null,
    
        deviceUid() {
            if (this._deviceUid) return this._deviceUid;
    
                let secret = localStorage.getItem("SEED:deviceSecret");
                if (!secret) {
                    secret = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
                    localStorage.setItem("SEED:deviceSecret", secret);
                }
                this._deviceUid = `dev:${secret}`;
                return this._deviceUid;
        },
    
        storedPlayerId() {
            const raw = localStorage.getItem("SEED:gamePlayerId");
            if (!raw) return null;
            // Only accept digits — rejects stale "anon" values
            return /^\d+$/.test(raw) ? raw : null;
        },
    
        syncNamespace() {
            if (this._syncNamespace) return this._syncNamespace;
    
            const world = location.hostname;
            let playerId = this.storedPlayerId();
            this._syncNamespace = `${world}:${playerId || "anon"}`;
            return this._syncNamespace;
        },
    
        setPlayerId(id) {
            const clean = String(id || "").trim();
            if (!/^\d+$/.test(clean)) return null;
    
            const world = location.hostname;
            const oldNs = this.syncNamespace();
            const newNs = `${world}:${clean}`;
            if (oldNs === newNs) return { oldNs, newNs, migrated: 0 };
    
            localStorage.setItem("SEED:gamePlayerId", clean);
            this._syncNamespace = null;
    
            const migrated = _migrateNamespace(oldNs, newNs);
            SEED.log(`Player ID set to ${clean}, migrated ${migrated} keys`);
            return { oldNs, newNs, migrated };
        },
    
        clearPlayerId() {
            localStorage.removeItem("SEED:gamePlayerId");
            this._syncNamespace = null;
        },
      };
    })();
// ═══════════════════════════════════════════════════════════
// packages/core/src/storage.js
// ═══════════════════════════════════════════════════════════

    // packages/core/src/storage.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
        const { SEED, Identity } = Core;
    
        // Emitted whenever a namespaced (non-sync) key changes.
        // SyncScheduler (loaded later) subscribes to this.
        function emitChanged(k) {
            if (k.startsWith("sync.")) return;
            window.dispatchEvent(new CustomEvent("seed:storage-changed", {
                detail: { key: k },
            }));
        }
    
        Core.Storage = {
            key(k) {
                return `${SEED.prefix}${Identity.syncNamespace()}:${k}`;
            },
    
            keys() {
                const prefix = `${SEED.prefix}${Identity.syncNamespace()}:`;
                return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
                    .filter(key => key && key.startsWith(prefix));
            },
    
            get(k, fallback) {
                try {
                    const raw = localStorage.getItem(this.key(k));
                    if (raw == null) return fallback;
                    return JSON.parse(raw);
                } catch {
                    return fallback;
                }
            },
    
            set(k, value) {
                try {
                    if (k === "settlementOrder" && typeof value === "string") {
                        try {
                            const parsed = JSON.parse(value);
                            if (Array.isArray(parsed)) value = parsed;
                        } catch { }
                    }
                    localStorage.setItem(this.key(k), JSON.stringify(value));
                    emitChanged(k);
                } catch (e) {
                    SEED.warn("Storage set failed:", e);
                }
            },
    
            del(k) {
                try {
                    localStorage.removeItem(this.key(k));
                    emitChanged(k);
                } catch { }
            },
    
            moduleOf(key) {
                const ns = Identity.syncNamespace();
                const prefix = `${SEED.prefix}${ns}:`;
                if (!key.startsWith(prefix)) return "other";
                const shortKey = key.slice(prefix.length);
                const dot = shortKey.indexOf(".");
                return dot > 0 ? shortKey.slice(0, dot) : shortKey;
            },
    
            entries() {
                return this.keys().map(key => [key, localStorage.getItem(key)]);
            },
    
            rawGet(key) {
                return localStorage.getItem(key);
            },
    
            rawSet(key, value) {
                localStorage.setItem(key, value);
                // Only fire the "namespaced change" event for our own keys.
                const nsPrefix = `${SEED.prefix}${Identity.syncNamespace()}:`;
                if (key.startsWith(nsPrefix)) {
                    emitChanged(key.slice(nsPrefix.length));
                }
            },
    
            rawDel(key) {
                localStorage.removeItem(key);
                const nsPrefix = `${SEED.prefix}${Identity.syncNamespace()}:`;
                if (key.startsWith(nsPrefix)) {
                    emitChanged(key.slice(nsPrefix.length));
                }
            },
    
            clear() {
                this.keys().forEach(key => localStorage.removeItem(key));
                window.dispatchEvent(new CustomEvent("seed:storage-cleared"));
            },
    
            export() {
                const data = {};
                this.entries().forEach(([key, value]) => {
                    data[key] = value;
                });
                return data;
            },
    
            import(data) {
                const nsPrefix = `${SEED.prefix}${Identity.syncNamespace()}:`;
                for (const [key, value] of Object.entries(data)) {
                    if (typeof value !== "string") continue;
                    if (!key.startsWith(SEED.prefix)) continue;
                    if (key === "SEED:gamePlayerId" || key === "SEED:deviceSecret") continue;
    
                    let shortKey;
                    if (key.startsWith(nsPrefix)) {
                        shortKey = key.slice(nsPrefix.length);
                    } else {
                        const rest = key.slice(SEED.prefix.length);
                        const firstColon = rest.indexOf(":");
                        const secondColon = firstColon >= 0 ? rest.indexOf(":", firstColon + 1) : -1;
                        if (secondColon < 0) continue;
                        shortKey = rest.slice(secondColon + 1);
                    }
                    if (!shortKey) continue;
    
                    this.rawSet(`${nsPrefix}${shortKey}`, value);
                }
            },
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/core/src/entity-sync.js
// ═══════════════════════════════════════════════════════════

    // packages/core/src/entity-sync.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
        const { Storage } = Core;
    
        Core.EntitySync = {
            _cursors: null,
            _inFlight: false,
            _chain: Promise.resolve(),
    
            _serialize(fn) {
                const next = this._chain.then(fn, fn);
                this._chain = next.catch(() => { });
                return next;
            },
    
            _loadCursors() {
                if (this._cursors) return this._cursors;
                this._cursors = Storage.get("sync.entityCursors", {}) || {};
                return this._cursors;
            },
    
            _saveCursor(entity, cursor) {
                this._cursors = this._cursors || {};
                this._cursors[entity] = cursor;
                Storage.set("sync.entityCursors", this._cursors);
            },
    
            ownedKeys() {
                const out = new Set();
                for (const mod of this._syncableModules()) {
                    const keys = mod.sync.keys;
                    if (!Array.isArray(keys)) continue;
                    for (const k of keys) out.add(k);
                }
                return out;
            },
    
            cursorOf(entity) {
                return this._loadCursors()[entity] || 0;
            },
    
            _syncableModules() {
                const Modules = Core.Modules;
                if (!Modules) return [];
                const out = [];
                for (const mod of Modules.registry.values()) {
                    if (mod.sync && typeof mod.sync.entity === "string") {
                        out.push(mod);
                    }
                }
                return out;
            },
    
            async pushAll() {
                if (!Core.SyncService.isConfigured()) return { pushed: 0, skipped: 0 };
                return this._serialize(async () => {
                    let pushed = 0, skipped = 0;
                    this._loadCursors();
                    for (const mod of this._syncableModules()) {
                        const items = this._collectModule(mod);
                        if (!items) { skipped++; continue; }
                        try {
                            const res = await Core.SyncService.pushEntity(
                                mod.sync.entity,
                                items,
                                this.cursorOf(mod.sync.entity),
                            );
                            this._saveCursor(mod.sync.entity, res.cursor);
                            pushed++;
                        } catch (err) {
                            Core.SEED.warn(
                                `EntitySync push failed for ${mod.sync.entity}:`,
                                err.message,
                            );
                        }
                    }
                    return { pushed, skipped };
                });
            },
    
            async pullAll() {
                if (!Core.SyncService.isConfigured()) return { pulled: 0 };
                return this._serialize(async () => {
                    let pulled = 0;
                    this._loadCursors();
                    for (const mod of this._syncableModules()) {
                        const entity = mod.sync.entity;
                        try {
                            const res = await Core.SyncService.pullEntity(
                                entity,
                                this.cursorOf(entity),
                            );
                            if (res.items && res.items.length) {
                                const entities = res.items.map(it => it.data);
                                if (res.full && typeof mod.sync.onFullPull === "function") {
                                    mod.sync.onFullPull(entities);
                                } else if (typeof mod.sync.apply === "function") {
                                    mod.sync.apply(entities);
                                } else {
                                    continue;
                                }
                                this._saveCursor(entity, res.cursor);
                                pulled++;
                            }
                        } catch (err) {
                            Core.SEED.warn(`EntitySync pull failed for ${entity}:`, err.message);
                        }
                    }
                    return { pulled };
                });
            },
    
            _collectModule(mod) {
                if (typeof mod.sync.keyOf !== "function" || typeof mod.sync.collect !== "function") {
                    return null;
                }
                let collected;
                try {
                    collected = mod.sync.collect();
                } catch (err) {
                    Core.SEED.warn(`EntitySync collect failed for ${mod.sync.entity}:`, err);
                    return null;
                }
                if (!Array.isArray(collected) || collected.length === 0) return null;
    
                const items = [];
                for (const row of collected) {
                    let key;
                    try {
                        key = mod.sync.keyOf(row);
                    } catch (err) {
                        Core.SEED.warn(`EntitySync keyOf threw for ${mod.sync.entity}:`, err);
                        continue;
                    }
                    if (!key) continue;
                    items.push({ key, data: row });
                }
                return items.length ? items : null;
            },
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/core/src/sync-service.js
// ═══════════════════════════════════════════════════════════

    // packages/core/src/sync-service.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
        const { Storage, Identity } = Core;
    
        Core.SyncService = {
            cfg() {
                return {
                    server: Storage.get("sync.server", ""),
                    token: Storage.get("sync.token", ""),
                    deviceUid: Identity.deviceUid(),
                    world: Storage.get("sync.world", location.hostname),
                    serverAccountId: Storage.get("sync.serverAccountId", null),
                    version: Storage.get("sync.version", 0),
                    enabled: Storage.get("sync.enabled", false),
                    lastPush: Storage.get("sync.lastPush", 0),
                    lastPull: Storage.get("sync.lastPull", 0),
                };
            },
    
            setCfg(patch) {
                for (const [k, v] of Object.entries(patch)) {
                    Storage.set("sync." + k, v);
                }
            },
    
            isConfigured() {
                const c = this.cfg();
                return c.enabled && c.server && c.token;
            },
    
            _req(method, path, body) {
                const c = this.cfg();
                return new Promise((resolve, reject) => {
                    GM_xmlhttpRequest({
                        method,
                        url: c.server.replace(/\/$/, "") + path,
                        headers: {
                            "Content-Type": "application/json",
                            ...(c.token ? { Authorization: "Bearer " + c.token } : {}),
                        },
                        data: body ? JSON.stringify(body) : undefined,
                        timeout: 15000,
                        onload: (res) => {
                            let parsed = null;
                            try { parsed = JSON.parse(res.responseText); } catch { }
                            if (res.status >= 200 && res.status < 300) resolve(parsed);
                            else reject(Object.assign(new Error("HTTP " + res.status), {
                                body: parsed,
                                status: res.status,
                            }));
                        },
                        onerror: () => reject(new Error("network error")),
                        ontimeout: () => reject(new Error("timeout")),
                    });
                });
            },
    
            async register() {
                const c = this.cfg();
                if (!c.server) throw new Error("Set server URL first");
                const res = await this._req("POST", "/api/device/register", {
                    uid: c.deviceUid,
                    world: c.world,
                    label: navigator.userAgent.slice(0, 60),
                });
                this.setCfg({
                    token: res.token,
                    serverAccountId: res.account_id,
                    enabled: true,
                });
                return res;
            },
    
            async createLinkCode() {
                const res = await this._req("POST", "/api/link/create", {});
                return res.code;
            },
    
            async claimLinkCode(code) {
                const c = this.cfg();
                const res = await this._req("POST", "/api/link/claim", {
                    code,
                    uid: c.deviceUid,
                    world: c.world,
                    label: navigator.userAgent.slice(0, 60),
                });
                this.setCfg({
                    token: res.token,
                    serverAccountId: res.account_id,
                    enabled: true,
                });
                return res;
            },
    
            async push() {
                if (!this.isConfigured()) throw new Error("Sync not configured");
                const c = this.cfg();
                const data = this._collect();
                const res = await this._req("POST", "/api/sync/push", {
                    base_version: c.version,
                    data,
                });
                this.setCfg({ version: res.version, lastPush: Date.now() });
                return res;
            },
    
            async pull() {
                if (!this.isConfigured()) throw new Error("Sync not configured");
                const c = this.cfg();
                const res = await this._req("GET", "/api/sync/pull?since=" + c.version);
                if (res.changed) {
                    this._apply(res.data);
                    this.setCfg({ version: res.version, lastPull: Date.now() });
                } else {
                    this.setCfg({ lastPull: Date.now() });
                }
                return res;
            },
    
            async pushEntity(entity, items, since) {
                if (!this.isConfigured()) throw new Error("Sync not configured");
                return await this._req("POST", `/api/data/${entity}/push`, { since, items });
            },
    
            async pullEntity(entity, since) {
                if (!this.isConfigured()) throw new Error("Sync not configured");
                return await this._req("GET", `/api/data/${entity}/pull?since=${since}`);
            },
    
            _isExcludedKey(shortKey, prefixes) {
                for (const p of prefixes) {
                    if (shortKey === p) return true;
                    if (shortKey.startsWith(p + ".")) return true;
                }
                return false;
            },
    
            _collect() {
                const out = {};
                const currentPrefix = `${Core.SEED.prefix}${Identity.syncNamespace()}:`;
                const excluded = Core.EntitySync.ownedKeys();
    
                for (let i = 0; i < localStorage.length; i++) {
                    const k = localStorage.key(i);
                    if (!k) continue;
                    if (!k.startsWith(currentPrefix)) continue;
    
                    const shortKey = k.slice(currentPrefix.length);
                    if (shortKey.startsWith("sync.")) continue;
                    if (this._isExcludedKey(shortKey, excluded)) continue;
                    out[k] = localStorage.getItem(k);
                }
    
                return out;
            },
    
            _apply(data) {
                const currentPrefix = `${Core.SEED.prefix}${Identity.syncNamespace()}:`;
                const excluded = Core.EntitySync.ownedKeys();
    
                for (const [k, v] of Object.entries(data)) {
                    if (typeof v !== "string") continue;
                    if (!k.startsWith(currentPrefix)) continue;
    
                    const shortKey = k.slice(currentPrefix.length);
                    if (this._isExcludedKey(shortKey, excluded)) continue;
                    if (shortKey.startsWith("sync.")) continue;
    
                    localStorage.setItem(k, v);
                }
    
                // Tell the host something changed on disk. main.js will decide what to
                // do (reload the page, invalidate caches, refresh UI, etc.).
                window.dispatchEvent(new CustomEvent("seed:sync-applied"));
    
                setTimeout(() => location.reload(), 200);
            },
    
            status() {
                const c = this.cfg();
                const auto = Storage.get("sync.auto", true);
                if (!c.enabled) return { state: "off", text: "Cloud sync disabled" };
                if (!c.server) return { state: "err", text: "No server URL" };
                if (!c.token) return { state: "err", text: "Device not registered" };
                const now = Date.now();
                const pushAgo = c.lastPush ? Math.round((now - c.lastPush) / 1000) + "s" : "never";
                const pullAgo = c.lastPull ? Math.round((now - c.lastPull) / 1000) + "s" : "never";
                const tag = auto ? "" : " · auto off";
                return {
                    state: "ok",
                    text: `v${c.version} · push ${pushAgo} · pull ${pullAgo}${tag}`,
                };
            },
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/core/src/sync-scheduler.js
// ═══════════════════════════════════════════════════════════

    // packages/core/src/sync-scheduler.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
        const { Storage, SyncService, EntitySync, SEED } = Core;
    
        const SyncScheduler = {
            _pushTimer: null,
            _pullTimer: null,
            _inFlight: false,
            _dirty: false,
            _changeSeq: 0,
            _failureCount: 0,
            _focusHandler: null,
    
            PUSH_DEBOUNCE_MS: 3000,
            PULL_INTERVAL_MS: 5 * 60 * 1000,
            MAX_CONSECUTIVE_FAILURES: 5,
    
            start() {
                this.stop();
                if (!SyncService.isConfigured()) return;
                if (!Storage.get("sync.auto", true)) return;
    
                this._pullTimer = setInterval(() => this._pullNow(), this.PULL_INTERVAL_MS);
    
                this._focusHandler = () => this._pullNow();
                window.addEventListener("focus", this._focusHandler);
    
                SEED.log("SyncScheduler started");
            },
    
            stop() {
                if (this._pushTimer) { clearTimeout(this._pushTimer); this._pushTimer = null; }
                if (this._pullTimer) { clearInterval(this._pullTimer); this._pullTimer = null; }
                if (this._focusHandler) {
                    window.removeEventListener("focus", this._focusHandler);
                    this._focusHandler = null;
                }
            },
    
            schedule() {
                if (!SyncService.isConfigured()) return;
                if (!Storage.get("sync.auto", true)) return;
    
                this._dirty = true;
                this._changeSeq++;
    
                if (this._pushTimer) clearTimeout(this._pushTimer);
                this._pushTimer = setTimeout(() => this._pushNow(), this.PUSH_DEBOUNCE_MS);
            },
    
            pullNow() {
                return this._pullNow();
            },
    
            async _pushNow() {
                this._pushTimer = null;
                if (!this._dirty) return;
                if (this._inFlight) {
                    this._pushTimer = setTimeout(() => this._pushNow(), 500);
                    return;
                }
    
                this._inFlight = true;
                const pushSeq = this._changeSeq;
    
                try {
                    await SyncService.push();
                    if (Storage.get("sync.entitySyncEnabled", true)) {
                        await EntitySync.pushAll();
                    }
                    if (this._changeSeq === pushSeq) this._dirty = false;
                    this._failureCount = 0;
                    SEED.log("Auto-push succeeded");
                } catch (err) {
                    this._failureCount++;
                    SEED.warn("Auto-push failed:", err.message, "(", this._failureCount, ")");
    
                    if (err.status === 409) {
                        try {
                            await SyncService.pull();
                            SEED.log("Auto-pull after conflict succeeded; retrying push in 1s");
                            this._pushTimer = setTimeout(() => this._pushNow(), 1000);
                        } catch (pullErr) {
                            SEED.warn("Auto-pull after conflict failed:", pullErr.message);
                        }
                    } else if (this._failureCount >= this.MAX_CONSECUTIVE_FAILURES) {
                        SEED.warn("Too many sync failures; pausing auto-sync until next page load.");
                        this.stop();
                    } else {
                        const backoff = Math.min(5000 * Math.pow(3, this._failureCount - 1), 60000);
                        SEED.log("Retrying push in", Math.round(backoff / 1000), "s");
                        this._pushTimer = setTimeout(() => this._pushNow(), backoff);
                    }
                } finally {
                    this._inFlight = false;
                }
            },
    
            async _pullNow() {
                if (!SyncService.isConfigured()) return;
                if (!Storage.get("sync.auto", true)) return;
    
                let anythingChanged = false;
                try {
                    const res = await SyncService.pull();
                    if (res.changed) SEED.log("Auto-pull brought in v" + res.version);
                } catch (err) {
                    SEED.warn("Auto-pull failed:", err.message);
                }
    
                if (Storage.get("sync.entitySyncEnabled", true)) {
                    try {
                        const res = await EntitySync.pullAll();
                        if (res && res.pulled > 0) anythingChanged = true;
                    } catch (e) {
                        SEED.warn("EntitySync pull failed:", e.message);
                    }
                }
    
                if (anythingChanged) {
                    // Let the host decide what to refresh (e.g. re-render Data Management).
                    window.dispatchEvent(new CustomEvent("seed:sync-pulled"));
                }
            },
        };
    
        // Auto-schedule a push whenever a namespaced (non-sync) key changes.
        // This replaces the old Storage→SyncScheduler coupling.
        window.addEventListener("seed:storage-changed", () => {
            SyncScheduler.schedule();
        });
    
        Core.SyncScheduler = SyncScheduler;
    })();
// ═══════════════════════════════════════════════════════════
// packages/core/src/modules.js
// ═══════════════════════════════════════════════════════════

    // packages/core/src/modules.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
        const { Storage, SEED } = Core;
    
        Core.Modules = {
            registry: new Map(),
            settingsKey: "settings",
            defaultSettings: { ui: { compactButton: true }, modules: {} },
    
            _cachedSettings: null,
    
            _loadSettings() {
                const raw = Storage.get(this.settingsKey, null);
                this._cachedSettings = raw
                    ? this._mergeDefaults(raw)
                    : structuredClone(this.defaultSettings);
            },
    
            settings() {
                if (!this._cachedSettings) this._loadSettings();
                return this._cachedSettings;
            },
    
            saveSettings(next) {
                this._cachedSettings = this._mergeDefaults(next);
                Storage.set(this.settingsKey, this._cachedSettings);
            },
    
            isEnabled(id) {
                const s = this.settings();
                const val = s.modules[id];
                const def = this.registry.get(id)?.defaultEnabled ?? false;
                return typeof val === "boolean" ? val : def;
            },
    
            setEnabled(id, enabled) {
                const mod = this.registry.get(id);
                if (!mod) return false;
    
                const next = Boolean(enabled);
                const prev = this.isEnabled(id);
                if (prev === next) return false;
    
                const s = this.settings();
                s.modules[id] = next;
                this.saveSettings(s);
    
                try {
                    if (next) mod.onEnable?.();
                    else mod.onDisable?.();
                } catch (err) {
                    SEED.error(`Module "${id}" lifecycle failed`, err);
                }
    
                return true;
            },
    
            toggle(id) {
                return this.setEnabled(id, !this.isEnabled(id));
            },
    
            destroy(id) {
                const mod = this.registry.get(id);
                if (!mod) return;
    
                try { mod.destroy?.(); } catch (err) {
                    SEED.error(`Module "${id}" destroy failed`, err);
                }
    
                if (this.isEnabled(id)) {
                    try { mod.onDisable?.(); } catch (err) {
                        SEED.error(`Module "${id}" onDisable during destroy failed`, err);
                    }
                    const s = this.settings();
                    delete s.modules[id];
                    this.saveSettings(s);
                }
    
                this.registry.delete(id);
                SEED.log(`Module "${id}" destroyed`);
            },
    
            getModuleData(moduleId, key, fallback) {
                const s = this.settings();
                const store = s._moduleData || {};
                const mod = store[moduleId];
                if (!mod || !(key in mod)) return fallback;
                return mod[key];
            },
    
            setModuleData(moduleId, key, value) {
                const s = this.settings();
                if (!s._moduleData) s._moduleData = {};
                if (!s._moduleData[moduleId]) s._moduleData[moduleId] = {};
                s._moduleData[moduleId][key] = value;
                this.saveSettings(s);
            },
    
            register(def) {
                if (!def || !def.id) throw new Error("Module missing id");
                const normalized = {
                    group: "other",
                    defaultEnabled: false,
                    ...def,
                };
                this.registry.set(def.id, normalized);
            },
    
            initAll() {
                for (const mod of this.registry.values()) {
                    if (typeof mod.init === "function") {
                        try { mod.init(); } catch (err) {
                            SEED.error(`Module "${mod.id}" init failed`, err);
                        }
                    }
                }
            },
    
            runAll(ctx) {
                for (const mod of this.registry.values()) {
                    if (!this.isEnabled(mod.id)) continue;
                    if (typeof mod.when === "function" && !mod.when(ctx)) continue;
                    try { mod.run?.(ctx); } catch (err) {
                        SEED.error(`Module "${mod.id}" run failed`, err);
                    }
                }
            },
    
            _mergeDefaults(s) {
                const out = structuredClone(this.defaultSettings);
                if (s && typeof s === "object") {
                    if (s.ui && typeof s.ui === "object") out.ui = { ...out.ui, ...s.ui };
                    if (s.modules && typeof s.modules === "object")
                        out.modules = { ...out.modules, ...s.modules };
                    if (s._moduleData && typeof s._moduleData === "object")
                        out._moduleData = { ...s._moduleData };
                }
                return out;
            },
        };
    })();
    const Core = __SEED_NS__;
    const {
        SEED,
        Semaphore,
        Identity,
        Storage,
        SyncService,
        SyncScheduler,
        EntitySync,
    } = Core;
    const Modules = Core.Modules;

    // ════════════════════════════════════════════════════════════
    // §adapters
    // ════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/market.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/market.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const LANG = (document.documentElement.lang || "").startsWith("en") ? "en" : "cs";
    
        // ── Resource inputs ───────────────────────────────────────────────
        function findSendInputs() {
            const byPartial = Array.from(
                document.querySelectorAll('input[name*="send_res"]'),
            ).filter(el => el && el.type !== "hidden");
            if (byPartial.length >= 3) return byPartial.slice(0, 3);
    
            const a = document.querySelector('input[name="send_res[0]"]');
            const b = document.querySelector('input[name="send_res[1]"]');
            const c = document.querySelector('input[name="send_res[2]"]');
            if (a && b && c) return [a, b, c];
    
            const r1 = document.querySelector('input[name="send_res1"]');
            const r2 = document.querySelector('input[name="send_res2"]');
            const r3 = document.querySelector('input[name="send_res3"]');
            if (r1 && r2 && r3) return [r1, r2, r3];
    
            return [];
        }
    
        function applyResources(stone, wood, ore) {
            const inputs = findSendInputs();
            if (inputs.length !== 3) return;
            inputs[0].value = String(stone);
            inputs[1].value = String(wood);
            inputs[2].value = String(ore);
            for (const el of inputs) {
                el.dispatchEvent(new Event("input", { bubbles: true }));
                el.dispatchEvent(new Event("change", { bubbles: true }));
            }
        }
    
        // ── Available resources / capacity ────────────────────────────────
        function getAvailableResources() {
            const inputs = findSendInputs();
            if (inputs.length !== 3) return [0, 0, 0];
            const row = inputs[0].closest("tr") || inputs[0].closest("table") || document;
            const t = (row.textContent || "").replace(/\s+/g, " ");
            const matches = Array.from(t.matchAll(/\(([\d.]+)\)/g)).map(
                m => Number(String(m[1]).replace(/\./g, "")) || 0,
            );
            if (matches.length >= 3) return matches.slice(0, 3);
            return [0, 0, 0];
        }
    
        function getDonkeyCapacity() {
            const txt = document.body?.textContent || "";
            const m = txt.match(/Maximum transport amount:\s*([\d.]+)/i);
            if (!m) return 0;
            return Number(String(m[1]).replace(/\./g, "")) || 0;
        }
    
        /**
         * Mount the preset button row into the market page.
         * Returns an unmount function.
         *
         * @param {Array<Preset>} presets
         * @param {Function} onApply - called with the preset id
         */
        function mountButtonBar(presets, onApply) {
            const inputs = findSendInputs();
            if (inputs.length !== 3) return () => { };
    
            const table = inputs[0].closest("table.borderlist") || inputs[0].closest("table");
            if (!table) return () => { };
    
            // Remove any stale bar first.
            const existing = document.getElementById("kes-market-presets");
            if (existing) existing.closest("tr")?.remove();
    
            const tr = document.createElement("tr");
            tr.className = "kes_mark_row";
            const td = document.createElement("td");
            td.colSpan = 10;
            const wrap = document.createElement("div");
            wrap.className = "kes_mark_wrap";
            wrap.id = "kes-market-presets";
    
            for (const p of presets) {
                const btn = document.createElement("span");
                btn.className = "kes_mark_btn";
                btn.textContent = p.label;
                btn.dataset.presetId = p.id;
                btn.addEventListener("click", () => onApply(p.id));
                wrap.appendChild(btn);
            }
    
            td.appendChild(wrap);
            tr.appendChild(td);
            const tbody = table.querySelector("tbody") || table;
            tbody.appendChild(tr);
    
            return function unmount() {
                tr.remove();
            };
        }
    
        function highlightActivePreset(presetId) {
            const wrap = document.getElementById("kes-market-presets");
            if (!wrap) return;
            for (const b of wrap.querySelectorAll(".kes_mark_btn")) {
                b.classList.toggle("kes_active", b.dataset.presetId === presetId);
            }
        }
    
        // ── Settlement dropdown (unchanged behavior) ─────────────────────
        function findSettlementSelect() {
            const selects = document.querySelectorAll("select");
            for (const sel of selects) {
                const first = sel.querySelector("option");
                if (!first) continue;
                const text = first.textContent.toLowerCase();
                if (/select settlement|vybrat osadu|vyberte osadu|zvolte osadu|zvolit osadu/i.test(text)) return sel;
            }
            for (const sel of selects) {
                const first = sel.querySelector("option");
                if (first && /osad|settlement/i.test(first.textContent)) return sel;
            }
            return null;
        }
    
        function getMarketXY() {
            let x = document.querySelector('input#send_x, input[name="send_x"]');
            let y = document.querySelector('input#send_y, input[name="send_y"]');
            if (x && y) return { x, y };
    
            for (const form of document.querySelectorAll("form")) {
                let ix = null, iy = null;
                for (const inp of form.querySelectorAll("input")) {
                    const name = (inp.getAttribute("name") || "").toLowerCase();
                    const id = (inp.getAttribute("id") || "").toLowerCase();
                    if (!ix && (name === "x" || name.endsWith("_x") || id === "x" || id.endsWith("_x"))) ix = inp;
                    if (!iy && (name === "y" || name.endsWith("_y") || id === "y" || id.endsWith("_y"))) iy = inp;
                    if (ix && iy) break;
                }
                if (ix && iy) return { x: ix, y: iy };
            }
            return { x: null, y: null };
        }
    
        /**
         * Wires the settlement dropdown so selecting a settlement fills the
         * coordinate inputs. Returns an unmount function.
         */
        function wireSettlementDropdown() {
            const sel = findSettlementSelect();
            if (!sel || sel.dataset.seedSettlementWired) return () => { };
            sel.dataset.seedSettlementWired = "1";
    
            const handler = () => {
                const opt = sel.options[sel.selectedIndex];
                if (!opt) return;
                const m = (opt.textContent || "").match(/\((\d+)\|(\d+)\)/);
                if (!m) return;
                const { x, y } = getMarketXY();
                if (x) {
                    x.value = m[1];
                    x.dispatchEvent(new Event("input", { bubbles: true }));
                    x.dispatchEvent(new Event("change", { bubbles: true }));
                }
                if (y) {
                    y.value = m[2];
                    y.dispatchEvent(new Event("input", { bubbles: true }));
                    y.dispatchEvent(new Event("change", { bubbles: true }));
                }
            };
            sel.addEventListener("change", handler);
    
            return function unmount() {
                sel.removeEventListener("change", handler);
            };
        }
    
        function showAllResources(stone, wood, ore) {
            const cap = getDonkeyCapacity();
            const avail = getAvailableResources();
    
            let s = Math.max(0, Math.min(stone, avail[0] || stone));
            let w = Math.max(0, Math.min(wood, avail[1] || wood));
            let o = Math.max(0, Math.min(ore, avail[2] || ore));
    
            const total = s + w + o;
            if (cap > 0 && total > cap) {
                const k = cap / total;
                s = Math.floor(s * k);
                w = Math.floor(w * k);
                o = Math.floor(o * k);
            }
            return [s, w, o];
        }
    
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.market = {
            LANG,
            findSendInputs,
            applyResources,
            getAvailableResources,
            getDonkeyCapacity,
            mountButtonBar,
            highlightActivePreset,
            findSettlementSelect,
            getMarketXY,
            wireSettlementDropdown,
            showAllResources,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/barracks-research.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/src/barracks-research.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const BTN_ID = "seed-research-all-btn";
    
        // ── Page layout detection ──────────────────────────────────────
        function detectStyle() {
            if (document.querySelector("div.mainBuildModern")) return "modern";
            if (document.querySelector("div.mainBuildList")) return "classicBox";
            if (document.querySelector("table.borderlist")) return "classicTable";
            return null;
        }
    
        function getLinks() {
            const style = detectStyle();
            let links;
            if (style === "modern") {
                links = document.querySelectorAll(
                    "div.mainBuildModern a[href*='a=research'][href*='unit=']"
                );
            } else if (style === "classicBox") {
                links = document.querySelectorAll(
                    "div.mainBuildList div.box a[href*='a=research'][href*='unit=']"
                );
            } else if (style === "classicTable") {
                links = document.querySelectorAll(
                    "table.borderlist a[href*='a=research'][href*='unit=']"
                );
            } else {
                links = [];
            }
            return Array.from(links).map(a => a.getAttribute("href")).filter(Boolean);
        }
    
        // ── Button mount / unmount ─────────────────────────────────────
        /**
         * Inject the button. Returns true if inserted, false if the DOM
         * isn't ready yet (the router will retry).
         */
        function mountButton(onClick) {
            if (document.getElementById(BTN_ID)) return true;
    
            const style = detectStyle();
            if (!style) return false;
    
            const btn = document.createElement("button");
            btn.id = BTN_ID;
            btn.type = "button";
            btn.dataset.layout = style;
            btn.textContent = "⚗ Research All";
    
            btn.addEventListener("click", () => onClick(btn));
    
            // Insert based on layout — same logic as the old code.
            if (style === "modern") {
                const modern = document.querySelector("div.mainBuildModern");
                if (!modern) return false;
                modern.insertBefore(btn, modern.firstChild);
            } else if (style === "classicBox") {
                const buildList = document.querySelector("div.mainBuildList");
                if (!buildList) return false;
                buildList.insertBefore(btn, buildList.firstChild);
            } else if (style === "classicTable") {
                const contentpane = document.querySelector("div.contentpane");
                if (!contentpane) return false;
                const wrap = document.createElement("div");
                wrap.style.cssText = "text-align:center;padding:10px 0;margin-top:5px;";
                wrap.appendChild(btn);
                contentpane.appendChild(wrap);
            }
            return true;
        }
    
        function unmountButton() {
            const existing = document.getElementById(BTN_ID);
            if (!existing) return;
            const wrapper = existing.parentElement;
            if (
                wrapper &&
                wrapper.tagName === "DIV" &&
                wrapper.style.textAlign === "center" &&
                wrapper.children.length === 1
            ) {
                wrapper.remove();
            } else {
                existing.remove();
            }
        }
    
        // ── State ──────────────────────────────────────────────────────
        /**
         * Update button visual state.
         * state: "idle" | "running" | "done" | "partial"
         */
        function setButtonState(btn, state, done = 0, total = 0) {
            if (!btn) return;
            if (state === "running") {
                btn.disabled = true;
                btn.textContent = `Researching ${done} / ${total}...`;
                btn.dataset.state = "running";
            } else if (state === "done") {
                btn.disabled = true;
                btn.textContent = total > 0
                    ? `✓ Queued ${total} research${total !== 1 ? "es" : ""}`
                    : "✓ Nothing to research";
                btn.dataset.state = "done";
            } else if (state === "partial") {
                btn.disabled = false;
                btn.textContent = `⚠ Queued ${done} / ${total} (some failed)`;
                btn.dataset.state = "partial";
            } else {
                // "idle"
                btn.disabled = false;
                btn.textContent = "⚗ Research All";
                delete btn.dataset.state;
            }
        }
    
        // ── Exports ────────────────────────────────────────────────────
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.barracksResearch = {
            detectStyle,
            getLinks,
            mountButton,
            unmountButton,
            setButtonState,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/market-accept.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/market-accept.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const ROW_CLASS = "seed-market-total-row";
    
        function parseResource(text) {
            if (!text) return 0;
            const cleaned = text.replace(/[\s.]/g, "").trim();
            const num = parseInt(cleaned, 10);
            return isNaN(num) ? 0 : num;
        }
    
        function sumResources(table, headerRow) {
            let stone = 0, wood = 0, iron = 0;
            const rows = table.querySelectorAll("tr");
            for (const row of rows) {
                if (row === headerRow) continue;
                if (row.classList.contains(ROW_CLASS)) continue;
                const cells = row.querySelectorAll("td");
                if (cells.length < 6) continue;
                stone += parseResource(cells[3].textContent);
                wood += parseResource(cells[4].textContent);
                iron += parseResource(cells[5].textContent);
            }
            return { stone, wood, iron };
        }
    
        function addTotalRow(table, label, stone, wood, iron) {
            const tbody = table.querySelector("tbody") || table;
            const newRow = document.createElement("tr");
            newRow.className = ROW_CLASS;
            newRow.style.fontWeight = "bold";
            newRow.style.backgroundColor = "#e8e0c8";
    
            const descCell = document.createElement("td");
            descCell.colSpan = 3;
            descCell.style.textAlign = "right";
            descCell.textContent = label;
            newRow.appendChild(descCell);
    
            [stone, wood, iron].forEach((val) => {
                const td = document.createElement("td");
                td.style.textAlign = "right";
                td.textContent = val.toLocaleString();
                newRow.appendChild(td);
            });
    
            tbody.appendChild(newRow);
        }
    
        function processTable(tbl) {
            const headerRow = tbl.querySelector("tr");
            if (!headerRow) return;
    
            const ths = headerRow.querySelectorAll("th");
            if (ths.length < 6) return;
    
            const headerText = (headerRow.textContent || "").toLowerCase();
    
            const isPending =
                headerText.includes("zbývající čas") ||
                headerText.includes("remaining time");
            const isAccepted =
                headerText.includes("doba příjezdu") ||
                headerText.includes("arrival time") ||
                headerText.includes("čas přijetí");
    
            if (!isPending && !isAccepted) return;
    
            // Skip if this table already has a total row
            if (tbl.querySelector(`.${ROW_CLASS}`)) return;
    
            const { stone, wood, iron } = sumResources(tbl, headerRow);
            const label = isPending
                ? (headerText.includes("zbývající") ? "Celkem čekající:" : "Total pending:")
                : (headerText.includes("doba") ? "Celkem přijato:" : "Total accepted:");
    
            addTotalRow(tbl, label, stone, wood, iron);
        }
    
        function augmentTables() {
            const tables = document.querySelectorAll("table.borderlist");
            for (const tbl of tables) {
                processTable(tbl);
            }
        }
    
        function cleanup() {
            document.querySelectorAll(`.${ROW_CLASS}`).forEach((row) => row.remove());
        }
    
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.marketAccept = {
            augmentTables,
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/overview-production.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/overview-production.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const STYLE_ID = "seed-res-warn-style";
        const ALL_CLASSES = ["seed-res-1", "seed-res-2", "seed-res-3", "seed-res-4"];
    
        function parseRes(text) {
            if (!text) return NaN;
            return parseInt(String(text).replace(/[.,]/g, "").trim(), 10);
        }
    
        function levelFor(res, warehouse) {
            const pct = res / warehouse;
            if (pct >= 0.9) return 4;
            if (pct >= 0.75) return 3;
            if (pct >= 0.5) return 2;
            if (pct >= 0.4) return 1;
            return 0;
        }
    
        function highlight() {
            const nameCells = document.querySelectorAll(
                "table.borderlist td.list0, table.borderlist td.list1, table.borderlist td.marked"
            );
            const seenRows = new Set();
    
            for (const td of nameCells) {
                const row = td.closest("tr");
                if (!row || seenRows.has(row)) continue;
                seenRows.add(row);
    
                const cells = row.querySelectorAll("td");
                if (cells.length < 6) continue;
    
                const warehouse = parseRes(cells[5].textContent);
                if (!warehouse || isNaN(warehouse)) continue;
    
                for (const idx of [2, 3, 4]) {
                    const cell = cells[idx];
                    const res = parseRes(cell.textContent);
                    if (isNaN(res)) continue;
                    cell.classList.remove(...ALL_CLASSES);
                    const level = levelFor(res, warehouse);
                    if (level > 0) cell.classList.add(`seed-res-${level}`);
                }
            }
        }
    
        function cleanup() {
            document.getElementById(STYLE_ID)?.remove();
            document.querySelectorAll(
                ".seed-res-1, .seed-res-2, .seed-res-3, .seed-res-4"
            ).forEach(el => el.classList.remove(...ALL_CLASSES));
        }
    
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.overviewProduction = {
            highlight,
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/header-links.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/header-links.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        let observer = null;
    
        function fixLinks() {
            const links = document.querySelectorAll('a[href*="s=overview_villages"]');
            for (const a of links) {
                if (
                    a.closest("#kes-root") ||
                    a.closest('[id^="ara_"]') ||
                    a.closest('[id^="fksp_"]')
                ) continue;
    
                if (a.dataset.defaultTabFixed === "1") continue;
    
                const href = a.getAttribute("href");
                if (href && href.includes("s=overview_villages") && !/[?&]m=/.test(href)) {
                    a.dataset.defaultTabOrig = href;
                    const fixed = href.includes("?")
                        ? href.replace("s=overview_villages", "s=overview_villages&m=2")
                        : href + "&m=2";
                    a.setAttribute("href", fixed);
                    a.dataset.defaultTabFixed = "1";
                }
            }
        }
    
        function restoreLinks() {
            document.querySelectorAll('a[data-default-tab-fixed="1"]').forEach((a) => {
                const orig = a.dataset.defaultTabOrig;
                if (orig) a.setAttribute("href", orig);
                delete a.dataset.defaultTabFixed;
                delete a.dataset.defaultTabOrig;
            });
        }
    
        function startObserver() {
            if (observer) return;
            const target =
                document.querySelector("#header") ||
                document.querySelector(".header") ||
                document.body;
            if (!target) return;
            observer = new MutationObserver(() => fixLinks());
            observer.observe(target, { childList: true, subtree: true });
        }
    
        function stopObserver() {
            if (observer) {
                observer.disconnect();
                observer = null;
            }
        }
    
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.headerLinks = {
            fixLinks,
            restoreLinks,
            startObserver,
            stopObserver,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/quick-notes-village.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/quick-notes-village.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
        const NOTE_ID = "seed-note-village-box";
    
        /**
         * Extract village & player identity from the info_village page.
         * Returns null if the DOM isn't ready yet.
         */
        function extractContext() {
            const villageId = new URL(location.href).searchParams.get("id");
            if (!villageId) return null;
    
            const allPlayerLinks = document.querySelectorAll(
                "a[href*='info_player'][href*='id=']",
            );
            const playerLink = [...allPlayerLinks].find((a) => {
                try {
                    return new URL(a.href).searchParams.get("id") !== "185";
                } catch {
                    return false;
                }
            });
            if (!playerLink) return null;
    
            const playerId = new URL(playerLink.href).searchParams.get("id");
            const playerName = playerLink.textContent.trim();
    
            const attackLink = [...document.querySelectorAll("a")].find(
                (a) => a.href && a.href.includes("attack_planer"),
            );
            if (!attackLink) return null;
    
            return { villageId, playerId, playerName, anchorNode: attackLink };
        }
    
        // ── Find insertion point ───────────────────────────────────────
        function findInsertionPoint(anchorNode) {
            // Walk past any <br> siblings
            let node = anchorNode;
            while (node.nextSibling && node.nextSibling.nodeName === "BR") {
                node = node.nextSibling;
            }
    
            // Preferred: append to the content pane (holds all the actual village info)
            const contentPane = node.closest(".contentpane");
            if (contentPane) {
                return { kind: "contentpane", node: contentPane };
            }
    
            // Fallback 1: if we're inside a table row, insert after it as a sibling <tr>
            const tr = node.closest("tr");
            if (tr && tr.parentNode) {
                return { kind: "row", row: tr };
            }
    
            // Fallback 2: inline insert
            return { kind: "inline", node };
        }
        // ── Note block factory ─────────────────────────────────────────
        function makeNoteBlock({ icon, label, initialValue, maxLen, onSave }) {
            const block = document.createElement("div");
            block.className = "seed-note-block";
    
            const lbl = document.createElement("div");
            lbl.className = "seed-note-label";
            lbl.innerHTML = `<span>${icon}</span><span>${label}</span>`;
    
            const wrap = document.createElement("div");
            wrap.className = "seed-note-wrap";
    
            const ta = document.createElement("textarea");
            ta.className = "seed-note-ta";
            ta.value = initialValue || "";
            ta.rows = 3;
            ta.maxLength = maxLen;
            ta.placeholder = `${label}…`;
    
            const counter = document.createElement("div");
            counter.className = "seed-note-counter";
            counter.textContent = `${(initialValue || "").length}/${maxLen}`;
    
            const savedIndicator = document.createElement("div");
            savedIndicator.className = "seed-note-saved";
            savedIndicator.textContent = "✓ saved";
    
            let hideTimer;
            const save = () => {
                const val = ta.value.trim();
                onSave(val);
                savedIndicator.classList.add("show");
                clearTimeout(hideTimer);
                hideTimer = setTimeout(
                    () => savedIndicator.classList.remove("show"),
                    1500,
                );
            };
    
            ta.addEventListener("input", () => {
                counter.textContent = `${ta.value.length}/${maxLen}`;
            });
            ta.addEventListener("blur", save);
            ta.addEventListener("keydown", (e) => {
                if (e.key === "Enter" && e.ctrlKey) {
                    save();
                    ta.blur();
                }
            });
    
            wrap.appendChild(ta);
            wrap.appendChild(counter);
            wrap.appendChild(savedIndicator);
            block.appendChild(lbl);
            block.appendChild(wrap);
            return block;
        }
    
        // ── Mount ──────────────────────────────────────────────────────
        /**
         * Mount the village note box.
         *
         * @param {Object} ctx
         *        { villageId, playerId, playerName, anchorNode }
         * @param {Object} data
         *        { villageNote, playerNote, onSaveVillage, onSavePlayer }
         * @returns {Function} unmount
         */
        function mount(ctx, data) {
            if (document.getElementById(NOTE_ID)) return () => { };
    
            const { villageId, playerId, playerName, anchorNode } = ctx;
    
            const insertionPoint = findInsertionPoint(anchorNode);
    
            const container = document.createElement("div");
            container.id = NOTE_ID;
    
            const header = document.createElement("div");
            header.className = "seed-note-header";
            header.innerHTML = `<span>📝 Notes</span><span class="seed-note-chevron">▼</span>`;
    
            const body = document.createElement("div");
            body.className = "seed-note-body";
            body.style.display = "none";
    
            const hasAny = !!(data.villageNote || data.playerNote);
            let expanded = hasAny;
            body.style.display = expanded ? "block" : "none";
            header.querySelector(".seed-note-chevron").textContent = expanded ? "▲" : "▼";
    
            header.addEventListener("click", () => {
                expanded = !expanded;
                body.style.display = expanded ? "block" : "none";
                header.querySelector(".seed-note-chevron").textContent = expanded ? "▲" : "▼";
            });
    
            body.appendChild(makeNoteBlock({
                icon: "🏰",
                label: "Village note",
                initialValue: data.villageNote,
                maxLen: 500,
                onSave: (val) => data.onSaveVillage(villageId, val),
            }));
    
            if (playerId) {
                const divider = document.createElement("hr");
                divider.className = "seed-note-divider";
                body.appendChild(divider);
    
                body.appendChild(makeNoteBlock({
                    icon: "👤",
                    label: playerName,
                    initialValue: data.playerNote,
                    maxLen: 500,
                    onSave: (val) => data.onSavePlayer(playerId, val),
                }));
            }
    
            container.appendChild(header);
            container.appendChild(body);
    
            // ── Insert properly into the DOM ──────────────────────────
            if (insertionPoint.kind === "contentpane") {
                // Append inside the content pane — same container as the game's
                // own village info table and action links.
                insertionPoint.node.appendChild(container);
            } else if (insertionPoint.kind === "row") {
                const newTr = document.createElement("tr");
                const newTd = document.createElement("td");
                newTd.colSpan = 100;
                newTd.className = "seed-note-cell";
                newTd.appendChild(container);
                newTr.appendChild(newTd);
                insertionPoint.row.parentNode.insertBefore(
                    newTr,
                    insertionPoint.row.nextSibling,
                );
            } else {
                insertionPoint.node.after(container);
            }
    
            return function unmount() {
                // Simple removal — no wrapper cleanup needed since the container
                // is now a direct child of `.contentpane`.
                container.remove();
            };
        }
    
        function unmount() {
            document.getElementById(NOTE_ID)?.remove();
        }
    
        function cleanup() {
            unmount();
        }
    
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.quickNotesVillage = {
            extractContext,
            mount,
            unmount,
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/quick-notes-map.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/quick-notes-map.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
        const CHIP_CLASS = "seed-note-chip";
        const INIT_ATTR = "data-seed-note-init";
    
        /**
         * Extract the village ID from a map tile.
         * Returns null if not a linkable tile.
         */
        function tileVillageId(td) {
            const a = td.querySelector("a[href*='info_village']");
            if (!a) return null;
            try {
                return new URL(a.href).searchParams.get("id");
            } catch {
                return null;
            }
        }
    
        /**
         * Mount note chips on all occupied tiles.
         *
         * @param {Function} getNote - (villageId) => string | null
         * @returns {Function} unmount
         */
        function mount(getNote) {
    
            const touched = [];
    
            document.querySelectorAll("td.occupied").forEach((td) => {
                if (td.getAttribute(INIT_ATTR)) return;
    
                const vid = tileVillageId(td);
                if (!vid) return;
    
                // Mark as initialized regardless of whether we add a chip,
                // so we don't re-scan it on every tick.
                td.setAttribute(INIT_ATTR, "1");
                touched.push(td);
    
                const note = getNote(vid);
                if (!note) return;
    
                td.style.position = "relative";
                const chip = document.createElement("div");
                chip.className = CHIP_CLASS;
                chip.textContent =
                    "📝 " + note.slice(0, 12) + (note.length > 12 ? "…" : "");
                chip.title = note;
                td.appendChild(chip);
            });
    
            return function unmount() {
                touched.forEach((td) => {
                    td.querySelector(`.${CHIP_CLASS}`)?.remove();
                    td.removeAttribute(INIT_ATTR);
                    if (td.style.position === "relative") {
                        td.style.position = "";
                    }
                });
            };
        }
    
        function cleanup() {
            document.querySelectorAll(`.${CHIP_CLASS}`).forEach((chip) => chip.remove());
            document.querySelectorAll(`[${INIT_ATTR}]`).forEach((td) => {
                td.removeAttribute(INIT_ATTR);
                if (td.style.position === "relative") {
                    td.style.position = "";
                }
            });
        }
    
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.quickNotesMap = {
            mount,
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/group-membership.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/group-membership.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const WIDGET_ID = "seed-group-membership-widget";
        const STATUS_ID = "seed-group-status";
    
        // ── Session / URL helpers ──────────────────────────────────────
        function getAv() {
            const m = location.href.match(/[?&]av=([^&]+)/);
            return m ? "&av=" + m[1] : "";
        }
    
        function getSessionToken() {
            try {
                if (window.csrf_token) return window.csrf_token;
            } catch { }
            const h = document.querySelector('input[name="h"]');
            if (h?.value) return h.value;
            for (const form of document.querySelectorAll("form")) {
                const input = form.querySelector('input[name="h"]');
                if (input?.value) return input.value;
            }
            return null;
        }
    
        // ── Anchor detection ───────────────────────────────────────────
        /**
         * Find the "group membership" popup link on the Settlement view.
         * Returns null if not present (page not ready / different layout).
         */
        function findAnchor() {
            return [...document.querySelectorAll("span.click")].find((el) =>
                el.getAttribute("onclick")?.includes("s=groups"),
            ) || null;
        }
    
        /**
         * Read the current village ID from the URL.
         * Returns null if absent.
         */
        function getVillageId() {
            return new URL(location.href).searchParams.get("village") || null;
        }
    
        // ── Popup parsing ──────────────────────────────────────────────
        /**
         * Parse the popup HTML fetched from the game and extract the group list.
         * Returns [] if nothing found.
         */
        function parseGroups(html) {
            const doc = new DOMParser().parseFromString(html, "text/html");
            const tds = doc.querySelectorAll("table.borderlist tr > td");
            const groups = [];
            tds.forEach((td) => {
                const input = td.querySelector("input");
                const name = td.textContent.trim();
                if (!input || !name) return;
                groups.push({ id: input.value, name, checked: input.checked });
            });
            return groups;
        }
    
        // ── URLs ───────────────────────────────────────────────────────
        function popupUrl(villageId) {
            return `/popup.php?s=groups&m=village&village_id=${villageId}${getAv()}`;
        }
    
        function saveUrl(villageId) {
            return `/popup.php?s=groups&m=village&inta=modifyVillageGroups&village_id=${villageId}${getAv()}`;
        }
    
        // ── Mount ──────────────────────────────────────────────────────
        /**
         * Replace the anchor cell's contents with inline checkboxes.
         *
         * @param {HTMLElement} anchor - the popup link `<span class="click">`
         * @param {Array}       groups - [{ id, name, checked }]
         * @param {Function}    onToggle - (checkedIds: string[]) => Promise<void>
         * @returns {Function} unmount
         */
        function mount(anchor, groups, onToggle) {
            if (document.getElementById(WIDGET_ID)) return () => { };
    
            const wrapper = document.createElement("span");
            wrapper.id = WIDGET_ID;
            wrapper.style.cssText = "margin-left: 6px;";
    
            groups.forEach((g) => {
                const label = document.createElement("label");
                label.style.cssText =
                    "margin-right: 10px; cursor: pointer; font-weight: normal;";
    
                const cb = document.createElement("input");
                cb.type = "checkbox";
                cb.value = g.id;
                cb.checked = g.checked;
                cb.style.cssText = "margin-right: 3px; cursor: pointer;";
    
                cb.addEventListener("change", () => {
                    const checked = [...wrapper.querySelectorAll("input:checked")]
                        .map((c) => c.value);
                    onToggle(checked);
                });
    
                label.appendChild(cb);
                label.appendChild(document.createTextNode(g.name));
                wrapper.appendChild(label);
            });
    
            const status = document.createElement("span");
            status.id = STATUS_ID;
            status.textContent = "✓ saved";
            status.style.cssText =
                "color: #4a9; font-size: 11px; opacity: 0; transition: opacity 0.3s; margin-left: 4px;";
            wrapper.appendChild(status);
    
            // Replace the anchor's cell contents (preserving the "label:" prefix)
            const cell = anchor.closest("td");
            if (!cell) return () => { };
    
            const originalHTML = cell.innerHTML;
    
            cell.innerHTML = "";
            const labelSpan = document.createElement("span");
            labelSpan.textContent = anchor.textContent.trim() + ": ";
            cell.appendChild(labelSpan);
            cell.appendChild(wrapper);
    
            return function unmount() {
                if (cell) cell.innerHTML = originalHTML;
            };
        }
    
        /**
         * Flash the "✓ saved" indicator.
         */
        function flashSaved() {
            const status = document.getElementById(STATUS_ID);
            if (!status) return;
            status.style.opacity = "1";
            setTimeout(() => {
                status.style.opacity = "0";
            }, 1500);
        }
    
        /**
         * Is the widget already mounted for the current page?
         */
        function isMounted() {
            return !!document.getElementById(WIDGET_ID);
        }
    
        function cleanup() {
            document.getElementById(WIDGET_ID)?.remove();
            document.getElementById(STATUS_ID)?.remove();
        }
    
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.groupMembership = {
            WIDGET_ID,
            findAnchor,
            getVillageId,
            parseGroups,
            popupUrl,
            saveUrl,
            getSessionToken,
            mount,
            flashSaved,
            isMounted,
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/forum-village-fix.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/forum-village-fix.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const FIXED_ATTR = "data-village-fixed";
    
        let observer = null;
    
        // ── Village ID detection ───────────────────────────────────────
        /**
         * Best-effort detection of the current village ID from any of the
         * places the game exposes it. Returns string | null.
         */
        function detectCurrentVillageId() {
            const urlParams = new URLSearchParams(location.search);
            const urlVid = urlParams.get("village");
            if (urlVid && /^\d+$/.test(urlVid)) return urlVid;
    
            try {
                if (window.game_data?.village?.id) {
                    return String(window.game_data.village.id);
                }
            } catch { }
    
            const dropdown = document.getElementById("village_drop_down");
            if (dropdown?.value && /^\d+$/.test(dropdown.value)) {
                return dropdown.value;
            }
    
            const headerLink = document.querySelector(
                '.villageName a[href*="village="], ' +
                '#village_header a[href*="village="], ' +
                'a[href*="s=overview_villages&village="]'
            );
            if (headerLink) {
                const m = headerLink.getAttribute("href").match(/village=(\d+)/);
                if (m) return m[1];
            }
    
            try {
                if (typeof window.village_id !== "undefined" &&
                    /^\d+$/.test(String(window.village_id))) {
                    return String(window.village_id);
                }
                if (typeof window.currentVillage !== "undefined" &&
                    /^\d+$/.test(String(window.currentVillage))) {
                    return String(window.currentVillage);
                }
            } catch { }
    
            try {
                for (const script of document.querySelectorAll("script:not([src])")) {
                    const match = script.textContent.match(/\bvillage\s*=\s*['"]?(\d+)['"]?[;,]/);
                    if (match) return match[1];
                }
            } catch { }
    
            return null;
        }
    
        // ── Link fixing ────────────────────────────────────────────────
        /**
         * Rewrite every `village=&…` link on the page to embed the given ID.
         * Idempotent — links already fixed are skipped.
         *
         * @param {string} villageId
         */
        function fixAll(villageId) {
            if (!villageId) return;
    
            document.querySelectorAll('a[href*="village="]').forEach((link) => {
                if (link.dataset.villageFixed === "1") return;
    
                const href = link.getAttribute("href");
                if (!href) return;
    
                if (href.includes("village=&") || href.includes("village=&amp;")) {
                    link.setAttribute(
                        "href",
                        href.replace(
                            /village=(&(?:amp;)?)?/,
                            "village=" + villageId + "&"
                        )
                    );
                    link.dataset.villageFixed = "1";
                }
            });
        }
    
        // ── Observer ───────────────────────────────────────────────────
        /**
         * Start the MutationObserver that re-runs fixAll on DOM changes.
         * Idempotent.
         *
         * @param {Function} getVillageId - () => string | null
         */
        function startObserver(getVillageId) {
            if (observer) return;
    
            observer = new MutationObserver(() => {
                const vid = getVillageId();
                if (vid) fixAll(vid);
            });
            observer.observe(document.body, { childList: true, subtree: true });
        }
    
        function stopObserver() {
            if (observer) {
                observer.disconnect();
                observer = null;
            }
        }
    
        // ── Cleanup ────────────────────────────────────────────────────
        /**
         * Undo every link we fixed, restoring `village=&…`.
         */
        function restoreLinks() {
            document.querySelectorAll(`a[${FIXED_ATTR}="1"]`).forEach((link) => {
                const href = link.getAttribute("href");
                if (href) {
                    link.setAttribute(
                        "href",
                        href.replace(/village=\d+&/, "village=&")
                    );
                }
                link.removeAttribute(FIXED_ATTR);
            });
        }
    
        function cleanup() {
            stopObserver();
            restoreLinks();
        }
    
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.forumVillageFix = {
            detectCurrentVillageId,
            fixAll,
            startObserver,
            stopObserver,
            restoreLinks,
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/troop-points.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/troop-points.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
        const WRAP_CLASS = "kes_tp_wrap";
        const TP_ROW_ATTR = "data-kes-tp";
        const TP_ROW_ID = "kes_getAllyTroopPoints";
    
        const _escDiv = document.createElement("div");
        function escapeHtml(str) {
            _escDiv.textContent = str;
            return _escDiv.innerHTML;
        }
    
        function prettyNumber(n) {
            const s = String(Math.floor(Number(n) || 0));
            return s.replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1.");
        }
    
        function textNum(s) {
            return Number(String(s || "0").replace(/[.,]/g, "").trim()) || 0;
        }
    
        // ── Table detection (local + remote docs) ──────────────────────
        function findPropertiesTableFromDoc(doc) {
            const tables = Array.from(doc.querySelectorAll("table.borderlist"));
            let best = null;
            let bestScore = -1;
            for (const t of tables) {
                const rows = Array.from(t.querySelectorAll("tr"));
                if (rows.length < 2) continue;
                const hasTwoCols = rows.some(r => r.querySelectorAll("td").length === 2);
                if (!hasTwoCols) continue;
                const tText = (t.textContent || "").toLowerCase();
                if (
                    tText.includes("properties") || tText.includes("vlastnosti") ||
                    tText.includes("jméno:") || tText.includes("name:") ||
                    tText.includes("tag:") || tText.includes("body") ||
                    tText.includes("points") || tText.includes("rank")
                ) {
                    return t;
                }
                const score = rows.filter(r => r.querySelectorAll("td").length === 2).length;
                if (score > bestScore) {
                    bestScore = score;
                    best = t;
                }
            }
            return best || tables[0] || null;
        }
    
        function findSettlementsTableFromDoc(doc) {
            const tables = Array.from(doc.querySelectorAll("table.borderlist"));
            let bestCoordCount = -1;
            let bestTable = null;
    
            for (const t of tables) {
                const rows = Array.from(t.querySelectorAll("tr"));
                if (rows.length < 2) continue;
    
                const tText = (t.textContent || "").toLowerCase();
                if (
                    tText.includes("properties") || tText.includes("vlastnosti") ||
                    tText.includes("points:") || tText.includes("rank:")
                ) continue;
    
                let coordCount = 0;
                for (const row of rows) {
                    const cells = row.querySelectorAll("td");
                    if (cells.length >= 3) {
                        const coordText = (cells[1]?.textContent || "").trim();
                        if (coordText.match(/\d{3}\|\d{3}/)) coordCount++;
                    }
                }
                if (coordCount > bestCoordCount) {
                    bestCoordCount = coordCount;
                    bestTable = t;
                }
    
                const headerRow = rows.find(r => r.querySelector("th"));
                if (headerRow) {
                    const thText = (headerRow.textContent || "").toLowerCase();
                    if (
                        (thText.includes("settlements") || thText.includes("osady") || thText.includes("sídla")) &&
                        (thText.includes("coordinates") || thText.includes("koordináty"))
                    ) return t;
                }
            }
            return bestTable || null;
        }
    
        function findPropertiesTable() {
            return findPropertiesTableFromDoc(document);
        }
    
        // ── Remote doc scraping ────────────────────────────────────────
        function extractPlayerNameFromPlayerDoc(doc) {
            const h1 = doc.querySelector("h1");
            let t = (h1?.textContent || "").trim();
            t = t.replace(/^(player|jugador|spieler|joueur|игрок|hráč)\s*:?\s+/i, "");
            t = t.replace(/\(.*?\)\s*$/, "").trim();
            if (t) return t;
    
            const props = findPropertiesTableFromDoc(doc);
            if (props) {
                const rows = Array.from(props.querySelectorAll("tr"));
                for (const r of rows) {
                    const low = (r.textContent || "").toLowerCase();
                    if (low.includes("jméno:") || low.includes("name:") || low.includes("nombre:")) {
                        const td = r.querySelector("td:last-child");
                        const v = (td?.textContent || "").trim();
                        if (v) return v;
                    }
                }
            }
            return "Unknown";
        }
    
        function calculateTroopScoreFromDoc(doc) {
            const propsTable = findPropertiesTableFromDoc(doc);
            const cityTable = findSettlementsTableFromDoc(doc);
            if (!propsTable || !cityTable) return [0, 0];
    
            const cleanLabel = raw => (raw || "").replace(/:$/, "").replace(/[\s\u00A0]+/g, " ").trim().toLowerCase();
    
            const findPropValueExact = exactLabels => {
                const rows = Array.from(propsTable.querySelectorAll("tr"));
                for (const r of rows) {
                    const cells = r.querySelectorAll("td");
                    if (cells.length < 2) continue;
                    const label = cleanLabel(cells[0].textContent);
                    if (exactLabels.has(label)) return textNum(cells[1].textContent);
                }
                return 0;
            };
    
            let totalScore = findPropValueExact(new Set(["points", "punkte", "puntos", "body"]));
            let cities = findPropValueExact(new Set(["settlements", "osady", "sídla", "stadt", "aldea"]));
    
            if (!totalScore || !cities) {
                const rows = Array.from(propsTable.querySelectorAll("tr"));
                for (const r of rows) {
                    const cells = r.querySelectorAll("td");
                    if (cells.length < 2) continue;
                    const label = cleanLabel(cells[0].textContent);
    
                    if (
                        !totalScore &&
                        (label.includes("point") || label.includes("body")) &&
                        !label.includes("average") &&
                        !label.includes("settlement") &&
                        !label.includes("osad")
                    ) {
                        totalScore = textNum(cells[1].textContent);
                    }
                    if (
                        !cities &&
                        (label.includes("settlement") || label.includes("osad") || label.includes("sídl")) &&
                        !label.includes("average") &&
                        !label.includes("point")
                    ) {
                        cities = textNum(cells[1].textContent);
                    }
                    if (totalScore && cities) break;
                }
            }
    
            if (!totalScore && !cities) return [0, 0];
    
            let bonusScore = 2250 * (cities - 1);
            if (bonusScore < 0) bonusScore = 0;
            const troopScoreMax = 10000 * cities;
    
            const rows = Array.from(cityTable.querySelectorAll("tr"));
            let startIndex = -1;
            for (let i = 0; i < rows.length; i++) {
                if (rows[i].querySelector("th:last-child")) { startIndex = i; break; }
            }
            if (startIndex < 0) startIndex = 0;
    
            let cityScore = 0;
            for (let i = startIndex + 1; i < rows.length; i++) {
                const lastTd = rows[i].querySelector("td:last-child");
                if (lastTd) cityScore += textNum(lastTd.textContent);
            }
    
            return [totalScore - (bonusScore + cityScore), troopScoreMax];
        }
    
        // ── Member table parsing ───────────────────────────────────────
        function pickMembersTable(membersDoc) {
            const tables = Array.from(membersDoc.querySelectorAll("table.borderlist"));
            let best = null;
            let bestCount = 0;
            for (const t of tables) {
                const links = t.querySelectorAll('a[href*="s=info_player"]');
                if (links.length > bestCount) {
                    bestCount = links.length;
                    best = t;
                }
            }
            return best;
        }
    
        function parsePlayerIdFromHref(href) {
            try {
                const u = new URL(href, location.origin);
                if (u.searchParams.get("s") !== "info_player") return null;
                const id = u.searchParams.get("id");
                return id ? String(id) : null;
            } catch {
                if (!String(href).match(/[?&]s=info_player\b/)) return null;
                const idm = String(href).match(/[?&]id=(\d+)/);
                return idm ? idm[1] : null;
            }
        }
    
        /**
         * Parse the alliance-members page and return the list of member
         * profile hrefs (deduped, in DOM order).
         */
        function parseMemberHrefs(membersHtml) {
            const membersDoc = new DOMParser().parseFromString(membersHtml, "text/html");
            const membersTable = pickMembersTable(membersDoc);
            if (!membersTable) return [];
    
            const anchors = Array.from(membersTable.querySelectorAll('a[href*="s=info_player"]'));
            const hrefs = [];
            const seen = new Set();
            for (const a of anchors) {
                const href = a.getAttribute("href");
                if (!href) continue;
                const pid = parsePlayerIdFromHref(href);
                if (!pid || seen.has(pid)) continue;
                seen.add(pid);
                hrefs.push(href);
            }
            return hrefs;
        }
    
        /**
         * Given a player profile HTML, return { name, score: [tp, max] }.
         */
        function parsePlayerProfile(html) {
            const doc = new DOMParser().parseFromString(html, "text/html");
            return {
                name: extractPlayerNameFromPlayerDoc(doc),
                score: calculateTroopScoreFromDoc(doc),
            };
        }
    
        // ── Local DOM: player info page ────────────────────────────────
        function injectPlayerLine() {
            const table = findPropertiesTable();
            if (!table) return;
            if (table.querySelector(`[${TP_ROW_ATTR}="1"]`)) return;
    
            const [tp, max] = calculateTroopScoreFromDoc(document);
            const pct = max > 0 ? (tp / max) * 100 : 0;
    
            const tr = document.createElement("tr");
            tr.setAttribute(TP_ROW_ATTR, "1");
            tr.innerHTML = `<td>Trooppoints:</td><td>${prettyNumber(tp)} (${pct.toFixed(2)}%)</td>`;
            table.appendChild(tr);
        }
    
        function getAllianceMembersLink() {
            const table = findPropertiesTable();
            if (!table) return null;
            const a = table.querySelector('a[href*="info_member"]');
            return a?.getAttribute("href") || null;
        }
    
        function getAllianceName() {
            const table = findPropertiesTable();
            if (!table) return "";
            const rows = Array.from(table.querySelectorAll("tr"));
            for (const r of rows) {
                const low = (r.textContent || "").toLowerCase().trim();
                if (low.startsWith("jméno") || low.startsWith("name") || low.startsWith("název")) {
                    const td = r.querySelector("td:last-child");
                    return (td?.textContent || "").trim();
                }
            }
            return (document.querySelector("h1")?.textContent || "").trim();
        }
    
        /**
         * Insert the "Calculate trooppoints of alliance" row.
         * Returns handles with setOnClick / setProgress / setCancelPending / remove.
        */
        function injectAllianceLine() {
            const table = findPropertiesTable();
            if (!table) return null;
            if (table.querySelector(`#${TP_ROW_ID}`)) return null;
    
            const tr = document.createElement("tr");
            tr.innerHTML = `<td colspan="2"><span id="${TP_ROW_ID}" class="kes_tp_btnlike">Calculate trooppoints of alliance</span></td>`;
            table.appendChild(tr);
    
            const btn = tr.querySelector(`#${TP_ROW_ID}`);
            let wired = false;
    
            return {
                tr,
    
                setOnClick(fn) {
                    if (wired) return;
                    wired = true;
                    btn.addEventListener("click", () => fn(), { once: true });
                },
    
                setProgress(done, total) {
                    tr.innerHTML = `<td class="kes_tp_cell-nowrap">Loading: ${done}/${total}</td><td class="kes_tp_cell-nowrap">
                    <span class="kes_progressOuter"><span id="kes_progress" class="kes_progressInner"></span></span>
                    <span id="kes_cancel" class="kes_tp_cancel">Cancel</span></td>`;
                    const bar = tr.querySelector("#kes_progress");
                    if (bar) bar.style.width = `${total > 0 ? (done * 100) / total : 0}%`;
                },
    
                setCancelPending() {
                    const el = tr.querySelector("#kes_cancel");
                    if (!el) return;
                    el.textContent = "Canceling…";
                    el.classList.add("is-pending");
                },
    
                getCancelButton() {
                    return tr.querySelector("#kes_cancel");
                },
    
                remove() {
                    tr.remove();
                },
            };
        }
    
        // ── Local DOM: alliance results table ──────────────────────────
        /**
         * Render the "alliance trooppoints" wrap under the properties table.
         *
         * @param {string} allyName
         * @param {Array<[string, [number, number]]>} allyTroopPoints
         */
        function showAllianceData(allyName, allyTroopPoints) {
            document.querySelectorAll(`.${WRAP_CLASS}`).forEach(n => n.remove());
            document.querySelectorAll(".seed_coords_wrap").forEach(n => n.remove());
            document.querySelectorAll(".seed_coords_wrap_player").forEach(n => n.remove());
    
            allyTroopPoints.sort((a, b) => (b[1][0] || 0) - (a[1][0] || 0));
    
            let allTroopPoints = 0;
            let allDenom = 0;
    
            const wrap = document.createElement("div");
            wrap.className = WRAP_CLASS;
    
            const toggle = document.createElement("span");
            toggle.className = "kes_tp_btnlike";
            toggle.textContent = "(kes) Show as BB-Code";
    
            const bb = document.createElement("textarea");
            bb.className = "kes_bbcode_box";
    
            const table = document.createElement("table");
            table.className = "borderlist kes_tp_table";
    
            const head = document.createElement("tr");
            head.innerHTML = `<th>Player</th><th>Trooppoints</th>`;
            table.appendChild(head);
    
            let bbText = `[b]${allyName || "Alliance"}[/b]\n`;
    
            for (const [name, score] of allyTroopPoints) {
                const tp = score?.[0] || 0;
                const denom = score?.[1] || 0;
                const pct = denom > 0 ? (tp / denom) * 100 : 0;
                allTroopPoints += tp;
                allDenom += denom;
                const tr = document.createElement("tr");
                tr.innerHTML = `<td>${escapeHtml(name)}</td><td>${prettyNumber(tp)} (${pct.toFixed(2)}%)</td>`;
                table.appendChild(tr);
                bbText += `[b]${name}[/b] ${prettyNumber(tp)} (${pct.toFixed(2)}%)\n`;
            }
    
            const overallPct = allDenom > 0 ? (allTroopPoints / allDenom) * 100 : 0;
            const overall = document.createElement("tr");
            overall.innerHTML = `<th>Overall</th><th>${prettyNumber(allTroopPoints)} (${overallPct.toFixed(2)}%)</th>`;
            table.appendChild(overall);
            bbText += `\n[b]Overall[/b] ${prettyNumber(allTroopPoints)} (${overallPct.toFixed(2)}%)\n`;
            bb.value = bbText;
    
            toggle.addEventListener("click", () => {
                const on = bb.style.display !== "none" && bb.style.display !== "";
                bb.style.display = on ? "none" : "block";
                if (!on) { bb.focus(); bb.select(); }
            });
    
            wrap.appendChild(toggle);
            wrap.appendChild(table);
            wrap.appendChild(bb);
            const anchor = findPropertiesTable()?.parentElement || document.body;
            anchor.appendChild(wrap);
        }
    
        // ── Cleanup ────────────────────────────────────────────────────
        function cleanup() {
            document.querySelectorAll(`[${TP_ROW_ATTR}="1"]`).forEach(el => el.remove());
            document.querySelectorAll(`#${TP_ROW_ID}`).forEach(el => el.remove());
            document.querySelectorAll(`.${WRAP_CLASS}`).forEach(el => el.remove());
            document.querySelectorAll(".seed_coords_wrap, .seed_coords_wrap_player").forEach(el => el.remove());
        }
    
        // ── Exports ────────────────────────────────────────────────────
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.troopPoints = {
            prettyNumber,
    
            // local page scraping
            injectPlayerLine,
            getAllianceMembersLink,
            getAllianceName,
            injectAllianceLine,
            showAllianceData,
    
            // remote doc parsing
            parseMemberHrefs,
            parsePlayerProfile,
    
            // lifecycle
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/settlement-navigator.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/settlement-navigator.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const NAV_BAR_ID = "seed-nav-corridor";
    
        // ── URL helpers ────────────────────────────────────────────────
        function getCurrentVid() {
            try {
                return new URLSearchParams(location.search).get("village") || "";
            } catch {
                return "";
            }
        }
    
        /**
         * Return the current page's query params as a string, minus `village=`.
         * Used to preserve context (e.g. `s=...`, `m=...`) when building
         * prev/next hrefs.
         */
        function getPageParamsSuffix() {
            const params = new URLSearchParams(location.search);
            const out = [];
            for (const [k, v] of params) {
                if (k === "village") continue;
                out.push(`${k}=${encodeURIComponent(v)}`);
            }
            return out.length ? "&" + out.join("&") : "";
        }
    
        /**
         * Rewrite the game's left/right village arrows in `.villageName`
         * to point at our custom prev/next hrefs.
         */
        function patchGameArrows(prevHref, nextHref) {
            const container = document.querySelector(".villageName");
            if (!container) return;
    
            // Right arrow(s)
            for (const a of container.querySelectorAll("a")) {
                const img = a.querySelector("img");
                if (img && (img.getAttribute("src") || "").includes("arrow_right")) {
                    a.setAttribute("href", nextHref);
                }
            }
    
            // Left arrow — may or may not be wrapped in an <a>
            for (const img of container.querySelectorAll("img")) {
                const src = img.getAttribute("src") || "";
                if (!src.includes("arrow_left")) continue;
    
                if (img.parentElement?.tagName === "A") {
                    img.parentElement.setAttribute("href", prevHref);
                } else {
                    const a = document.createElement("a");
                    a.setAttribute("href", prevHref);
                    img.parentNode.insertBefore(a, img);
                    a.appendChild(img);
                }
                break;
            }
        }
    
        // ── Custom nav bar ─────────────────────────────────────────────
        function removeNavBar() {
            document.getElementById(NAV_BAR_ID)?.remove();
        }
    
        /**
         * Mount (or update) the custom nav bar.
         *
         * @param {Object} info
         *   {
         *     prevHref, prevName,
         *     nextHref, nextName,
         *     position, total,
         *   }
         */
        function mountNavBar(info) {
            let bar = document.getElementById(NAV_BAR_ID);
            if (!bar) {
                bar = document.createElement("div");
                bar.id = NAV_BAR_ID;
                const infobar = document.querySelector(".villageInfobar");
                if (infobar) {
                    infobar.parentNode.insertBefore(bar, infobar.nextSibling);
                } else {
                    document.body.insertBefore(bar, document.body.firstChild);
                }
            }
    
            bar.innerHTML = `
                <a href="${info.prevHref}" class="snc-door snc-prev" title="${info.prevName}">
                    <span class="snc-arrow">\u25C2</span>
                    <span class="snc-label">${info.prevName}</span>
                </a>
                <span class="snc-current">
                    <span class="snc-pos">${info.position} / ${info.total}</span>
                </span>
                <a href="${info.nextHref}" class="snc-door snc-next" title="${info.nextName}">
                    <span class="snc-label">${info.nextName}</span>
                    <span class="snc-arrow">\u25B8</span>
                </a>`;
        }
    
        // ── Village discovery (remote doc parsing) ─────────────────────
        /**
         * Parse the `info_player` page for the player's villages.
         * Returns Array<{ vid, name, coords }>.
         */
        function parsePlayerVillagesFromHtml(html) {
            const doc = new DOMParser().parseFromString(html, "text/html");
            const villages = [];
            const links = doc.querySelectorAll(
                'a[href*="s=info_village"][href*="id="]',
            );
    
            for (const a of links) {
                const id = (a.getAttribute("href") || "").match(/[?&]id=(\d+)/)?.[1];
                if (!id) continue;
                const name = a.textContent.trim() || id;
    
                const row = a.closest("tr");
                let coords = "";
                if (row) {
                    const cells = row.querySelectorAll("td");
                    if (cells.length >= 2) {
                        const m = (cells[1].textContent || "").match(
                            /(\d{2,3})\s*\|\s*(\d{2,3})/
                        );
                        if (m) coords = m[0];
                    }
                }
                villages.push({ vid: id, name, coords });
            }
            return villages;
        }
    
        function playerInfoUrl(villageId) {
            return `/?village=${villageId}&s=info_player`;
        }
    
        // ── Cleanup ────────────────────────────────────────────────────
        function cleanup() {
            removeNavBar();
        }
    
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.settlementNavigator = {
            NAV_BAR_ID,
    
            getCurrentVid,
            getPageParamsSuffix,
    
            // game arrow patching
            patchGameArrows,
    
            // custom nav bar
            mountNavBar,
            removeNavBar,
    
            // remote doc parsing
            playerInfoUrl,
            parsePlayerVillagesFromHtml,
    
            // lifecycle
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/silent-spy-sender.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/silent-spy-sender.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        // ── DOM IDs (stable across the UI's lifetime) ──────────────────
        const IDS = {
            toggle: "seed_spy_toggle",
            toolbox: "seed_spy_toolbox",
            status: "seed_spy_status",
            progressBar: "seed_spy_progress_bar",
            progressText: "seed_spy_progress_text",
            btnStart: "seed_spy_start_btn",
            btnPause: "seed_spy_pause_btn",
            btnStop: "seed_spy_stop_btn",
            spyCount: "seed_spy_count",
            coords: "seed_spy_coords",
            minPtsInput: "seed_spy_min_pts",
            filterLabel: "seed_spy_filter_label",
            multiCount: "seed_spy_multi_count",
            multiDelay: "seed_spy_multi_delay",
            debugCheckbox: "seed_spy_debug_checkbox",
            coordCounter: "seed_spy_coord_counter",
        };
    
        const STYLE_ID = "seed_spy_style";
    
        // ── Low-level element helpers ──────────────────────────────────
        function ID(id) { return document.getElementById(id); }
        function getNumber(id) {
            const v = ID(id)?.value ?? "0";
            const n = parseInt(v, 10);
            return Number.isFinite(n) ? n : 0;
        }
    
        // ── Points / coordinate extraction ─────────────────────────────
        function parsePointsFromString(str) {
            if (!str) return null;
            const cleaned = str.replace(/[.,]/g, "");
            const m = cleaned.match(/\d+/);
            if (!m) return null;
            const pts = parseInt(m[0], 10);
            return Number.isFinite(pts) ? pts : null;
        }
    
        function extractPointsFromOnmouseover(omo) {
            if (!omo) return null;
            let m = omo.match(/tooltipDetails\s*\(\s*[^,]+,\s*[^,]+,\s*['"]?([\d.,]+)['"]?/i);
            if (m?.[1]) return parsePointsFromString(m[1]);
            m = omo.match(/tooltipDetails[^)]*?(\d{4,7})/);
            if (m?.[1]) return parseInt(m[1], 10);
            return null;
        }
    
        function extractPointsFromDOM(target, debug = false) {
            const row = target.closest("tr");
            if (!row) return null;
    
            if (debug) {
                console.log("[SpySender] === Row HTML ===");
                console.log(row.outerHTML);
            }
    
            const cells = row.querySelectorAll("td");
    
            const pointsSelectors = ["td.points", "td.score", ".points", ".score", "td.points_value"];
            for (const sel of pointsSelectors) {
                const cell = row.querySelector(sel);
                if (cell) {
                    const pts = parsePointsFromString(cell.textContent.trim());
                    if (pts !== null && pts > 0 && pts < 1000000) return pts;
                }
            }
    
            for (let i = 1; i < cells.length; i++) {
                const cell = cells[i];
                if (cell.querySelector(".seed-tag-chip")) continue;
                const text = cell.textContent.trim();
                if (text.includes("|")) continue;
                const pts = parsePointsFromString(text);
                if (pts !== null && pts > 0 && pts < 1000000) return pts;
            }
    
            return null;
        }
    
        function extractCoordsFromUrl(url) {
            try {
                const u = new URL(url, location.origin);
                const x = u.searchParams.get("x");
                const y = u.searchParams.get("y");
                if (!x || !y) return null;
                return `${parseInt(x, 10)}|${parseInt(y, 10)}`;
            } catch {
                return null;
            }
        }
    
        /**
         * Try to extract { coords, points } from a hovered DOM element.
         * Returns null if no coordinates found.
         */
        function tryExtract(target, { debug = false } = {}) {
            let anchor =
                target.closest("td.occupied a[onmouseover]") ||
                target.closest('a[onmouseover*="tooltipDetails"]');
    
            let coords = null;
            let points = null;
    
            if (anchor) {
                const omo = anchor.getAttribute("onmouseover") || "";
                const coordMatch = omo.match(/\((\d{2,3})\|(\d{2,3})\)/);
                if (coordMatch) {
                    coords = `${parseInt(coordMatch[1], 10)}|${parseInt(coordMatch[2], 10)}`;
                    points = extractPointsFromOnmouseover(omo);
                }
            }
    
            if (!coords) {
                const coordLink = target.closest('a[href*="s=map&x="]');
                if (coordLink) coords = extractCoordsFromUrl(coordLink.href);
            }
    
            if (!coords) return null;
            if (points === null) points = extractPointsFromDOM(target, debug);
    
            return { coords, points };
        }
    
        // ── Session token ──────────────────────────────────────────────
        function getSessionToken() {
            try { if (window.csrf_token) return window.csrf_token; } catch { }
    
            const hInput = document.querySelector('input[name="h"]');
            if (hInput?.value) return hInput.value;
    
            for (const form of document.querySelectorAll("form")) {
                const input = form.querySelector('input[name="h"]');
                if (input?.value) return input.value;
            }
    
            for (const script of document.getElementsByTagName("script")) {
                const text = script.textContent || "";
                if (!text || text.length < 20) continue;
                const patterns = [
                    /name="h"\s+value="([^"]+)"/,
                    /csrf_token\s*=\s*['"]([^'"]+)['"]/,
                    /var\s+h\s*=\s*['"]([^'"]+)['"]/,
                    /h:\s*['"]([^'"]+)['"]/,
                    /authenticity_token\s*=\s*['"]([^'"]+)['"]/,
                    /['"]h['"]\s*:\s*['"]([^'"]+)['"]/,
                    /['"]csrf_token['"]\s*:\s*['"]([^'"]+)['"]/,
                    /['"]token['"]\s*:\s*['"]([^'"]+)['"]/,
                ];
                for (const pat of patterns) {
                    const m = text.match(pat);
                    if (m?.[1]) return m[1];
                }
            }
            return null;
        }
    
        // ── Feedback ───────────────────────────────────────────────────
        function updateStatus(message, isError = false) {
            const el = ID(IDS.status);
            if (!el) return;
            el.textContent = message;
            el.style.color = isError ? "#fca5a5" : "#93c5fd";
        }
    
        function updateProgress(current, total) {
            const bar = ID(IDS.progressBar);
            const text = ID(IDS.progressText);
            if (!bar || !text) return;
            const pct = total > 0 ? (current / total) * 100 : 0;
            bar.style.width = Math.max(0, Math.min(100, pct)) + "%";
            text.textContent = `${current} / ${total} spies sent`;
        }
    
        function glowGreen() {
            const tool = ID(IDS.toolbox);
            if (!tool) return;
            tool.classList.add("capture-glow");
            setTimeout(() => tool.classList.remove("capture-glow"), 600);
        }
    
        function glowRed() {
            const tool = ID(IDS.toolbox);
            if (!tool) return;
            tool.classList.add("capture-glow-red");
            setTimeout(() => tool.classList.remove("capture-glow-red"), 400);
        }
    
        // ── Coordinate textarea ────────────────────────────────────────
        function addCoord(coord) {
            const ta = ID(IDS.coords);
            if (!ta) return false;
            const lines = ta.value.split("\n").map(l => l.trim()).filter(Boolean);
            if (lines.includes(coord)) return false;
            ta.value += (ta.value ? "\n" : "") + coord;
            updateCoordCounter();
            return true;
        }
    
        function updateCoordCounter() {
            const ta = ID(IDS.coords);
            const counter = document.getElementById(IDS.coordCounter);
            if (!ta || !counter) return;
            const lines = ta.value.split("\n").map(l => l.trim()).filter(Boolean);
            counter.textContent = `Villages: ${lines.length}`;
        }
    
        function parseTargetsFromUI() {
            return (ID(IDS.coords)?.value || "")
                .split("\n")
                .map(x => x.trim())
                .filter(Boolean);
        }
    
        function setButtonState({ startText, startDisabled, pauseText, pauseDisabled, stopDisabled }) {
            const a = ID(IDS.btnStart);
            const p = ID(IDS.btnPause);
            const s = ID(IDS.btnStop);
            if (a) { if (startText !== undefined) a.textContent = startText; if (startDisabled !== undefined) a.disabled = startDisabled; }
            if (p) { if (pauseText !== undefined) p.textContent = pauseText; if (pauseDisabled !== undefined) p.disabled = pauseDisabled; }
            if (s) { if (stopDisabled !== undefined) s.disabled = stopDisabled; }
        }
    
        function getSpyCount() { return getNumber(IDS.spyCount); }
        function getMultiCount() { return Math.max(1, getNumber(IDS.multiCount)); }
        function getMultiDelay() { return Math.max(0, getNumber(IDS.multiDelay)); }
    
        function getVillageId() {
            try {
                const m = location.href.match(/[?&]village=(\d+)/);
                if (m?.[1]) return m[1];
            } catch { }
            try {
                if (window.game_data?.village?.id) return String(window.game_data.village.id);
            } catch { }
            return "";
        }
    
        // ── Hover capture ──────────────────────────────────────────────
        let hoverListener = null;
        const recentCoords = new Map();
    
        /**
         * Install the shift+hover capture listener.
         *
         * @param {Object} handlers
         *   {
         *     isFilterOn: () => bool,
         *     getMinPts: () => number,
         *     isDebug: () => bool,
         *     onAccept: (coords, points) => void,
         *     onRejectLow: (coords, points, minPts) => void,
         *     onRejectUnreadable: (coords) => void,
         *   }
         */
        function attachHover(handlers) {
            if (hoverListener) return;
            hoverListener = (e) => {
                if (!e.shiftKey) return;
                const result = tryExtract(e.target, { debug: handlers.isDebug() });
                if (!result) return;
    
                const now = Date.now();
                if (recentCoords.has(result.coords) &&
                    now - recentCoords.get(result.coords) < 400) return;
                recentCoords.set(result.coords, now);
    
                if (result.points === null) {
                    glowRed();
                    handlers.onRejectUnreadable(result.coords);
                    return;
                }
    
                if (handlers.isFilterOn() && result.points < handlers.getMinPts()) {
                    glowRed();
                    handlers.onRejectLow(result.coords, result.points, handlers.getMinPts());
                    return;
                }
    
                if (addCoord(result.coords)) {
                    glowGreen();
                    handlers.onAccept(result.coords, result.points);
                } else {
                    glowGreen(); // already present — same visual
                }
            };
            document.addEventListener("mouseover", hoverListener, true);
        }
    
        function detachHover() {
            if (hoverListener) {
                document.removeEventListener("mouseover", hoverListener, true);
                hoverListener = null;
            }
        }
    
        // ── UI construction ────────────────────────────────────────────
        /**
         * Build the toolbox panel.
         *
         * @param {Object} handlers
         *   {
         *     onClose, onStart, onPauseToggle, onStop,
         *     loadNum, saveNum, loadBool, saveBool,
         *     attachHover: (h) => void,   // wired by feature with callbacks
         *   }
         * @returns {Object|null} handles
         */
        function mountToolbox(handlers) {
            if (ID(IDS.toolbox)) return null;
    
            const container = document.createElement("div");
            container.id = IDS.toolbox;
    
            const header = document.createElement("div");
            header.className = "spy_header";
            header.innerHTML = `<span class="spy_title"><span class="spy_emoji">🕵️</span> Silent Spy Sender</span><span class="spy_close">×</span>`;
            container.appendChild(header);
    
            // ── Drag-to-move ───────────────────────────────────────────
            let dragging = false, offsetX = 0, offsetY = 0;
            header.addEventListener("mousedown", (e) => {
                if (e.target === header.querySelector(".spy_close")) return;
                dragging = true;
                offsetX = e.clientX - container.offsetLeft;
                offsetY = e.clientY - container.offsetTop;
            });
            const onMove = (e) => {
                if (!dragging) return;
                container.style.left = e.clientX - offsetX + "px";
                container.style.top = e.clientY - offsetY + "px";
            };
            const onUp = () => {
                if (!dragging) return;
                dragging = false;
                handlers.savePosition(container.style.left, container.style.top);
            };
            document.addEventListener("mousemove", onMove);
            document.addEventListener("mouseup", onUp);
    
            header.querySelector(".spy_close").addEventListener("click", () => {
                container.remove();
                document.removeEventListener("mousemove", onMove);
                document.removeEventListener("mouseup", onUp);
                handlers.onClose();
            });
    
            // ── Content ────────────────────────────────────────────────
            const content = document.createElement("div");
            content.className = "spy_content";
    
            const hint = document.createElement("div");
            hint.className = "spy_hint";
            hint.innerHTML = `<strong>✨ Works from ANY page!</strong> Burst multi-spy per target. Shift+hover to capture coords. Min delay 700ms.`;
            content.appendChild(hint);
    
            // Spies per mission
            const spySection = document.createElement("div");
            spySection.className = "spy_section";
            spySection.innerHTML = `<div class="spy_section_title">🎯 Spies per mission</div>
                <input id="${IDS.spyCount}" type="number" min="1" value="${handlers.loadNum("spyCount", 11)}">`;
            content.appendChild(spySection);
    
            // Multi × delay
            const burstRow = document.createElement("div");
            burstRow.className = "spy_burst_row";
            burstRow.innerHTML = `
                <span>Multi:</span>
                <input id="${IDS.multiCount}" type="number" min="1" value="${handlers.loadNum("multiCount", 1)}" title="Missions per target">
                <span>×</span>
                <span>Delay(ms):</span>
                <input id="${IDS.multiDelay}" type="number" min="0" value="${handlers.loadNum("multiDelay", 0)}" title="Delay between each confirm (min 700ms)">`;
            content.appendChild(burstRow);
    
            // Coordinates + filter + debug
            const coordSection = document.createElement("div");
            coordSection.className = "spy_section";
            coordSection.innerHTML = `
                <div class="spy_section_title">📋 Target Coordinates</div>
                <div style="font-size:12px;color:#64748b;margin-bottom:8px;">One per line (xxx|yyy). Shift+hover adds them.</div>
                <div class="spy_filter_row">
                    <span>Ignore below</span>
                    <input type="number" id="${IDS.minPtsInput}" min="0" step="100" value="${handlers.loadNum("minPts", 500)}" />
                    <span>pts</span>
                    <span id="${IDS.filterLabel}" style="margin-left:4px;"></span>
                    <label style="margin-left:auto;">
                        <input type="checkbox" id="${IDS.debugCheckbox}"> Debug
                    </label>
                </div>
                <textarea id="${IDS.coords}" rows="8" placeholder="498|521&#10;498|515&#10;496|518"></textarea>`;
            content.appendChild(coordSection);
    
            const counterDiv = document.createElement("div");
            counterDiv.id = IDS.coordCounter;
            counterDiv.style.cssText = "font-size:12px; color:#93c5fd; margin-top:6px;";
            counterDiv.textContent = "Villages: 0";
            coordSection.appendChild(counterDiv);
    
            // Progress bar
            const progressSection = document.createElement("div");
            progressSection.className = "spy_progress_container";
            progressSection.innerHTML = `
                <div class="spy_progress_text" id="${IDS.progressText}">0 / 0 spies sent</div>
                <div class="spy_progress_bar_outer"><div id="${IDS.progressBar}"></div></div>`;
            content.appendChild(progressSection);
    
            // Status
            const status = document.createElement("div");
            status.id = IDS.status;
            content.appendChild(status);
    
            // Buttons
            const buttonContainer = document.createElement("div");
            buttonContainer.className = "spy_button_container";
    
            const startBtn = document.createElement("button");
            startBtn.id = IDS.btnStart;
            startBtn.textContent = "Start Spying";
            startBtn.addEventListener("click", () => {
                if (startBtn.disabled) return;
                handlers.onStart();
            });
    
            const pauseBtn = document.createElement("button");
            pauseBtn.id = IDS.btnPause;
            pauseBtn.textContent = "Pause";
            pauseBtn.disabled = true;
            pauseBtn.addEventListener("click", () => handlers.onPauseToggle());
    
            const stopBtn = document.createElement("button");
            stopBtn.id = IDS.btnStop;
            stopBtn.textContent = "Stop";
            stopBtn.disabled = true;
            stopBtn.addEventListener("click", () => handlers.onStop());
    
            buttonContainer.append(startBtn, pauseBtn, stopBtn);
            content.appendChild(buttonContainer);
            container.appendChild(content);
    
            // Position
            const pos = handlers.loadPosition();
            container.style.left = pos.left;
            container.style.top = pos.top;
    
            document.body.appendChild(container);
    
            // ── Wire post-append (elements exist now) ──────────────────
            requestAnimationFrame(() => {
                const spyInp = ID(IDS.spyCount);
                if (spyInp) spyInp.addEventListener("change", () => handlers.saveNum("spyCount", spyInp.value));
    
                const mc = ID(IDS.multiCount);
                const md = ID(IDS.multiDelay);
                if (mc) mc.addEventListener("change", () => handlers.saveNum("multiCount", mc.value));
                if (md) md.addEventListener("change", () => handlers.saveNum("multiDelay", md.value));
    
                const minInput = ID(IDS.minPtsInput);
                const label = ID(IDS.filterLabel);
                const debugCheck = ID(IDS.debugCheckbox);
    
                if (debugCheck) {
                    debugCheck.checked = handlers.loadBool("debug", false);
                    debugCheck.addEventListener("change", () => handlers.saveBool("debug", debugCheck.checked));
                }
    
                const updateLabel = () => {
                    const v = handlers.loadNum("minPts", 500);
                    if (v <= 0) {
                        label.textContent = "Filter off";
                        label.style.color = "#94a3b8";
                    } else {
                        label.textContent = `Ignoring < ${v}`;
                        label.style.color = "#ffcccc";
                    }
                };
    
                const coordTA = ID(IDS.coords);
                if (coordTA) coordTA.addEventListener("input", updateCoordCounter);
    
                if (minInput) {
                    const handler = () => {
                        let v = parseInt(minInput.value, 10);
                        if (isNaN(v) || v < 0) v = 0;
                        handlers.saveNum("minPts", v);
                        updateLabel();
                    };
                    minInput.addEventListener("input", handler);
                    minInput.addEventListener("change", handler);
                }
                updateLabel();
            });
    
            updateCoordCounter();
            updateStatus("Ready! 🕵️");
    
            return {
                container,
                _cleanup() {
                    document.removeEventListener("mousemove", onMove);
                    document.removeEventListener("mouseup", onUp);
                },
            };
        }
    
        // ── Toggle button ──────────────────────────────────────────────
        function ensureToggle(onOpen) {
            if (ID(IDS.toggle)) return;
            const b = document.createElement("div");
            b.id = IDS.toggle;
            b.textContent = "🕵️";
            b.title = "Silent Spy Sender";
            b.addEventListener("click", (e) => {
                e.preventDefault();
                b.remove();
                onOpen();
            });
            document.body.appendChild(b);
        }
    
        function removeToggle() {
            ID(IDS.toggle)?.remove();
        }
    
        // ── Cleanup ────────────────────────────────────────────────────
        function removeToolbox() {
            const tool = ID(IDS.toolbox);
            if (tool) {
                try { tool._seed_spy_cleanup?.(); } catch { }
                tool.remove();
            }
        }
    
        function cleanup() {
            detachHover();
            removeToolbox();
            removeToggle();
            document.getElementById(STYLE_ID)?.remove();
        }
    
        // ── Exports ────────────────────────────────────────────────────
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.silentSpySender = {
            IDS,
    
            getNumber,
            getSpyCount,
            getMultiCount,
            getMultiDelay,
            getVillageId,
            getSessionToken,
    
            // extraction
            tryExtract,
    
            // status / progress / glow
            updateStatus,
            updateProgress,
            glowGreen,
            glowRed,
    
            // coords
            addCoord,
            updateCoordCounter,
            parseTargetsFromUI,
    
            // buttons
            setButtonState,
    
            // hover
            attachHover,
            detachHover,
    
            // UI
            mountToolbox,
            removeToolbox,
            ensureToggle,
            removeToggle,
    
            // lifecycle
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/intel-system.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/intel-system.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        // ── Layout constants ───────────────────────────────────────────
        const BB_MAX_CHARS = 6000;
    
        const UNIT_IMGS = [
            "/img/units/unit_spear.png",
            "/img/units/unit_sword.png",
            "/img/units/unit_bow.png",
            "/img/units/unit_axe.png",
            "/img/units/unit_spy.png",
            "/img/units/unit_light.png",
            "/img/units/unit_heavy.png",
            "/img/units/unit_farmer.png",
            "/img/units/unit_ram.png",
            "/img/units/unit_kata.png",
            "/img/units/unit_snob.png",
        ];
        const UNIT_TITLES = [
            "Squires", "Templars", "Bows", "Bers", "Spies",
            "Crusaders", "B.Knights", "Farmers", "Rams", "Trebs", "Counts",
        ];
        const UNIT_BB = [
            "[img_spear]", "[img_sword]", "[img_bow]", "[img_axe]", "[img_spy]",
            "[img_light]", "[img_heavy]", "[img_farmer]", "[img_ram]", "[img_kata]",
            "[img_snob]",
        ];
        const RES_IMGS = ["/img/res2.png", "/img/res1.png", "/img/res3.png"];
    
        const PANEL_ID = "seed-intel-panel";
        const TAG_ATTR = "data-seed-tag-init";
        const CHIP_CLASS = "seed-tag-chip";
        const INPUT_CLASS = "seed-tag-input";
    
        // ── Generic formatting helpers ─────────────────────────────────
        function fmtBB(n) {
            return (n || 0).toLocaleString("cs-CZ").replace(/\u00A0/g, ".");
        }
    
        function parseUnits(u) {
            if (Array.isArray(u)) return u;
            if (typeof u === "string") {
                try { return JSON.parse(u); } catch { return []; }
            }
            return [];
        }
    
        function formatAge(savedAt) {
            const diff = Date.now() - savedAt;
            const mins = Math.floor(diff / 60000);
            const hours = Math.floor(mins / 60);
            const days = Math.floor(hours / 24);
            if (days > 0) return `${days}d ${hours % 24}h ago`;
            if (hours > 0) return `${hours}h ${mins % 60}m ago`;
            return `${mins}m ago`;
        }
    
        // ── Tag-type mapping ───────────────────────────────────────────
        function getTagType(tag) {
            const t = (tag || "").toLowerCase();
            if (t.includes("spy") || t.includes("report")) return "intel";
            if (t.includes("vip") || t.includes("priority") || t.includes("high value")) return "purple";
            if (t.includes("incoming") || t.includes("scout") || t.includes("raid") || t.includes("attack")) return "orange";
            if (t.includes("enemy") || t.includes("hostile")) return "enemy";
            if (t.includes("ally") || t.includes("alliance")) return "ally";
            if (t.includes("neutral") || t.includes("farm")) return "neutral";
            return "default";
        }
    
        function buildChipClass(tag, hasIntel) {
            const type = getTagType(tag);
            const classes = [CHIP_CLASS];
            classes.push(tag ? type : "empty");
            if (hasIntel) classes.push("has-intel");
            return classes.join(" ");
        }
    
        // ── BBCode report builder ──────────────────────────────────────
        function buildBBReport(intel) {
            const name = intel.villageName || "Unknown";
            const units = parseUnits(intel.units);
    
            const unitParts = [];
            units.forEach((v, i) => {
                if (v > 0 && UNIT_BB[i]) unitParts.push(`${UNIT_BB[i]} ${fmtBB(v)}`);
            });
    
            if (!unitParts.length) return "";
    
            const coordMatch = name.match(/\((\d+\|\d+)\)/);
            if (coordMatch) {
                return `[village]${coordMatch[1]}[/village]\n${unitParts.join(" ")}`;
            }
            return `${name}\n${unitParts.join(" ")}`;
        }
    
        /**
         * Split an array of pre-rendered report strings into message-sized chunks.
         * Force-splits any single report that's larger than maxChars on newlines.
         */
        function chunkReports(reports, maxChars = BB_MAX_CHARS) {
            const chunks = [];
            let cur = [];
            let curLen = 0;
    
            for (const r of reports) {
                const sep = cur.length ? 1 : 0;
                const len = r.length + sep;
    
                if (len > maxChars) {
                    if (cur.length) {
                        chunks.push(cur.join("\n"));
                        cur = [];
                        curLen = 0;
                    }
                    const lines = r.split("\n");
                    let part = [];
                    let partLen = 0;
                    for (const line of lines) {
                        const llen = line.length + (part.length ? 1 : 0);
                        if (partLen + llen > maxChars && part.length) {
                            chunks.push(part.join("\n"));
                            part = [line];
                            partLen = line.length;
                        } else {
                            part.push(line);
                            partLen += llen;
                        }
                    }
                    if (part.length) chunks.push(part.join("\n"));
                    continue;
                }
    
                if (curLen + len > maxChars && cur.length) {
                    chunks.push(cur.join("\n"));
                    cur = [r];
                    curLen = r.length;
                } else {
                    cur.push(r);
                    curLen += len;
                }
            }
            if (cur.length) chunks.push(cur.join("\n"));
    
            return chunks;
        }
    
        // ── Intel panel ────────────────────────────────────────────────
        let _panel = null;
    
        function getPanel() {
            if (_panel && _panel.isConnected) return _panel;
            let p = document.getElementById(PANEL_ID);
            if (!p) {
                p = document.createElement("div");
                p.id = PANEL_ID;
                p.style.display = "none";
                document.body.appendChild(p);
            }
            _panel = p;
            return p;
        }
    
        function renderPanelHtml(intel) {
            const units = parseUnits(intel.units);
            const unitCells = units
                .map((v, i) => ({ img: UNIT_IMGS[i], title: UNIT_TITLES[i] || `u${i}`, val: v }))
                .filter((u) => u.val > 0);
    
            const r = intel.resources || {};
            const resVals = [r.stone || 0, r.wood || 0, r.ore || 0];
            const hasRes = resVals.some((v) => v > 0);
    
            const exportInfo = intel.exportedAt
                ? `✅ Exportováno: ${new Date(intel.exportedAt).toLocaleString("cs-CZ")}`
                : `🟡 Neexportováno`;
    
            let html = `
                <div class='sip-header'>
                    <span class='sip-header-name'>${intel.villageName}</span>
                    <span class='sip-age'>📡 ${formatAge(intel.savedAt)}</span>
                </div>
                <div class='sip-export-info'>${exportInfo}</div>
                <div class='sip-section'><div class='sip-units-row'>`;
    
            if (unitCells.length) {
                unitCells.forEach((u) => {
                    html += `<div class='sip-unit-cell' title='${u.title}'>
                        <img src='${u.img}' alt='${u.title}' />
                        <span class='sip-unit-val'>${u.val.toLocaleString()}</span>
                    </div>`;
                });
            } else {
                html += `<span class='sip-empty'>No unit data</span>`;
            }
    
            html += `</div></div><div class='sip-section'><div class='sip-res-row'>`;
            if (hasRes) {
                resVals.forEach((v, i) => {
                    html += `<div class='sip-res-cell'>
                        <img src='${RES_IMGS[i]}' alt='' />
                        <span class='sip-res-val'>${v.toLocaleString()}</span>
                    </div>`;
                });
            } else {
                html += `<span class='sip-empty'>No resource data</span>`;
            }
            html += `</div></div>`;
            return html;
        }
    
        /**
         * Position the panel above/below a chip, clamped to viewport.
         */
        function showPanel(intel, chipEl) {
            try {
                const panel = getPanel();
                panel.innerHTML = renderPanelHtml(intel);
                panel.style.display = "block";
                panel.style.visibility = "hidden";
    
                const chipRect = chipEl.getBoundingClientRect();
                const panelRect = panel.getBoundingClientRect();
                const gap = 6;
                let top = chipRect.top - panelRect.height - gap;
                let left = chipRect.left;
    
                if (top < 4) top = chipRect.bottom + gap;
    
                const vw = document.documentElement.clientWidth;
                if (left + panelRect.width > vw - 4) left = vw - panelRect.width - 4;
                if (left < 4) left = 4;
    
                const vh = document.documentElement.clientHeight;
                if (top + panelRect.height > vh - 4) top = vh - panelRect.height - 4;
    
                panel.style.left = left + "px";
                panel.style.top = top + "px";
                panel.style.visibility = "visible";
            } catch (e) {
                Core.SEED.warn("[Intel] showPanel error:", e.message);
            }
        }
    
        function hidePanel() {
            const panel = getPanel();
            panel.style.display = "none";
        }
    
        // ── Map tile scraping ──────────────────────────────────────────
        function getVillageIdFromTd(td) {
            const a = td.querySelector("a[href*='info_village']");
            if (!a) return null;
            try { return new URL(a.href).searchParams.get("id"); } catch { return null; }
        }
    
        function isOwnTd(td) {
            const bg = (td.style.background || td.style.backgroundColor || "")
                .replace(/\s/g, "").toLowerCase();
            return (
                bg === "#000000" ||
                bg === "#ffffff" ||
                bg === "rgb(0,0,0)" ||
                bg === "rgb(255,255,255)"
            );
        }
    
        /**
         * Build the tag chip for a village tile.
         *
         * @param {string} savedTag
         * @param {Object|null} intel
         * @param {Function} onChipClick - (chip) => void   opens tag editor
         * @param {Function} onChipHover - (intel, chip) => void
         * @param {Function} onChipLeave - () => void
         * @returns {HTMLElement}
         */
        function buildChip(savedTag, intel, { onChipClick, onChipHover, onChipLeave }) {
            const chip = document.createElement("div");
            chip.className = buildChipClass(savedTag, !!intel);
    
            if (intel && !intel.exportedAt) {
                chip.classList.add("not-exported");
                chip.title = "Nový report – dosud neexportován";
            } else if (intel && intel.exportedAt) {
                chip.title = `Exportováno: ${new Date(intel.exportedAt).toLocaleString("cs-CZ")}`;
            }
    
            chip.textContent = savedTag || "✎";
    
            chip.addEventListener("click", (e) => {
                e.stopPropagation();
                e.preventDefault();
                onChipClick(chip);
            });
    
            if (intel) {
                chip.addEventListener("mouseenter", () => onChipHover(intel, chip));
                chip.addEventListener("mouseleave", onChipLeave);
            }
    
            return chip;
        }
    
        // ── Tag editor input ───────────────────────────────────────────
        /**
         * Open the inline tag-editor input next to a chip.
         *
         * @param {HTMLElement} chip
         * @param {string} initialValue
         * @param {Function} onSave - (newTag) => void
         */
        function openTagEditor(chip, initialValue, onSave) {
            const input = document.createElement("input");
            input.type = "text";
            input.className = INPUT_CLASS;
            input.maxLength = 10;
            input.value = initialValue;
            input.placeholder = "tag…";
    
            const cr = chip.getBoundingClientRect();
            input.style.top = `${cr.bottom + 2}px`;
            input.style.left = `${cr.left}px`;
    
            const save = () => {
                if (!input.isConnected) return;
                const val = input.value.trim().slice(0, 10);
                onSave(val);
                input.removeEventListener("blur", save);
                input.remove();
            };
    
            input.addEventListener("keydown", (e) => {
                if (e.key === "Enter") save();
                if (e.key === "Escape") {
                    input.removeEventListener("blur", save);
                    input.remove();
                }
            });
    
            input.addEventListener("blur", save);
            document.body.appendChild(input);
            input.focus();
            input.select();
        }
    
        // ── BBCode export modal ────────────────────────────────────────
        /**
         * Open the export modal.
         *
         * @param {Object} opts
         *   {
         *     reportCount: number,
         *     chunks: string[],
         *   }
         */
        function openExportModal({ reportCount, chunks }) {
            const modal = document.createElement("div");
            modal.id = "seed-bb-export-modal";
    
            const box = document.createElement("div");
            box.className = "bb-box";
    
            const header = document.createElement("div");
            header.className = "bb-header";
            header.innerHTML = `<b>BBCode Export — ${reportCount} reportů / ${chunks.length} zpráv (limit ${BB_MAX_CHARS})</b>`;
    
            const closeBtn = document.createElement("button");
            closeBtn.className = "bb-close";
            closeBtn.textContent = "✕";
            closeBtn.onclick = () => modal.remove();
            header.appendChild(closeBtn);
    
            const tabs = document.createElement("div");
            tabs.className = "bb-tabs";
    
            const ta = document.createElement("textarea");
    
            const copyBtn = document.createElement("button");
            copyBtn.className = "bb-copy-btn";
            copyBtn.textContent = "📋 Kopírovat tuto zprávu";
    
            function selectChunk(i) {
                ta.value = chunks[i];
                [...tabs.children].forEach((b, idx) => {
                    b.classList.toggle("is-active", idx === i);
                });
            }
    
            chunks.forEach((chunk, i) => {
                const b = document.createElement("button");
                const len = chunk.length;
                const over = len > BB_MAX_CHARS;
                b.className = "bb-chunk-tab" + (over ? " is-over" : "");
                b.textContent = `Zpráva ${i + 1} (${len}/${BB_MAX_CHARS})`;
                b.onclick = () => selectChunk(i);
                tabs.appendChild(b);
            });
    
            copyBtn.onclick = () => {
                ta.select();
                navigator.clipboard.writeText(ta.value).then(() => {
                    copyBtn.textContent = "✓ Zkopírováno!";
                    setTimeout(() => (copyBtn.textContent = "📋 Kopírovat tuto zprávu"), 1500);
                });
            };
    
            box.appendChild(header);
            box.appendChild(tabs);
            box.appendChild(ta);
            box.appendChild(copyBtn);
            modal.appendChild(box);
            modal.addEventListener("click", (e) => { if (e.target === modal) modal.remove(); });
            document.body.appendChild(modal);
    
            if (chunks.length) selectChunk(0);
        }
    
        // ── Map action buttons ─────────────────────────────────────────
        function ensureExportButtons({ onExport, onReset }) {
            if (!document.getElementById("seed-bb-export-btn")) {
                const btn = document.createElement("div");
                btn.id = "seed-bb-export-btn";
                btn.textContent = "📋 Export BBCode";
                btn.addEventListener("click", onExport);
                document.body.appendChild(btn);
            }
    
            if (!document.getElementById("seed-bb-reset-btn")) {
                const btn = document.createElement("div");
                btn.id = "seed-bb-reset-btn";
                btn.textContent = "↺ Reset export flagů";
                btn.addEventListener("click", onReset);
                document.body.appendChild(btn);
            }
        }
    
        // ── Spy-report parser (s=messages) ─────────────────────────────
        /**
         * Parse the spy report on the current page.
         * Returns null if this isn't a spy report page.
         */
        function parseSpyReport() {
            const villageLinks = document.querySelectorAll("a[href*='info_village'][href*='id=']");
            if (villageLinks.length < 2) return null;
    
            const defenderLink = villageLinks[1];
            const villageId = new URL(defenderLink.href).searchParams.get("id");
            const villageName = defenderLink.textContent.trim();
            if (!villageId) return null;
    
            const defTable = defenderLink.closest("table");
            if (!defTable) return null;
    
            // ── units ─────────────────────────────────────────────────
            const units = [];
            for (const row of defTable.querySelectorAll("tr")) {
                const cells = row.querySelectorAll("td");
                if (!cells.length) continue;
                const label = cells[0]?.textContent.trim().replace(/:$/, "");
                if (label === "Amount" || label === "Množství") {
                    for (let i = 1; i < cells.length; i++) {
                        units.push(
                            parseInt(
                                cells[i].textContent.trim().replace(/\./g, "").replace(/,/g, ""),
                                10,
                            ) || 0,
                        );
                    }
                    break;
                }
            }
    
            // ── timestamp ─────────────────────────────────────────────
            let timestamp = "";
            const tsMatch = document.body.innerText.match(
                /(?:Received|Obdrženo):\s*(\d{2}\.\d{2}\.\d{4}\s+\d{2}:\d{2}:\d{2})/,
            );
            if (tsMatch) timestamp = tsMatch[1];
    
            // ── resources ─────────────────────────────────────────────
            let resources = { stone: 0, wood: 0, ore: 0, warehouse: 0 };
            const resHeader = [...document.querySelectorAll("th")].find((th) => {
                const t = th.textContent.trim();
                return t === "Espied resources:" || t === "Špehované suroviny:";
            });
            if (resHeader) {
                const resTable = resHeader.closest("table");
                if (resTable) {
                    const tds = resTable.querySelectorAll("tr:nth-child(2) td");
                    if (tds.length >= 7) {
                        const n = (td) =>
                            parseInt(td.textContent.replace(/\./g, "").replace(/,/g, "").trim(), 10) || 0;
                        resources = {
                            stone: n(tds[1]),
                            wood: n(tds[3]),
                            ore: n(tds[5]),
                            warehouse: n(tds[6]),
                        };
                    }
                }
            }
    
            // ── buildings + wall + memorial ───────────────────────────
            let buildings = [];
            let wallLevel = 0;
            let hasMemorial = false;
    
            const bldHeader = [...document.querySelectorAll("th")].find((th) => {
                const t = th.textContent.trim();
                return t === "Espied buildings:" || t === "Špehované budovy:";
            });
            if (bldHeader) {
                const bldTable = bldHeader.closest("table");
                if (bldTable) {
                    const rows = bldTable.querySelectorAll("tr");
                    for (let i = 1; i < rows.length; i++) {
                        const td = rows[i].querySelector("td");
                        if (!td) continue;
    
                        const img = td.querySelector("img");
                        let buildingName = td.textContent.trim();
                        if (img) {
                            const alt = img.getAttribute("alt") || "";
                            if (alt) buildingName = alt;
                        }
    
                        const bold = td.querySelector("b");
                        let level = 0;
                        if (bold) {
                            const match = bold.textContent.trim().match(/\d+/);
                            if (match) level = parseInt(match[0], 10);
                        }
    
                        if (level > 0) {
                            buildings.push(level);
                            const lowerName = buildingName.toLowerCase();
                            if (lowerName.includes("wall") || lowerName.includes("hradby")) {
                                wallLevel = level;
                            }
                            if (
                                lowerName.includes("památník") ||
                                lowerName.includes("statue") ||
                                lowerName.includes("monument")
                            ) {
                                hasMemorial = true;
                            }
                        }
                    }
                }
            }
    
            if (wallLevel === 0 && buildings.length > 0) {
                const first = buildings[0];
                if (first <= 20) wallLevel = first;
            }
    
            return {
                villageId,
                villageName,
                timestamp,
                units,
                resources,
                buildings,
                wallLevel,
                hasMemorial,
                anchorTable: defTable,
            };
        }
    
        /**
         * Insert a "Save to Map" button next to the spy report.
         * Returns an unmount function, or null if the anchor isn't present.f
         */
        function injectSaveButton(anchorTable, onSave) {
            const BTN_ID = "seed-spy-save-btn";
            if (document.getElementById(BTN_ID)) return null;
    
            const wrapper = document.createElement("div");
            wrapper.className = "smallButton";
            const a = document.createElement("a");
            a.id = BTN_ID;
            a.href = "#";
            const span = document.createElement("span");
            span.textContent = "Save to Map";
            a.appendChild(span);
            wrapper.appendChild(a);
    
            a.addEventListener("click", (e) => {
                e.preventDefault();
                onSave(span);
            });
    
            const btnRow = document.querySelector("div.smallButton")?.parentElement;
            if (btnRow) btnRow.appendChild(wrapper);
            else anchorTable.parentElement.insertBefore(wrapper, anchorTable);
    
            return function unmount() {
                wrapper.remove();
            };
        }
    
        // ── Info-village remove link ───────────────────────────────────
        /**
         * Insert "Remove from Map" link on the info_village page.
         * Returns an unmount function, or null if the anchor isn't present.
         */
        function injectRemoveLink(villageId, { getIntel, getTag, onRemove }) {
            const LINK_ID = "seed-remove-from-map";
            if (document.getElementById(LINK_ID)) return null;
    
            const hasIntel = !!getIntel(villageId);
            const hasTag = !!getTag(villageId);
            if (!hasIntel && !hasTag) return null;
    
            const markLink = [...document.querySelectorAll("a")].find((a) =>
                a.getAttribute("href")?.includes("edit_player_colors"),
            );
            if (!markLink) return null;
    
            const br = document.createElement("br");
            const link = document.createElement("a");
            link.id = LINK_ID;
            link.href = "#";
    
            const updateLink = () => {
                const intel = !!getIntel(villageId);
                const tag = !!getTag(villageId);
                if (!intel && !tag) {
                    link.parentElement?.removeChild(br);
                    link.remove();
                    return;
                }
                const parts = [];
                if (intel) parts.push("intel");
                if (tag) parts.push("tag");
                link.innerHTML =
                    `<img src='/img/arrow_right_raquo.png' alt='' /> Remove from Map (${parts.join(" & ")})`;
            };
    
            link.addEventListener("click", (e) => {
                e.preventDefault();
                onRemove(villageId);
                updateLink();
            });
    
            updateLink();
            markLink.before(br);
            br.before(link);
            link.before(document.createElement("br"));
    
            return function unmount() {
                br.remove();
                link.remove();
            };
        }
    
        // ── Map observer ───────────────────────────────────────────────
        /**
         * Observe the map for new village tiles. Idempotent.
         */
        let _mapObserver = null;
    
        function startMapObserver(onTick) {
            if (_mapObserver) return;
    
            let debounceTimer;
            _mapObserver = new MutationObserver(() => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => onTick(), 200);
            });
    
            const mapEl = document.getElementById("map");
            if (mapEl) {
                _mapObserver.observe(mapEl, { childList: true, subtree: true });
            } else {
                _mapObserver = null;
            }
        }
    
        function stopMapObserver() {
            if (_mapObserver) {
                _mapObserver.disconnect();
                _mapObserver = null;
            }
        }
    
        // ── Full cleanup ───────────────────────────────────────────────
        function cleanup() {
            document.querySelectorAll(`.${CHIP_CLASS}`).forEach((el) => el.remove());
            document.querySelectorAll(`[${TAG_ATTR}]`).forEach((el) =>
                el.removeAttribute(TAG_ATTR)
            );
            document.getElementById(PANEL_ID)?.remove();
            document.querySelectorAll(`.${INPUT_CLASS}`).forEach((el) => el.remove());
            document.getElementById("seed-bb-export-btn")?.remove();
            document.getElementById("seed-bb-reset-btn")?.remove();
            document.getElementById("seed-bb-export-modal")?.remove();
            stopMapObserver();
            _panel = null;
        }
    
        // ── Exports ────────────────────────────────────────────────────
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.intelSystem = {
            // constants
            BB_MAX_CHARS,
            CHIP_CLASS,
            TAG_ATTR,
    
            // formatting
            fmtBB,
            parseUnits,
            formatAge,
            buildBBReport,
            chunkReports,
    
            // tag helpers
            getTagType,
            buildChipClass,
    
            // map tile helpers
            getVillageIdFromTd,
            isOwnTd,
    
            // chip + panel
            buildChip,
            showPanel,
            hidePanel,
            openTagEditor,
    
            // spy-report parsing
            parseSpyReport,
            injectSaveButton,
    
            // info_village
            injectRemoveLink,
    
            // map observer
            startMapObserver,
            stopMapObserver,
    
            // export modal
            ensureExportButtons,
            openExportModal,
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/battle-mode.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/battle-mode.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
        const PANEL_ID = "seed-bm-panel";
    
        // ── Small helpers ──────────────────────────────────────────────
        function elById(id) { return document.getElementById(id); }
    
        function esc(s) {
            return String(s ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;");
        }
    
        // ── Village discovery from DOM ─────────────────────────────────
        /**
         * Best-effort discovery of the player's villages on the current page.
         * Returns Array<{ vid, name }>.
         */
        function discoverVillages() {
            const villages = [];
            const seen = new Set();
    
            function addVillage(vid, name) {
                const id = String(vid);
                if (!/^\d+$/.test(id)) return;
                if (parseInt(id, 10) <= 0) return;
                if (/prémium|premium|rozbalovací/i.test(name)) return;
                if (seen.has(id)) return;
                seen.add(id);
                villages.push({ vid: id, name: (name || "").trim() });
            }
    
            // 1) Dropdown (native <select> or custom container)
            const dropdown =
                document.getElementById("village_drop_down") ||
                document.getElementById("container_village_drop_down");
    
            if (dropdown) {
                if (dropdown.tagName === "SELECT") {
                    for (const opt of dropdown.options) {
                        if (opt.disabled) continue;
                        addVillage(opt.value, opt.textContent);
                    }
                } else {
                    dropdown.querySelectorAll("a[href*='village=']").forEach((a) => {
                        const vid = (a.getAttribute("href") || "")
                            .match(/[?&]village=(\d+)/)?.[1];
                        if (vid) addVillage(vid, a.textContent);
                    });
                }
            }
    
            // 2) Fallback: overview table
            if (villages.length === 0) {
                const table = document.querySelector("table.borderlist");
                if (table) {
                    table.querySelectorAll("tr").forEach((tr) => {
                        const link = tr.querySelector("td:first-child a[href*='village=']");
                        if (!link) return;
                        const vid = (link.getAttribute("href") || "")
                            .match(/[?&]village=(\d+)/)?.[1];
                        if (vid) addVillage(vid, link.textContent);
                    });
                }
            }
    
            // 3) Last resort: any link with village= in href
            if (villages.length === 0) {
                document.querySelectorAll("a[href*='village=']").forEach((a) => {
                    const href = a.getAttribute("href") || "";
                    const vid = href.match(/[?&]village=(\d+)/)?.[1];
                    if (vid) addVillage(vid, a.textContent);
                });
            }
    
            return villages;
        }
    
        /**
        * Build the panel once.
        *
        * @param {Object} opts
        *   {
        *     isActive: () => boolean,
        *     decoy: string,
        *     onActivate: (decoyName) => Promise<void>,
        *     onDeactivate: () => Promise<void>,
        *     onClose: () => void,
        *     loadPosition: () => ({ left: string, top: string } | null),
        *     savePosition: (left: string, top: string) => void,
        *   }
        * @returns {Object|null} handles or null if already built
        */
        function mountPanel(opts) {
            if (elById(PANEL_ID)) return null;
    
            const active = opts.isActive();
            const decoy = opts.decoy || "";
    
            const panel = document.createElement("div");
            panel.id = PANEL_ID;
            panel.style.display = "none";
            panel.innerHTML = `
                <div class="bm-hdr">
                    <span class="bm-title">⚔ Battle Mode</span>
                    <span class="bm-close" id="bm_close">✕</span>
                </div>
                <div class="bm-body">
                    <div id="bm_toggle_wrap" class="bm-toggle-wrap ${active ? "on" : "off"}">
                        <span id="bm_toggle_label" class="bm-toggle-label ${active ? "on" : "off"}">
                            ${active ? "⚔ BATTLE MODE ACTIVE" : "🛡 Battle Mode Off"}
                        </span>
                    </div>
                    <div class="bm-row">
                        <span class="bm-lbl">Decoy</span>
                        <input id="bm_decoy" class="bm-input" value="${esc(decoy)}" placeholder="Enter fake name…" maxlength="25" ${active ? "disabled" : ""}>
                    </div>
                    <div class="bm-row is-actions">
                        <button class="bm-btn ${active ? "" : "armed"}" id="bm_activate" ${active ? "disabled" : ""}>⚔ Activate</button>
                        <button class="bm-btn ${active ? "danger" : ""}" id="bm_deactivate" ${active ? "" : "disabled"}>🛡 Deactivate</button>
                    </div>
                    <div class="bm-progress"><div id="bm_progbar" class="bm-progress-bar"></div></div>
                    <div id="bm_status" class="bm-status"></div>
                    <div id="bm_log" class="bm-log"></div>
                    <div class="bm-hint">
                        Activate: renames all settlements to the decoy. Your real names become local aliases.<br>
                        Deactivate: restores all original names and clears aliases.
                    </div>
                </div>`;
            document.body.appendChild(panel);
            if (typeof opts.loadPosition === "function") {
                const pos = opts.loadPosition();
                if (pos && pos.left && pos.top) {
                    panel.style.left = pos.left;
                    panel.style.top = pos.top;
                    panel.style.right = "auto";
                    panel.style.bottom = "auto";
                }
            }
    
            // ── Dragging ───────────────────────────────────────────────
            const hdr = panel.querySelector(".bm-hdr");
            let dragging = false, ox = 0, oy = 0;
            const onDown = (e) => {
                if (e.target.id === "bm_close") return;
                dragging = true;
                const r = panel.getBoundingClientRect();
                ox = e.clientX - r.left;
                oy = e.clientY - r.top;
                e.preventDefault();
            };
            const onMove = (e) => {
                if (!dragging) return;
                panel.style.left = e.clientX - ox + "px";
                panel.style.top = e.clientY - oy + "px";
                panel.style.right = "auto";
            };
            const onUp = () => {
                if (!dragging) return;
                dragging = false;
                if (typeof opts.savePosition === "function") {
                    opts.savePosition(panel.style.left, panel.style.top);
                }
            };
            hdr.addEventListener("mousedown", onDown);
            document.addEventListener("mousemove", onMove);
            document.addEventListener("mouseup", onUp);
    
            // ── Close ──────────────────────────────────────────────────
            const closeBtn = panel.querySelector("#bm_close");
            closeBtn.addEventListener("click", () => {
                panel.style.display = "none";
                opts.onClose();
            });
    
            // ── Action buttons ─────────────────────────────────────────
            const activateBtn = panel.querySelector("#bm_activate");
            const deactivateBtn = panel.querySelector("#bm_deactivate");
            const decoyInput = panel.querySelector("#bm_decoy");
    
            activateBtn.addEventListener("click", async () => {
                const d = decoyInput.value.trim();
                if (!d) {
                    setStatus("Enter a decoy name first.", true);
                    return;
                }
                activateBtn.disabled = true;
                deactivateBtn.disabled = true;
                decoyInput.disabled = true;
                await opts.onActivate(d);
            });
    
            deactivateBtn.addEventListener("click", async () => {
                if (!confirm(
                    "Deactivate Battle Mode?\n\n" +
                    "All settlements will be renamed back to their original names."
                )) return;
                activateBtn.disabled = true;
                deactivateBtn.disabled = true;
                await opts.onDeactivate();
            });
    
            return {
                panel,
                show() { panel.style.display = "block"; },
                hide() { panel.style.display = "none"; },
                isVisible() { return panel.style.display !== "none"; },
    
                updateToggle(active) {
                    const wrap = panel.querySelector("#bm_toggle_wrap");
                    const lbl = panel.querySelector("#bm_toggle_label");
                    if (wrap) wrap.className = "bm-toggle-wrap " + (active ? "on" : "off");
                    if (lbl) {
                        lbl.className = "bm-toggle-label " + (active ? "on" : "off");
                        lbl.textContent = active ? "⚔ BATTLE MODE ACTIVE" : "🛡 Battle Mode Off";
                    }
                    activateBtn.disabled = active;
                    activateBtn.className = "bm-btn " + (active ? "" : "armed");
                    deactivateBtn.disabled = !active;
                    deactivateBtn.className = "bm-btn " + (active ? "danger" : "");
                    decoyInput.disabled = active;
                },
    
                setStatus(msg, err = false) {
                    const s = panel.querySelector("#bm_status");
                    if (!s) return;
                    s.textContent = msg;
                    s.className = "bm-status" + (err ? " err" : "");
                },
    
                setProgress(done, total) {
                    const b = panel.querySelector("#bm_progbar");
                    if (b) b.style.width = (total ? (done / total) * 100 : 0) + "%";
                },
    
                appendLog(msg) {
                    const log = panel.querySelector("#bm_log");
                    if (!log) return;
                    const d = document.createElement("div");
                    d.className = "bm-log-line";
                    d.textContent = msg;
                    log.insertBefore(d, log.firstChild);
                    while (log.children.length > 30) log.removeChild(log.lastChild);
                },
    
                _detachDrag() {
                    hdr.removeEventListener("mousedown", onDown);
                    document.removeEventListener("mousemove", onMove);
                    document.removeEventListener("mouseup", onUp);
                },
            };
        }
    
        // ── Cleanup ────────────────────────────────────────────────────
        let _activeHandles = null;
    
        function setActiveHandles(h) { _activeHandles = h; }
        function getActiveHandles() { return _activeHandles; }
    
        function cleanup() {
            if (_activeHandles) {
                try { _activeHandles._detachDrag(); } catch { }
                _activeHandles = null;
            }
            elById(PANEL_ID)?.remove();
        }
    
        // ── Exports ────────────────────────────────────────────────────
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.battleMode = {
            PANEL_ID,
            discoverVillages,
            mountPanel,
            setActiveHandles,
            getActiveHandles,
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/auto-rename-attacks.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/auto-rename-attacks.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const PANEL_ID = "ara_panel";
        const STATUS_ID = "ara_status";
        const LOG_ID = "ara_log";
    
        // ── Language detection ─────────────────────────────────────────
        function detectLang() {
            const h1 = document.querySelector("h1");
            if (h1 && /\bAttacks\b/i.test(h1.textContent)) return "en";
            return "cs";
        }
    
        // ── URL helpers ────────────────────────────────────────────────
        function getCurrentVillageId() {
            try { return new URL(location.href).searchParams.get("village") || ""; }
            catch { return ""; }
        }
    
        function getAvSuffix() {
            try {
                const m = location.href.match(/[?&]av=([^&]+)/);
                return m ? "&av=" + m[1] : "";
            } catch { return ""; }
        }
    
        function urlParam(url, key) {
            const m = String(url || "").match(new RegExp("[?&]" + key + "=([^&]+)"));
            return m ? decodeURIComponent(m[1]) : null;
        }
    
        // ── Text helpers ───────────────────────────────────────────────
        function sanitise(s) {
            return String(s || "").replace(/\s+/g, " ").trim().substring(0, 80);
        }
    
        function parseCoords(text) {
            const m = String(text || "").match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
            return m ? m[1].padStart(3, "0") + "|" + m[2].padStart(3, "0") : null;
        }
    
        function normalizeTime(t) {
            const parts = t.split(":");
            return String(parseInt(parts[0], 10)).padStart(2, "0") + ":" + parts[1] + ":" + parts[2];
        }
    
        // ── Attacks page parsing ───────────────────────────────────────
        /**
         * Parse the "overview_villages&m=6&subtype=attacks" page.
         * Returns Array<Attack> where Attack = { commandId, currentLabel,
         * srcCoords, tgtCoords, originName, arrivalTimestamp }.
         */
        function parseAttacksPage(html, pageServerTime) {
            const doc = new DOMParser().parseFromString(html, "text/html");
            const tables = doc.querySelectorAll("table.borderlist");
            const out = [];
            const candidates = [];
    
            // The attacks table is usually tables[3], but be defensive.
            if (tables[3]) candidates.push(tables[3]);
            for (let i = 0; i < tables.length; i++) {
                if (i !== 3) candidates.push(tables[i]);
            }
    
            for (const tbl of candidates) {
                const rows = tbl.querySelectorAll("tr");
                let found = 0;
    
                for (let r = 1; r < rows.length; r++) {
                    const tds = rows[r].querySelectorAll("td");
                    if (tds.length < 5 || tds[0].getAttribute("colspan")) continue;
    
                    const cmdA = tds[0].querySelector("a[href*='id=']");
                    if (!cmdA) continue;
    
                    const commandId = urlParam(cmdA.getAttribute("href"), "id");
                    if (!commandId) continue;
    
                    const labelSpan = tds[0].querySelector("span[id^='qeText']");
                    const currentLabel = labelSpan
                        ? (labelSpan.getAttribute("title") || labelSpan.textContent || "").trim()
                        : (tds[0].textContent || "").trim().split(/\s+/)[0] || "Attack";
    
                    const tgtCoords = parseCoords(tds[1].textContent);
    
                    const originLinks = tds[2].querySelectorAll("a");
                    let originName = "";
                    let srcCoords = "";
    
                    if (originLinks.length >= 1) {
                        originName = (
                            originLinks[0].getAttribute("title") ||
                            originLinks[0].textContent ||
                            ""
                        ).trim();
                    }
                    if (originLinks.length >= 2) {
                        srcCoords =
                            parseCoords(originLinks[1].textContent) ||
                            parseCoords(tds[2].textContent);
                    } else {
                        srcCoords = parseCoords(tds[2].textContent);
                    }
    
                    let remaining = 0;
                    const timeSpan = tds[4].querySelector("span[time]");
                    if (timeSpan) {
                        remaining = parseInt(timeSpan.getAttribute("time"), 10) || 0;
                    } else {
                        const m = (tds[4].textContent || "").match(/(\d+):(\d+):(\d+)/);
                        if (m) remaining = +m[1] * 3600 + +m[2] * 60 + +m[3];
                    }
    
                    if (!commandId || !srcCoords || !tgtCoords || remaining <= 0) continue;
    
                    out.push({
                        commandId,
                        currentLabel,
                        srcCoords,
                        tgtCoords,
                        originName,
                        arrivalTimestamp: Math.floor(pageServerTime + remaining),
                    });
                    found++;
                }
    
                if (found > 0) break;
            }
            return out;
        }
    
        /**
         * Extract the server timestamp from a fetched page's HTML.
         * Falls back to the live DOM's #servertime, then to Date.now().
         */
        function extractServerTime(html) {
            const m = html.match(/id="servertime"[^>]*time="(\d+)"/);
            if (m) return parseInt(m[1], 10);
    
            const live = document.getElementById("servertime");
            const t = live ? parseInt(live.getAttribute("time"), 10) : 0;
            return t || Math.floor(Date.now() / 1000);
        }
    
        /**
         * Parse the maximum "start=" pagination offset from an attacks page.
         */
        function extractMaxStart(html) {
            const doc = new DOMParser().parseFromString(html, "text/html");
            let maxStart = 0;
            for (const a of doc.querySelectorAll('a[href*="start="]')) {
                const s = urlParam(a.getAttribute("href"), "start");
                if (s) maxStart = Math.max(maxStart, parseInt(s, 10));
            }
            return maxStart;
        }
    
        /**
         * Extract exact arrival time (HH:MM:SS) from a command detail page.
         * Returns null if not found.
         */
        function parseExactArrival(html) {
            let m = html.match(/at\s+(\d{1,2}:\d{2}:\d{2})\s+O'Clock/i);
            if (m) return normalizeTime(m[1]);
            m = html.match(/v\s+(\d{1,2}:\d{2}:\d{2})(?:\s+hodin)?/i);
            if (m) return normalizeTime(m[1]);
            return null;
        }
    
        // ── URLs ───────────────────────────────────────────────────────
        function attacksListUrl() {
            const vid = getCurrentVillageId();
            return "/game.php?village=" + vid +
                "&s=overview_villages&m=6&type=all&subtype=attacks" + getAvSuffix();
        }
    
        function commandDetailUrl(commandId) {
            const vid = getCurrentVillageId();
            return "/game.php?village=" + vid +
                "&s=info_command&id=" + commandId + getAvSuffix();
        }
    
        function renameCommandUrl(commandId) {
            return "/zjax.php?func=renamecommand&fclass=game&id=" +
                encodeURIComponent(commandId) + "&type=2" + getAvSuffix();
        }
    
        // ── Panel ──────────────────────────────────────────────────────
        /**
         * Mount the panel.
         *
         * @param {Object} opts
         *   {
         *     strings: { panelTitle, infoText, status, start, stop, runNow, clearMemory, logLabel, noRenames },
         *     isRunning: () => boolean,
         *     onStart, onStop, onRunNow, onClearMemory,
         *     onClose,    // feature flips its own panelOpen flag
         *     loadPosition: () => { left, top },
         *     savePosition: (left, top) => void,
         *     getLog: () => Array<{ t, m }>,
         *   }
         * @returns {Object} handles
         */
        function mountPanel(opts) {
            document.getElementById(PANEL_ID)?.remove();
    
            const panel = document.createElement("div");
            panel.id = PANEL_ID;
    
            const bar = document.createElement("div");
            bar.className = "ara-bar";
            bar.innerHTML = "<span>" + opts.strings.panelTitle + "</span>";
            const xBtn = document.createElement("span");
            xBtn.className = "ara-x";
            xBtn.textContent = "✕";
            xBtn.addEventListener("click", () => opts.onClose());
            bar.appendChild(xBtn);
    
            const body = document.createElement("div");
            body.className = "ara-body";
    
            const info = document.createElement("div");
            info.className = "ara-info";
            info.textContent = opts.strings.infoText;
            body.appendChild(info);
    
            const msg = document.createElement("div");
            msg.id = STATUS_ID;
            msg.className = "ara-msg";
            msg.textContent = opts.strings.status || "";
            body.appendChild(msg);
    
            const btns = document.createElement("div");
            btns.className = "ara-btns";
    
            const startBtn = document.createElement("div");
            startBtn.id = "ara_startbtn";
            const running = opts.isRunning();
            startBtn.className = "ara-b " + (running ? "ara-by" : "ara-bg");
            startBtn.textContent = running ? opts.strings.stop : opts.strings.start;
            startBtn.addEventListener("click", () => {
                if (opts.isRunning()) opts.onStop();
                else opts.onStart();
            });
    
            const nowBtn = document.createElement("div");
            nowBtn.className = "ara-b ara-br";
            nowBtn.textContent = opts.strings.runNow;
            nowBtn.addEventListener("click", () => opts.onRunNow());
    
            const clearBtn = document.createElement("div");
            clearBtn.className = "ara-b ara-bw";
            clearBtn.textContent = opts.strings.clearMemory;
            clearBtn.addEventListener("click", () => opts.onClearMemory());
    
            btns.append(startBtn, nowBtn, clearBtn);
            body.appendChild(btns);
    
            const logLabel = document.createElement("div");
            logLabel.className = "ara-log-label";
            logLabel.textContent = opts.strings.logLabel;
    
            const logDiv = document.createElement("div");
            logDiv.id = LOG_ID;
            logDiv.className = "ara-log";
    
            body.append(logLabel, logDiv);
            panel.append(bar, body);
            document.body.appendChild(panel);
    
            // ── Restore position ───────────────────────────────────────
            const saved = opts.loadPosition();
            if (saved.left && saved.top) {
                panel.style.left = saved.left;
                panel.style.top = saved.top;
            }
    
            // ── Drag-to-move ───────────────────────────────────────────
            let ox = 0, oy = 0, sx = 0, sy = 0;
            let onMove = null;
            let onUp = null;
    
            const onDown = (e) => {
                if (e.button !== 0 || e.target.classList.contains("ara-x")) return;
                const r = panel.getBoundingClientRect();
                ox = e.clientX - r.left;
                oy = e.clientY - r.top;
                sx = e.clientX;
                sy = e.clientY;
    
                onMove = (ev) => {
                    if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return;
                    panel.style.left = ev.clientX - ox + "px";
                    panel.style.top = ev.clientY - oy + "px";
                    panel.style.right = panel.style.bottom = "auto";
                };
                onUp = () => {
                    document.removeEventListener("mousemove", onMove);
                    document.removeEventListener("mouseup", onUp);
                    opts.savePosition(panel.style.left, panel.style.top);
                    onMove = null;
                    onUp = null;
                };
                document.addEventListener("mousemove", onMove);
                document.addEventListener("mouseup", onUp);
            };
            bar.addEventListener("mousedown", onDown);
    
            return {
                panel,
    
                show() { panel.style.display = "block"; },
                hide() { panel.style.display = "none"; },
                isVisible() { return panel.style.display !== "none"; },
    
                setStatus(text) {
                    const e = document.getElementById(STATUS_ID);
                    if (e) e.textContent = text;
                },
    
                setButtonState(running) {
                    const b = document.getElementById("ara_startbtn");
                    if (!b) return;
                    b.textContent = running ? opts.strings.stop : opts.strings.start;
                    b.className = "ara-b " + (running ? "ara-by" : "ara-bg");
                },
    
                renderLog() {
                    const e = document.getElementById(LOG_ID);
                    if (!e) return;
                    try {
                        const log = opts.getLog();
                        e.innerHTML = log.slice().reverse().map((entry) => {
                            const ts = new Date(entry.t)
                                .toLocaleTimeString("en-GB", { hour12: false });
                            return `<div class="ara-lrow"><span class="ara-lts">${ts}</span> ${entry.m}</div>`;
                        }).join("") ||
                            `<div class="ara-empty-log">${opts.strings.noRenames}</div>`;
                    } catch {
                        e.innerHTML = "";
                    }
                },
    
                _detachDrag() {
                    bar.removeEventListener("mousedown", onDown);
                    if (onMove) document.removeEventListener("mousemove", onMove);
                    if (onUp) document.removeEventListener("mouseup", onUp);
                },
            };
        }
    
        // ── Cleanup ────────────────────────────────────────────────────
        let _activeHandles = null;
    
        function setActiveHandles(h) { _activeHandles = h; }
        function getActiveHandles() { return _activeHandles; }
    
        function cleanup() {
            if (_activeHandles) {
                try { _activeHandles._detachDrag(); } catch { }
                _activeHandles = null;
            }
            document.getElementById(PANEL_ID)?.remove();
        }
    
        // ── Exports ────────────────────────────────────────────────────
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.autoRenameAttacks = {
            PANEL_ID,
    
            detectLang,
    
            // URL helpers
            getCurrentVillageId,
            getAvSuffix,
            attacksListUrl,
            commandDetailUrl,
            renameCommandUrl,
    
            // text utils
            sanitise,
            parseCoords,
    
            // parsers
            parseAttacksPage,
            extractServerTime,
            extractMaxStart,
            parseExactArrival,
    
            // UI
            mountPanel,
            setActiveHandles,
            getActiveHandles,
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/full-army-calc.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/full-army-calc.js.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const WRAPPER_ID = "army-calculator-wrapper";
        const CONTAINER_ID = "army-points-calculator";
    
        // ── Pure data tables (presentation-adjacent, adapter-owned) ────
        const UNIT_IMAGE_FILES = {
            "Farmářská domobrana": "unit_farmer.png",
            "Templář": "unit_spear.png",
            "Zbrojnoš": "unit_sword.png",
            "Berserkr": "unit_axe.png",
            "Lučištník": "unit_bow.png",
            "Špión": "unit_spy.png",
            "Křižák": "unit_light.png",
            "Černý rytíř": "unit_heavy.png",
            "Beranidlo": "unit_ram.png",
            "Katapult": "unit_kata.png",
            "Hrabě": "unit_snob.png",
        };
    
        const DYNAMIC_UNITS = [
            { name: "Domobrana", file: "unit_farmer.png", baseDef: 40 },
            { name: "Templář", file: "unit_spear.png", baseDef: 300 },
            { name: "Zbrojnoš", file: "unit_sword.png", baseDef: 100 },
            { name: "Berserkr", file: "unit_axe.png", baseDef: 70 },
            { name: "Lučištník", file: "unit_bow.png", baseDef: 400 },
            { name: "Špión", file: "unit_spy.png", baseDef: 10 },
            { name: "Křižák", file: "unit_light.png", baseDef: 200 },
            { name: "Černý rytíř", file: "unit_heavy.png", baseDef: 1500 },
            { name: "Beranidlo", file: "unit_ram.png", baseDef: 100 },
            { name: "Katapult", file: "unit_kata.png", baseDef: 400 },
            { name: "Hrabě", file: "unit_snob.png", baseDef: 300 },
        ];
    
        const WALL_BONUSES = [
            100, 105, 109, 114, 118, 123, 128, 133, 138, 143,
            149, 155, 161, 168, 174, 181, 188, 196, 204, 212, 220,
        ];
    
        const UNIT_KEY_MAP = {
            farmer: "Domobrana",
            spear: "Templář",
            sword: "Zbrojnoš",
            axe: "Berserkr",
            bow: "Lučištník",
            spy: "Špión",
            light: "Křižák",
            heavy: "Černý rytíř",
            ram: "Beranidlo",
            kata: "Katapult",
            snob: "Hrabě",
        };
    
        function getBaseUrl() {
            return `${window.location.origin}/img/units/`;
        }
    
    
        /**
         * Create an accordion section.
         *
         * @param {string} title
         * @param {string} id       - stable ID for persisted open/closed state
         * @param {string} contentHTML
         * @param {boolean} defaultOpen
         * @param {Object} state    - mutable object the caller persists
         * @param {Function} onToggle - (id, isOpen) => void
         */
        function createAccordion(title, id, contentHTML, defaultOpen, state, onToggle) {
            const isOpen = state[id] !== undefined ? state[id] : defaultOpen;
    
            const wrapper = document.createElement("div");
            wrapper.className = "acc-section";
    
            const header = document.createElement("div");
            header.className = "acc-header";
    
            const body = document.createElement("div");
            body.className = "acc-body";
            body.innerHTML = contentHTML;
    
            header.innerHTML = `<span class="acc-icon">${isOpen ? "▼" : "►"}</span> <span>${title}</span>`;
            body.style.display = isOpen ? "block" : "none";
    
            header.addEventListener("click", () => {
                const isHidden = body.style.display === "none";
                body.style.display = isHidden ? "block" : "none";
                header.querySelector(".acc-icon").textContent = isHidden ? "▼" : "►";
                state[id] = isHidden;
                if (onToggle) onToggle(id, isHidden);
            });
    
            wrapper.appendChild(header);
            wrapper.appendChild(body);
            return wrapper;
        }
    
        // ── Table HTML builders ────────────────────────────────────────
        function buildBodyTableHTML(savedCounts, unitData) {
            let html = `<table><thead><tr><th class="col-icon">Icon</th><th>Body/ks</th><th>Počet</th><th>Celkem</th></tr></thead><tbody>`;
            for (const unit in unitData) {
                const val = savedCounts[unit] !== undefined ? savedCounts[unit] : 0;
                html += `<tr data-unit-name="${unit}">
                <td class="unit-icon-cell"><img src="${getBaseUrl()}${UNIT_IMAGE_FILES[unit]}"></td>
                <td class="cell-right">${unitData[unit].toFixed(2)}</td>
                <td><input type="number" min="0" value="${val}" class="unit-count" data-points="${unitData[unit]}"></td>
                <td class="unit-total cell-right">0.00</td>
            </tr>`;
            }
            html += `</tbody><tfoot>
            <tr class="total-row">
                <td colspan="3" class="cell-right">CELKEM BODŮ:</td>
                <td id="grand-total" class="cell-right">0.00</td>
            </tr>
        </tfoot></table>`;
            return html;
        }
    
        function buildCargoTableHTML(savedCargo, cargoUnits) {
            let html = `<table><thead><tr><th class="col-icon">Icon</th><th>Nosnost</th><th>Počet</th><th>Celkem</th></tr></thead><tbody>`;
            for (const unit in cargoUnits) {
                const val = savedCargo[unit] !== undefined ? savedCargo[unit] : 0;
                html += `<tr data-unit-name="${unit}">
                <td class="unit-icon-cell"><img src="${getBaseUrl()}${UNIT_IMAGE_FILES[unit]}"></td>
                <td class="cell-center">${cargoUnits[unit]}</td>
                <td><input type="number" min="0" value="${val}" class="cargo-count" data-capacity="${cargoUnits[unit]}"></td>
                <td class="cargo-total cell-right">0</td>
            </tr>`;
            }
            html += `</tbody><tfoot>
            <tr class="total-row">
                <td colspan="2" class="cell-right">CELKEM:</td>
                <td id="grand-cargo-count">0</td>
                <td id="grand-cargo-total" class="cell-right">0</td>
            </tr>
        </tfoot></table>`;
            return html;
        }
    
        function buildAttackTableHTML(savedAttack, attackUnits) {
            let html = `<table><thead><tr><th class="col-icon">Icon</th><th>Počet</th><th>Celkem</th></tr></thead><tbody>`;
            for (const unit in attackUnits) {
                const val = savedAttack[unit] !== undefined ? savedAttack[unit] : 0;
                html += `<tr data-unit-name="${unit}">
                <td class="unit-icon-cell"><img src="${getBaseUrl()}${UNIT_IMAGE_FILES[unit]}"></td>
                <td><input type="number" min="0" value="${val}" class="attack-count" data-attack="${attackUnits[unit]}"></td>
                <td class="attack-total cell-right">0</td>
            </tr>`;
            }
            html += `</tbody><tfoot>
            <tr class="total-row">
                <td class="cell-center">CEL:</td>
                <td id="grand-attack-count">0</td>
                <td id="grand-attack-total" class="cell-right">0</td>
            </tr>
        </tfoot></table>`;
            return html;
        }
    
        function buildDynTableHTML(savedDyn, savedWall, savedMon) {
            let html = `
            <div class="dyn-controls-row">
                <button id="dyn-copy-btn">COPY</button>
                <img src="${window.location.origin}/img/buildings/wall.png" class="dyn-wall-icon" alt="">
                <select id="dyn-wall-level">`;
    
            for (let i = 0; i <= 20; i++) {
                html += `<option value="${i}" ${i == savedWall ? "selected" : ""}>Lv ${i}</option>`;
            }
    
            html += `</select>
                <label class="dyn-monument-label">
                    <input type="checkbox" id="dyn-monument-toggle" ${savedMon ? "checked" : ""}> +110%
                </label>
            </div>
            <div class="dyn-bonus-display">
                Celkový bonus: <span id="dyn-total-bonus-pct">100</span> %
            </div>
            <table><thead><tr><th class="col-icon">Icon</th><th>Počet</th><th>Celkem</th></tr></thead><tbody>`;
    
            DYNAMIC_UNITS.forEach((u, idx) => {
                const val = savedDyn[u.name] !== undefined ? savedDyn[u.name] : 0;
                html += `<tr data-idx="${idx}" data-unit-name="${u.name}">
                <td class="unit-icon-cell"><img src="${getBaseUrl()}${u.file}" alt=""></td>
                <td><input type="number" min="0" value="${val}" class="dyn-unit-count"></td>
                <td class="dyn-unit-total cell-right">0</td>
            </tr>`;
            });
    
            html += `</tbody><tfoot>
            <tr class="total-row">
                <td class="cell-center">CEL:</td>
                <td id="dyn-grand-count">0</td>
                <td id="dyn-grand-total" class="cell-right">0</td>
            </tr>
        </tfoot></table>`;
            return html;
        }
    
        /**
         * Read every input in the panel, compute totals, write outputs.
         * Returns the raw numeric state — the feature uses this to persist.
         */
        function recomputeAll({ wallBonuses, dynamicUnits }) {
            const container = document.getElementById(CONTAINER_ID);
            if (!container) return null;
    
            // ── Body ───────────────────────────────────────────────
            let tBody = 0;
            const bodyCounts = {};
            container.querySelectorAll(".unit-count").forEach((inp) => {
                const val = parseInt(inp.value) || 0;
                const pts = parseFloat(inp.dataset.points) || 0;
                const unitName = inp.closest("tr").dataset.unitName;
                bodyCounts[unitName] = inp.value;
                inp.closest("tr").querySelector(".unit-total").textContent = (pts * val).toFixed(2);
                tBody += pts * val;
            });
            const grandTotal = document.getElementById("grand-total");
            if (grandTotal) grandTotal.textContent = tBody.toFixed(2);
    
            // ── Cargo ──────────────────────────────────────────────
            let tCargoC = 0, tCargo = 0;
            const cargoCounts = {};
            container.querySelectorAll(".cargo-count").forEach((inp) => {
                const val = parseInt(inp.value) || 0;
                const cap = parseInt(inp.dataset.capacity) || 0;
                const unitName = inp.closest("tr").dataset.unitName;
                cargoCounts[unitName] = inp.value;
                inp.closest("tr").querySelector(".cargo-total").textContent = cap * val;
                tCargoC += val;
                tCargo += cap * val;
            });
            const grandCargoCount = document.getElementById("grand-cargo-count");
            const grandCargoTotal = document.getElementById("grand-cargo-total");
            if (grandCargoCount) grandCargoCount.textContent = tCargoC;
            if (grandCargoTotal) grandCargoTotal.textContent = tCargo;
    
            // ── Attack ─────────────────────────────────────────────
            let tAtkC = 0, tAtk = 0;
            const attackCounts = {};
            container.querySelectorAll(".attack-count").forEach((inp) => {
                const val = parseInt(inp.value) || 0;
                const atk = parseInt(inp.dataset.attack) || 0;
                const unitName = inp.closest("tr").dataset.unitName;
                attackCounts[unitName] = inp.value;
                inp.closest("tr").querySelector(".attack-total").textContent =
                    (atk * val).toLocaleString("cs-CZ");
                tAtkC += val;
                tAtk += atk * val;
            });
            const grandAtkCount = document.getElementById("grand-attack-count");
            const grandAtkTotal = document.getElementById("grand-attack-total");
            if (grandAtkCount) grandAtkCount.textContent = tAtkC.toLocaleString("cs-CZ");
            if (grandAtkTotal) grandAtkTotal.textContent = tAtk.toLocaleString("cs-CZ");
    
            // ── Dynamic defense ────────────────────────────────────
            const wallSelect = document.getElementById("dyn-wall-level");
            const monToggle = document.getElementById("dyn-monument-toggle");
            const bonusEl = document.getElementById("dyn-total-bonus-pct");
    
            let wall = 0;
            let monument = false;
            const dynCounts = {};
    
            if (wallSelect && monToggle && bonusEl) {
                const lvl = parseInt(wallSelect.value) || 0;
                const bonus = wallBonuses[lvl] + (monToggle.checked ? 110 : 0);
                bonusEl.textContent = bonus;
    
                wall = lvl;
                monument = monToggle.checked;
    
                let tDynC = 0, tDyn = 0;
                container.querySelectorAll(".dyn-unit-count").forEach((inp) => {
                    const val = parseInt(inp.value) || 0;
                    const idx = parseInt(inp.closest("tr").dataset.idx);
                    const name = inp.closest("tr").dataset.unitName;
                    dynCounts[name] = val;
                    const score = Math.round(val * dynamicUnits[idx].baseDef * (bonus / 100));
                    inp.closest("tr").querySelector(".dyn-unit-total").textContent =
                        score.toLocaleString("cs-CZ");
                    tDynC += val;
                    tDyn += score;
                });
                const dynGrandCount = document.getElementById("dyn-grand-count");
                const dynGrandTotal = document.getElementById("dyn-grand-total");
                if (dynGrandCount) dynGrandCount.textContent = tDynC.toLocaleString("cs-CZ");
                if (dynGrandTotal) dynGrandTotal.textContent = tDyn.toLocaleString("cs-CZ");
            }
    
            return {
                bodyCounts,
                cargoCounts,
                attackCounts,
                dynCounts,
                wall,
                monument,
            };
        }
    
        // ── COPY scraper (reads game page DOM) ─────────────────────────
        /**
         * Scrape the current page for unit counts and fill the dynamic-defense inputs.
         * Returns true if it filled anything.
         */
        function scrapeAndFillDynCounts() {
            const unitLinks = document.querySelectorAll('table.noborder a[href*="unit="]');
            if (unitLinks.length === 0) return false;
    
            document.querySelectorAll(".dyn-unit-count").forEach((i) => { i.value = 0; });
    
            unitLinks.forEach((link) => {
                const m = link.href.match(/unit=([^&]+)/);
                if (!m) return;
                const mapped = UNIT_KEY_MAP[m[1]];
                if (!mapped) return;
    
                const val = parseInt(link.parentElement.textContent.replace(/\./g, "").trim()) || 0;
                const inp = document.querySelector(
                    `.acc-body tr[data-unit-name="${mapped}"] input.dyn-unit-count`
                );
                if (inp) inp.value = val;
            });
    
            return true;
        }
    
        // ── Panel mount ────────────────────────────────────────────────
        /**
         * Build the full panel. Returns handles.
         *
         * @param {Object} opts
         *   {
         *     unitData, cargoUnits, attackUnits, wallBonuses, dynamicUnits,
         *     savedState: { bodyCounts, cargoCounts, attackCounts, dynCounts, wall, monument, accordionStates },
         *     onAccordionToggle: (id, isOpen) => void,
         *     onInput: () => void,       // debounced save + recompute
         *     onReset: () => void,
         *     onClose: () => void,
         *     onCopy: () => void,
         *     isOpenInitially: boolean,
         *   }
         * @returns {Object} handles
         */
        function mountPanel(opts) {
    
            // Remove any stale panel first.
            document.getElementById(WRAPPER_ID)?.remove();
    
            const wrapper = document.createElement("div");
            wrapper.id = WRAPPER_ID;
    
            const container = document.createElement("div");
            container.id = CONTAINER_ID;
            container.style.display = opts.isOpenInitially ? "flex" : "none";
    
            // ── Header ─────────────────────────────────────────────
            const headerBar = document.createElement("div");
            headerBar.className = "ka-header-bar";
            headerBar.innerHTML = `
                <button id="calc-reset-btn" class="ka-btn ka-btn-reset" title="Vynulovat čísla">C</button>
                <span class="ka-title">👑 KINGSAGE PANEL</span>
                <button id="calc-close-btn" class="ka-btn ka-btn-close" title="Schovat">Zavřít</button>
            `;
            container.appendChild(headerBar);
    
            // ── Drag ───────────────────────────────────────────────
            let isDragging = false, currentX, currentY, initialX, initialY, xOffset = 0, yOffset = 0;
    
            const onDown = (e) => {
                if (e.target.tagName === "BUTTON") return;
                initialX = e.clientX - xOffset;
                initialY = e.clientY - yOffset;
                isDragging = true;
            };
            const onUp = () => { isDragging = false; };
            const onMove = (e) => {
                if (!isDragging) return;
                e.preventDefault();
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
                xOffset = currentX;
                yOffset = currentY;
                wrapper.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
            };
            headerBar.addEventListener("mousedown", onDown);
            document.addEventListener("mouseup", onUp);
            document.addEventListener("mousemove", onMove);
    
            // ── Close / Reset ──────────────────────────────────────
            headerBar.querySelector("#calc-close-btn").addEventListener("click", () => {
                container.style.display = "none";
                opts.onClose();
            });
            headerBar.querySelector("#calc-reset-btn").addEventListener("click", () => {
                container.querySelectorAll('input[type="number"]').forEach((i) => { i.value = "0"; });
                opts.onReset();
            });
    
            // ── Body / Cargo / Attack / Defense accordions ─────────
            const accState = opts.savedState.accordionStates || {};
    
            container.appendChild(createAccordion(
                "📊 KALKULAČKA: BODY", "body",
                buildBodyTableHTML(opts.savedState.bodyCounts, opts.unitData),
                false, accState, opts.onAccordionToggle,
            ));
    
            container.appendChild(createAccordion(
                "📦 KALKULAČKA: NOSNOST", "nosnost",
                buildCargoTableHTML(opts.savedState.cargoCounts, opts.cargoUnits),
                false, accState, opts.onAccordionToggle,
            ));
    
            container.appendChild(createAccordion(
                "⚔️ KALKULAČKA: ÚTOK", "utok",
                buildAttackTableHTML(opts.savedState.attackCounts, opts.attackUnits),
                false, accState, opts.onAccordionToggle,
            ));
    
            container.appendChild(createAccordion(
                "🏰 KALKULAČKA: OBRANA", "obrana",
                buildDynTableHTML(opts.savedState.dynCounts, opts.savedState.wall, opts.savedState.monument),
                false, accState, opts.onAccordionToggle,
            ));
    
            // ── Legend ─────────────────────────────────────────────
            const legendDiv = document.createElement("div");
            legendDiv.className = "custom-legend-box";
            legendDiv.innerHTML = `
                <div class="legend-item"><span>🟣</span> <span>vip, priority, high value</span></div>
                <div class="legend-item"><span>🟠</span> <span>incoming, scout, raid, attack</span></div>
                <div class="legend-item"><span>🔴</span> <span>enemy, hostile</span></div>
                <div class="legend-item"><span>🟢</span> <span>ally, alliance</span></div>
                <div class="legend-item"><span>⚪</span> <span>neutral, farm</span></div>
                <div class="legend-item"><span>🔵</span> <span>anything else</span></div>`;
            container.appendChild(legendDiv);
    
            wrapper.appendChild(container);
            document.body.appendChild(wrapper);
    
            // ── COPY button ────────────────────────────────────────
            const copyBtn = document.getElementById("dyn-copy-btn");
            if (copyBtn) {
                copyBtn.addEventListener("click", () => opts.onCopy());
            }
    
            // ── Wall + monument listeners ──────────────────────────
            const wallSel = document.getElementById("dyn-wall-level");
            const monChk = document.getElementById("dyn-monument-toggle");
            if (wallSel) wallSel.addEventListener("change", opts.onInput);
            if (monChk) monChk.addEventListener("change", opts.onInput);
    
            // ── Generic input listeners ────────────────────────────
            container.querySelectorAll('input[type="number"]').forEach((input) => {
                input.addEventListener("input", opts.onInput);
            });
    
            return {
                wrapper,
                container,
    
                isVisible() { return container.style.display !== "none"; },
                show() { container.style.display = "flex"; },
                hide() { container.style.display = "none"; },
    
                /** Wipe all input values to 0 (used by reset). */
                zeroInputs() {
                    container.querySelectorAll('input[type="number"]').forEach((i) => { i.value = "0"; });
                },
    
                /** Update the wall-level select. */
                setWall(level) {
                    const sel = document.getElementById("dyn-wall-level");
                    if (sel) sel.value = String(level);
                },
    
                /** Update the monument checkbox. */
                setMonument(on) {
                    const chk = document.getElementById("dyn-monument-toggle");
                    if (chk) chk.checked = !!on;
                },
    
                _detachDrag() {
                    headerBar.removeEventListener("mousedown", onDown);
                    document.removeEventListener("mouseup", onUp);
                    document.removeEventListener("mousemove", onMove);
                },
            };
        }
    
        // ── Cleanup ────────────────────────────────────────────────────
        let _activeHandles = null;
    
        function setActiveHandles(h) { _activeHandles = h; }
        function getActiveHandles() { return _activeHandles; }
    
        function cleanup() {
            if (_activeHandles) {
                try { _activeHandles._detachDrag(); } catch { }
                _activeHandles = null;
            }
            document.getElementById(WRAPPER_ID)?.remove();
            document.getElementById(STYLE_ID)?.remove();
        }
    
        // ── Exports ────────────────────────────────────────────────────
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.fullArmyCalc = {
            WRAPPER_ID,
            CONTAINER_ID,
    
            // constants (feature reuses for table-building)
            DYNAMIC_UNITS,
            WALL_BONUSES,
            mountPanel,
    
            // computation
            recomputeAll,
    
            // scrape
            scrapeAndFillDynCounts,
    
            // lifecycle
            setActiveHandles,
            getActiveHandles,
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/attacks-flag-banner.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/attacks-flag-banner.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        // ── Element IDs ────────────────────────────────────────────────
        const WRAPPER_ID = "kes_attacks_wrapper";
        const HOVERBOX_ID = "kes_attacks_hoverbox";
        const ORIGINS_OVERLAY_ID = "kes_origins_overlay";
        const ORIGINS_MODAL_ID = "kes_origins_modal";
        const EXTRACT_OVERLAY_ID = "kes_extract_overlay";
        const EXTRACT_MODAL_ID = "kes_extract_modal";
        const LOADING_INDICATOR_ID = "kes_loading_indicator";
    
        // ── Unit tables (adapter-owned: image paths, display names) ────
        const UNIT_IMG = {
            farmer: "/img/units/unit_farmer.png",
            sword: "/img/units/unit_sword.png",
            spear: "/img/units/unit_spear.png",
            axe: "/img/units/unit_axe.png",
            bow: "/img/units/unit_bow.png",
            spy: "/img/units/unit_spy.png",
            light: "/img/units/unit_light.png",
            heavy: "/img/units/unit_heavy.png",
            ram: "/img/units/unit_ram.png",
            kata: "/img/units/unit_kata.png",
            snob: "/img/units/unit_snob.png",
            unknown: "/img/command/attack.png",
        };
    
        const UNITS_DISPLAY = {
            spy: "Spy",
            light: "Crusader",
            heavy: "Black Knight",
            axe: "Berserker",
            farmer: "Militia",
            sword: "Templar",
            ram: "Battering Ram",
            kata: "Trebuchet",
            snob: "Count",
            spear: "Squire",
            bow: "Long-bow",
        };
    
        // ── Helpers ────────────────────────────────────────────────────
        function escapeHtml(s) {
            return String(s ?? "").replace(
                /[&<>"']/g,
                (c) =>
                    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
            );
        }
    
        function parseCoords(text) {
            const m = String(text || "").match(/(\d{3}\|\d{3})/);
            return m ? m[1] : null;
        }
    
        function coordsToXY(coords) {
            const [x, y] = coords.split("|").map(Number);
            return { x, y };
        }
    
        function calculateDistance(source, target) {
            const a = coordsToXY(source);
            const b = coordsToXY(target);
            const dx = Math.abs(a.x - b.x);
            const dy = Math.abs(a.y - b.y);
            return Math.sqrt(dx * dx + dy * dy);
        }
    
        function buildMapUrl(coords) {
            const [x, y] = String(coords).split("|");
            const p = new URLSearchParams(location.search);
            const villageId = p.get("village") || "";
            const u = new URL(location.origin + "/game.php");
            if (villageId) u.searchParams.set("village", villageId);
            u.searchParams.set("s", "map");
            u.searchParams.set("x", x);
            u.searchParams.set("y", y);
            return u.toString();
        }
    
        function decodeHtmlEntities(str) {
            const txt = document.createElement("textarea");
            txt.innerHTML = str;
            return txt.value;
        }
    
        function extractVillageName(cell) {
            if (!cell) return "";
            const links = cell.querySelectorAll("a");
            for (const link of links) {
                const href = link.getAttribute("href") || link.href || "";
                if (href.includes("info_village")) {
                    const title = link.getAttribute("title");
                    if (title && title.trim()) return title.trim();
                    const text = (link.textContent || "").trim();
                    if (text) return text;
                }
            }
            return "";
        }
    
        function formatDuration(sec) {
            sec = Math.max(0, Math.floor(Number(sec) || 0));
            const h = Math.floor(sec / 3600);
            const m = Math.floor((sec % 3600) / 60);
            const s = sec % 60;
            const pad = (x) => String(x).padStart(2, "0");
            return `${pad(h)}:${pad(m)}:${pad(s)}`;
        }
    
        function formatHHMMSSFromSecondsOfDay(sod) {
            sod = ((sod % 86400) + 86400) % 86400;
            return (
                String(Math.floor(sod / 3600)).padStart(2, "0") +
                ":" +
                String(Math.floor((sod % 3600) / 60)).padStart(2, "0") +
                ":" +
                String(sod % 60).padStart(2, "0")
            );
        }
    
        function getTimeColorClass(seconds) {
            const minutes = seconds / 60;
            if (minutes > 60) return "kes-time-green";
            if (minutes > 30) return "kes-time-yellow";
            return "kes-time-red";
        }
    
        // ── Hover box ──────────────────────────────────────────────────
        function ensureHoverBox() {
            if (document.getElementById(HOVERBOX_ID)) return;
            const box = document.createElement("div");
            box.id = HOVERBOX_ID;
            document.body.appendChild(box);
        }
    
        function showHover(html) {
            const box = document.getElementById(HOVERBOX_ID);
            if (box) {
                box.innerHTML = html;
                box.style.display = "block";
            }
        }
    
        function hideHover() {
            const box = document.getElementById(HOVERBOX_ID);
            if (box) box.style.display = "none";
        }
    
        // ── Table / row finders ────────────────────────────────────────
        function findAttacksTable() {
            const tables = Array.from(document.querySelectorAll("table.borderlist"));
            let bestTable = null;
            let bestScore = -1;
            for (const t of tables) {
                const rows = t.querySelectorAll("tr");
                if (rows.length < 2) continue;
                let coordCount = 0;
                for (const row of rows) {
                    const cells = row.querySelectorAll("td");
                    if (cells.length < 5) continue;
                    const destText = (cells[1]?.textContent || "").trim();
                    const origText = (cells[2]?.textContent || "").trim();
                    if (destText.match(/\d{3}\|\d{3}/) && origText.match(/\d{3}\|\d{3}/)) {
                        coordCount++;
                    }
                }
                if (coordCount > bestScore) {
                    bestScore = coordCount;
                    bestTable = t;
                }
            }
            return bestTable;
        }
    
        function getAttackPagesCount() {
            const attacksNum = document.querySelector("td.lay_tower_right_top_attack");
            if (!attacksNum) return 1;
            const num = parseInt(attacksNum.textContent.trim(), 10) || 0;
            return Math.ceil(num / 50) || 1;
        }
    
        function getCurrentVillageCoords() {
            const candidates = [
                document.querySelector(".villageName b"),
                document.querySelector("#village_name"),
                document.querySelector(".village_name"),
            ].filter(Boolean);
            for (const el of candidates) {
                const c = parseCoords(el.textContent);
                if (c) return c;
            }
            return null;
        }
    
        // ── Row parsing (from live DOM) ────────────────────────────────
        function parseAttackRow(tr, serverTimestamp) {
            const tds = tr.querySelectorAll("td");
            if (!tds || tds.length < 5) return null;
    
            const orderCell = tds[0];
            const destinationCell = tds[1];
            const originCell = tds[2];
            const remainingCell = tds[4];
    
            const orderText = (orderCell?.textContent || "")
                .trim()
                .replace(/\s+/g, " ");
            const target = parseCoords(destinationCell.textContent);
            const source = parseCoords(originCell.textContent);
    
            const timeSpan = remainingCell.querySelector("span[time]");
            let remaining;
            if (timeSpan) {
                remaining = parseInt(timeSpan.getAttribute("time"), 10);
            } else {
                const remainingText = (remainingCell.textContent || "").trim();
                const m = remainingText.match(/(\d{1,2}):(\d{2}):(\d{2})/);
                if (!m) return null;
                remaining = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
            }
    
            if (!source || !target || remaining == null) return null;
            const arrivalTimestamp = Math.floor(serverTimestamp + remaining);
    
            const defenderLink = destinationCell.querySelector("a");
            const defender = defenderLink ? defenderLink.textContent.trim() : "";
            const defenderHref = defenderLink ? defenderLink.href : "";
            const defenderVillage = extractVillageName(destinationCell);
    
            const attackerLinks = originCell.querySelectorAll("a");
            const attacker = attackerLinks[0] ? attackerLinks[0].textContent.trim() : "";
            const attackerHref = attackerLinks[0] ? attackerLinks[0].href : "";
            const attackerVillage = extractVillageName(originCell);
    
            let attackingAlliance = "";
            let attackingAllianceHref = "";
            for (const link of attackerLinks) {
                if (link.href && link.href.includes("info_ally")) {
                    attackingAlliance = link.textContent.trim().replace(/[\[\]]/g, "");
                    attackingAllianceHref = link.href;
                    break;
                }
            }
    
            return {
                source,
                target,
                timeRemaining: remaining,
                arrivalTimestamp,
                orderText,
                defender,
                defenderVillage,
                attacker,
                attackerVillage,
                attackingAlliance,
                defenderHref,
                attackerHref,
                attackingAllianceHref,
            };
        }
    
        // ── Row parsing (from fetched HTML) ────────────────────────────
        function parseAttackRowsFromHtml(html, fallbackServerTime) {
            const stMatch = html.match(/id="servertime"[^>]*time="(\d+)"/);
            const pageServerTime = stMatch ? parseInt(stMatch[1], 10) : fallbackServerTime;
    
            const tableRe = /<table[^>]*class="borderlist"[^>]*>([\s\S]*?)<\/table>/gi;
            let bestTableHtml = null;
            let bestCount = -1;
            let match;
            while ((match = tableRe.exec(html)) !== null) {
                const content = match[1];
                const coordMatches = content.match(/\d{3}\|\d{3}/g);
                const count = coordMatches ? coordMatches.length : 0;
                if (count > bestCount) {
                    bestCount = count;
                    bestTableHtml = content;
                }
            }
            if (!bestTableHtml) return [];
    
            const rowRe = /<tr>\s*<td class="list[01]">([\s\S]*?)<\/tr>/gi;
            const attacks = [];
            while ((match = rowRe.exec(bestTableHtml)) !== null) {
                const fullRowHtml =
                    "<td " + match[0].substring(match[0].indexOf("<td"));
                const allCellRe = /<td[^>]*>([\s\S]*?)<\/td>/gi;
                const allCells = [];
                let cm;
                while ((cm = allCellRe.exec(fullRowHtml)) !== null) {
                    allCells.push(cm[1]);
                }
                if (allCells.length < 5) continue;
    
                const orderCell = allCells[0];
                const destCell = allCells[1];
                const originCell = allCells[2];
                const remainCell = allCells[4];
    
                const orderText = decodeHtmlEntities(
                    orderCell.replace(/<[^>]+>/g, "").trim().replace(/\s+/g, " "),
                );
    
                const coordRe = /(\d{3}\|\d{3})/;
                const targetCoord = destCell.match(coordRe);
                const sourceCoord = originCell.match(coordRe);
                if (!targetCoord || !sourceCoord) continue;
    
                const timeMatch = remainCell.match(/time="(\d+)"/);
                let remaining;
                if (timeMatch) {
                    remaining = parseInt(timeMatch[1], 10);
                } else {
                    const tmMatch = remainCell.match(/(\d{1,2}):(\d{2}):(\d{2})/);
                    if (!tmMatch) continue;
                    remaining =
                        Number(tmMatch[1]) * 3600 +
                        Number(tmMatch[2]) * 60 +
                        Number(tmMatch[3]);
                }
    
                const arrivalTimestamp = Math.floor(pageServerTime + remaining);
    
                const defLinkMatch = destCell.match(
                    /<a[^>]*href="([^"]*info_player[^"]*)"[^>]*>([^<]*)<\/a>/,
                );
                const defender = defLinkMatch ? defLinkMatch[2].trim() : "";
                const defenderHref = defLinkMatch ? defLinkMatch[1] : "";
    
                const defVillMatch = destCell.match(
                    /<a[^>]*href="[^"]*info_village[^"]*"[^>]*title="([^"]*)"[^>]*>([^<]*)<\/a>/,
                );
                const defenderVillage = defVillMatch
                    ? (defVillMatch[1] || defVillMatch[2] || "").trim()
                    : "";
    
                const attLinkMatch = originCell.match(
                    /<a[^>]*href="([^"]*info_player[^"]*)"[^>]*>([^<]*)<\/a>/,
                );
                const attacker = attLinkMatch ? attLinkMatch[2].trim() : "";
                const attackerHref = attLinkMatch ? attLinkMatch[1] : "";
    
                const attVillMatch = originCell.match(
                    /<a[^>]*href="[^"]*info_village[^"]*"[^>]*title="([^"]*)"[^>]*>([^<]*)<\/a>/,
                );
                const attackerVillage = attVillMatch
                    ? (attVillMatch[1] || attVillMatch[2] || "").trim()
                    : "";
    
                const allyMatch = originCell.match(
                    /<a[^>]*href="([^"]*info_ally[^"]*)"[^>]*>\[?([^\]<]*)\]?<\/a>/,
                );
                const attackingAlliance = allyMatch ? allyMatch[2].trim() : "";
                const attackingAllianceHref = allyMatch ? allyMatch[1] : "";
    
                attacks.push({
                    source: sourceCoord[1],
                    target: targetCoord[1],
                    timeRemaining: remaining,
                    arrivalTimestamp,
                    orderText,
                    defender,
                    defenderVillage,
                    attacker,
                    attackerVillage,
                    attackingAlliance,
                    defenderHref,
                    attackerHref,
                    attackingAllianceHref,
                });
            }
            return attacks;
        }
    
        // ── Hover HTML builder ─────────────────────────────────────────
        /**
         * @param {Object} entry - attack memory entry
         * @param {Object} helpers - {
         *   getServerNowSeconds: () => number,
         *   calculateTravelTimeInSeconds: (src, tgt, unit) => number | null,
         *   formatServerTimeOfDayFromUnix: (ts) => string,
         * }
         */
        function buildHoverHtml(entry, helpers) {
            const serverNow = Math.floor(helpers.getServerNowSeconds());
            const dist = calculateDistance(entry.source, entry.target);
            const travel =
                helpers.calculateTravelTimeInSeconds(entry.source, entry.target, entry.unit) || 0;
            const returnTs = entry.sentAt ? entry.sentAt + 2 * travel : null;
            const timeLeft = Math.max(0, entry.arrivalTimestamp - serverNow);
            const own = getCurrentVillageCoords();
    
            const attacking_units = ["light", "axe", "ram", "snob"];
            const defending_units = ["heavy", "spear", "snob"];
    
            const unitLines = (from, to, units) => {
                if (!from || !to) {
                    return `<span class="kes-dim">Unknown current village</span>`;
                }
                let out = "";
                for (const u of units) {
                    const t = helpers.calculateTravelTimeInSeconds(from, to, u);
                    out += `<div>${UNITS_DISPLAY[u] || u}: <span class="kes-mono">${t == null ? "?" : formatDuration(t)}</span></div>`;
                }
                return out;
            };
    
            let html = "";
            if (entry.swapped) {
                const prev = entry.previousRenameText
                    ? `"${entry.previousRenameText}"`
                    : "rename";
                html += `<div class="kes-warn">⚠ SWAP DETECTED — defender's ${escapeHtml(prev)} was lost, slot was relaunched.</div>`;
                html += `<div class="kes-dim-sm">Original count was cancelled and replaced. Treat with suspicion.</div>`;
                html += `<div class="kes-sep"></div>`;
            }
    
            html += `<div><b>Detected Unit:</b> <span class="kes-mono">${UNITS_DISPLAY[entry.unit] || entry.unit}</span></div>`;
            html += `<div class="kes-dim-sm">First seen: ${formatDuration(entry.firstSeenTimeRemaining)} remaining</div>`;
            html += `<div class="kes-sep"></div>`;
    
            if (entry.sentAt) {
                html += `<div>Sent at: <span class="kes-mono">${helpers.formatServerTimeOfDayFromUnix(entry.sentAt)}</span></div>`;
            }
            if (returnTs) {
                html += `<div><b>Attacker returns:</b> <span class="kes-mono"><b>${helpers.formatServerTimeOfDayFromUnix(returnTs)}</b></span></div>`;
            }
    
            html += `<div>Arrival: <span class="kes-mono">${helpers.formatServerTimeOfDayFromUnix(entry.arrivalTimestamp)}</span></div>`;
            html += `<div>Time left: <span class="kes-mono">${formatDuration(timeLeft)}</span></div>`;
            html += `<div>Distance: <span class="kes-mono">${dist.toFixed(2)}</span> fields</div>`;
            html += `<div class="kes-sep"></div>`;
    
            html += `<div><b>Travel to attacker (${entry.source}):</b></div>`;
            html += unitLines(own, entry.source, attacking_units);
            html += `<div class="kes-sep-top"><b>Travel to defender (${entry.target}):</b></div>`;
            html += unitLines(own, entry.target, defending_units);
    
            return html;
        }
    
        // ── Custom UI construction ─────────────────────────────────────
        /**
         * Build the custom attacks UI, replacing the game's default table.
         *
         * @param {HTMLElement} originalTable
         * @param {Object} opts - {
         *   onFilterInput, onFilterTypeChange, onAlarmChange, onCountsOnlyChange,
         *   onShowNamesChange, onSelectAll, onIgnoreSelected, onManageOrigins,
         *   onExtractOrigins, onRefresh, onRowHover, onRowLeave, onRowActionClick
         * }
         * @returns {HTMLElement} wrapper element
         */
        function mountCustomUI(originalTable, opts) {
            originalTable.style.display = "none";
            const paginationRow = originalTable.querySelector("tr:first-child td[colspan]");
            if (paginationRow) paginationRow.style.display = "none";
    
            const wrapper = document.createElement("div");
            wrapper.id = WRAPPER_ID;
    
            // ── Header table ───────────────────────────────────────────
            const headerTable = document.createElement("table");
            headerTable.id = "kes_attacks_header_table";
            headerTable.className = "borderlist";
    
            const headerRow1 = document.createElement("tr");
            headerRow1.innerHTML = `
                <th colspan="2">Attacks</th>
                <th colspan="2">Filter</th>
                <th colspan="2">Controls</th>
            `;
    
            const headerRow2 = document.createElement("tr");
            headerRow2.innerHTML = `
                <td colspan="2">
                    <span id="kes_attacks_count">0</span>
                </td>
                <td colspan="2">
                    <div class="kes-filter-section">
                        <span>Coordinates:</span>
                        <input type="text" id="kes_filter_text" placeholder="">
                        <div>
                            <label><input type="radio" name="kes_filter_type" value="attacker" id="kes_filter_attacker" checked> Attacker</label>
                            <label><input type="radio" name="kes_filter_type" value="defender" id="kes_filter_defender"> Defender</label>
                        </div>
                    </div>
                </td>
                <td colspan="2">
                    <div class="kes-top-controls">
                        <label><input type="checkbox" id="kes_alarm_checkbox"> Alarm</label>
                        <label><input type="checkbox" id="kes_counts_only"> Counts only</label>
                        <label><input type="checkbox" id="kes_show_names"> Settlement Names</label>
                        <button class="kes-btn-small" id="kes_ignore_selected_btn">Ignore Selected</button>
                        <button class="kes-btn-small" id="kes_manage_origins_btn">Ignore Origins</button>
                        <button class="kes-btn-small" id="kes_extract_origins_btn">Extract Origins</button>
                        <button class="kes-btn-small" id="kes_refresh_btn" title="Clear cache and reload fresh attack data">↻ Refresh</button>
                    </div>
                </td>
            `;
    
            headerTable.appendChild(headerRow1);
            headerTable.appendChild(headerRow2);
    
            // ── Scroll container ───────────────────────────────────────
            const scrollContainer = document.createElement("div");
            scrollContainer.id = "kes_scroll_container";
    
            const spacer = document.createElement("div");
            spacer.id = "kes_scroll_spacer";
            scrollContainer.appendChild(spacer);
    
            // ── Main table ─────────────────────────────────────────────
            const mainTable = document.createElement("table");
            mainTable.id = "kes_attacks_table";
            mainTable.className = "borderlist";
    
            const mainTbody = document.createElement("tbody");
            mainTbody.id = "kes_attacks_tbody";
    
            const mainHeader = document.createElement("tr");
            mainHeader.innerHTML = `
                <th><input type="checkbox" id="kes_select_all" title="Select all visible"></th>
                <th>Order</th>
                <th>Target</th>
                <th>Origin</th>
                <th>Arrival time</th>
                <th>Time remaining</th>
            `;
            mainTbody.appendChild(mainHeader);
            mainTable.appendChild(mainTbody);
            scrollContainer.appendChild(mainTable);
    
            wrapper.appendChild(headerTable);
            wrapper.appendChild(scrollContainer);
    
            originalTable.parentNode.insertBefore(wrapper, originalTable.nextSibling);
    
            // ── Wire event listeners ───────────────────────────────────
            document.getElementById("kes_filter_text")?.addEventListener("input", (e) => {
                opts.onFilterInput(e.target.value);
            });
    
            document.querySelectorAll('input[name="kes_filter_type"]').forEach((radio) => {
                radio.addEventListener("change", (e) => {
                    opts.onFilterTypeChange(e.target.value);
                });
            });
    
            document.getElementById("kes_alarm_checkbox")?.addEventListener("change", (e) => {
                opts.onAlarmChange(e.target.checked);
            });
    
            document.getElementById("kes_counts_only")?.addEventListener("change", (e) => {
                opts.onCountsOnlyChange(e.target.checked);
            });
    
            document.getElementById("kes_show_names")?.addEventListener("change", (e) => {
                opts.onShowNamesChange(e.target.checked);
            });
    
            document.getElementById("kes_select_all")?.addEventListener("change", (e) => {
                const checked = e.target.checked;
                document
                    .querySelectorAll("#kes_attacks_tbody input.kes-row-checkbox")
                    .forEach((cb) => { cb.checked = checked; });
            });
    
            document.getElementById("kes_ignore_selected_btn")?.addEventListener("click", opts.onIgnoreSelected);
            document.getElementById("kes_manage_origins_btn")?.addEventListener("click", opts.onManageOrigins);
            document.getElementById("kes_extract_origins_btn")?.addEventListener("click", opts.onExtractOrigins);
            document.getElementById("kes_refresh_btn")?.addEventListener("click", opts.onRefresh);
    
            return wrapper;
        }
    
        // ── Load settings into the UI ──────────────────────────────────
        /**
         * @param {Object} settings - { filterText, filterType, alarmEnabled, countsOnly, showNames }
         */
        function applySettings(settings) {
            const filterText = document.getElementById("kes_filter_text");
            const filterAttacker = document.getElementById("kes_filter_attacker");
            const filterDefender = document.getElementById("kes_filter_defender");
            const alarmCheckbox = document.getElementById("kes_alarm_checkbox");
            const countsOnly = document.getElementById("kes_counts_only");
            const showNames = document.getElementById("kes_show_names");
    
            if (filterText) filterText.value = settings.filterText || "";
            if (settings.filterType === "defender" && filterDefender) {
                filterDefender.checked = true;
            } else if (filterAttacker) {
                filterAttacker.checked = true;
            }
            if (alarmCheckbox) alarmCheckbox.checked = !!settings.alarmEnabled;
            if (countsOnly) countsOnly.checked = !!settings.countsOnly;
            if (showNames) showNames.checked = !!settings.showNames;
        }
    
        // ── Loading indicator ──────────────────────────────────────────
        function showLoadingIndicator(text) {
            const wrapper = document.getElementById(WRAPPER_ID);
            if (!wrapper || document.getElementById(LOADING_INDICATOR_ID)) return;
            const loader = document.createElement("div");
            loader.id = LOADING_INDICATOR_ID;
            loader.textContent = text;
            wrapper.appendChild(loader);
        }
    
        function updateLoadingIndicator(text) {
            const loader = document.getElementById(LOADING_INDICATOR_ID);
            if (loader) loader.textContent = text;
        }
    
        function removeLoadingIndicator() {
            document.getElementById(LOADING_INDICATOR_ID)?.remove();
        }
    
        // ── Virtualized rendering ──────────────────────────────────────
        const VIRTUAL_ROW_HEIGHT = 32;
        const VIRTUAL_OVERSCAN = 10;
        const VIRTUAL_MAX_HEIGHT = 600;
    
        /**
         * @param {Object} opts - {
         *   items: Array<{ attack, entry, key, unit, isSnob, isSwapped, showNames }>,
         *   filteredIndices: number[],
         *   serverNow: number,
         *   lastRange: { start, end } | null,
         * }
         * @returns {Object} { lastRange } — caller persists
         */
        function renderVisibleRows(opts) {
            const scrollContainer = document.getElementById("kes_scroll_container");
            const tbody = document.getElementById("kes_attacks_tbody");
            if (!scrollContainer || !tbody) return { lastRange: opts.lastRange };
    
            const scrollTop = scrollContainer.scrollTop;
            const viewportHeight = scrollContainer.clientHeight || VIRTUAL_MAX_HEIGHT;
    
            const startIdx = Math.max(
                0,
                Math.floor(scrollTop / VIRTUAL_ROW_HEIGHT) - VIRTUAL_OVERSCAN,
            );
            const endIdx = Math.min(
                opts.filteredIndices.length,
                Math.ceil((scrollTop + viewportHeight) / VIRTUAL_ROW_HEIGHT) + VIRTUAL_OVERSCAN,
            );
    
            if (
                opts.lastRange &&
                opts.lastRange.start === startIdx &&
                opts.lastRange.end === endIdx
            ) {
                return { lastRange: opts.lastRange, skip: true };
            }
    
            const newRange = { start: startIdx, end: endIdx };
            const serverNow = opts.serverNow;
            const showNames = opts.items.length ? opts.items[0].showNames : false;
    
            const fragments = [];
            if (startIdx > 0) {
                fragments.push(
                    `<tr style="height:${startIdx * VIRTUAL_ROW_HEIGHT}px;"><td colspan="6"></td></tr>`,
                );
            }
    
            for (let vi = startIdx; vi < endIdx; vi++) {
                const idx = opts.filteredIndices[vi];
                if (idx == null) continue;
                const item = opts.items[idx];
                if (!item) continue;
                const { attack, entry } = item;
    
                const timeLeft = Math.max(0, attack.arrivalTimestamp - serverNow);
                const targetMapHref = buildMapUrl(attack.target);
                const sourceMapHref = buildMapUrl(attack.source);
    
                const defenderNameHtml = attack.defenderHref
                    ? `<a class="kes-attack-link" href="${attack.defenderHref}">${escapeHtml(attack.defender)}</a>`
                    : escapeHtml(attack.defender);
    
                const attackerNameHtml = attack.attackerHref
                    ? `<a class="kes-attack-link" href="${attack.attackerHref}">${escapeHtml(attack.attacker)}</a>`
                    : escapeHtml(attack.attacker);
    
                const allyHtml = attack.attackingAlliance
                    ? attack.attackingAllianceHref
                        ? ` <a class="kes-attack-link" href="${attack.attackingAllianceHref}">[${escapeHtml(attack.attackingAlliance)}]</a>`
                        : ` [${escapeHtml(attack.attackingAlliance)}]`
                    : "";
    
                const targetVillagePart =
                    showNames && attack.defenderVillage
                        ? `${escapeHtml(attack.defenderVillage)} - `
                        : "";
                const sourceVillagePart =
                    showNames && attack.attackerVillage
                        ? `${escapeHtml(attack.attackerVillage)} - `
                        : "";
    
                const swapWarn = item.isSwapped
                    ? `<span class="kes-swap-warning" title="SWAP DETECTED — defender's rename ${entry.previousRenameText
                        ? "(\u201c" + escapeHtml(entry.previousRenameText) + "\u201d) "
                        : ""
                    }was lost. Original count cancelled and replaced.">⚠</span>`
                    : "";
    
                const linkText = escapeHtml(attack.orderText || "Attack");
    
                const classes = [];
                if (item.isSnob) classes.push("kes-snob-row");
                if (item.isSwapped) classes.push("kes-swapped-row");
    
                fragments.push(
                    `<tr class="${classes.join(" ")}" data-vidx="${vi}" data-pidx="${idx}" data-source="${attack.source}" data-target="${attack.target}" data-arrival="${attack.arrivalTimestamp}" data-key="${item.key}" data-remaining="${attack.timeRemaining}" data-order="${escapeHtml(attack.orderText || "")}">
                        <td><input type="checkbox" class="kes-row-checkbox" data-key="${item.key}"></td>
                        <td>
                            ${swapWarn}<img src="${UNIT_IMG[entry.unit] || UNIT_IMG.unknown}" class="kes-unit-icon" title="${UNITS_DISPLAY[entry.unit] || entry.unit}">
                            <a href="#" class="kes-attack-link kes-attack-action" data-source="${attack.source}" data-target="${attack.target}">${linkText}</a>
                        </td>
                        <td>(<a class="kes-attack-link" href="${targetMapHref}">${escapeHtml(attack.target)}</a>) ${targetVillagePart}${defenderNameHtml}</td>
                        <td>(<a class="kes-attack-link" href="${sourceMapHref}">${escapeHtml(attack.source)}</a>) ${sourceVillagePart}${attackerNameHtml}${allyHtml}</td>
                        <td class="kes-arrival-cell">${_formatServerTimeOfDay(attack.arrivalTimestamp, opts)}</td>
                        <td class="kes-remaining-cell ${getTimeColorClass(timeLeft)}">${formatDuration(timeLeft)}</td>
                    </tr>`,
                );
            }
    
            const bottomSpace =
                Math.max(0, opts.filteredIndices.length - endIdx) * VIRTUAL_ROW_HEIGHT;
            if (bottomSpace > 0) {
                fragments.push(
                    `<tr style="height:${bottomSpace}px;"><td colspan="6"></td></tr>`,
                );
            }
    
            const headerRow = tbody.querySelector("tr:first-child");
            tbody.innerHTML = "";
            if (headerRow) tbody.appendChild(headerRow);
    
            const temp = document.createElement("template");
            temp.innerHTML = fragments.join("");
            tbody.appendChild(temp.content);
    
            return { lastRange: newRange };
        }
    
        // ── updateRenderedCountdowns ───────────────────────────────────
        /**
         * Update the "Time remaining" cell on every rendered row without a full rebuild.
         */
        function updateRenderedCountdowns(serverNow) {
            const tbody = document.getElementById("kes_attacks_tbody");
            if (!tbody) return;
            const rows = tbody.querySelectorAll("tr[data-arrival]");
            for (const tr of rows) {
                const arrivalTs = parseInt(tr.dataset.arrival, 10);
                const timeLeft = Math.max(0, arrivalTs - serverNow);
                const cell = tr.querySelector(".kes-remaining-cell");
                if (cell) {
                    cell.textContent = formatDuration(timeLeft);
                    cell.className = `kes-remaining-cell ${getTimeColorClass(timeLeft)}`;
                }
            }
        }
    
        function setSpacerHeight(count) {
            const spacer = document.getElementById("kes_scroll_spacer");
            if (spacer) spacer.style.height = count * VIRTUAL_ROW_HEIGHT + "px";
        }
    
        function setCountDisplay(count) {
            const countEl = document.getElementById("kes_attacks_count");
            if (countEl) countEl.textContent = count;
        }
    
        function getFilterValues() {
            return {
                filterText: (document.getElementById("kes_filter_text")?.value || "")
                    .trim()
                    .toLowerCase(),
                filterType:
                    document.querySelector('input[name="kes_filter_type"]:checked')?.value ||
                    "attacker",
                countsOnly: document.getElementById("kes_counts_only")?.checked || false,
                alarmEnabled: document.getElementById("kes_alarm_checkbox")?.checked || false,
                showNames: !!document.getElementById("kes_show_names")?.checked,
            };
        }
    
        function getCheckedRowKeys() {
            const out = [];
            document
                .querySelectorAll("#kes_attacks_tbody input.kes-row-checkbox:checked")
                .forEach((cb) => {
                    if (cb.dataset.key) out.push(cb.dataset.key);
                });
            return out;
        }
    
        // ── Modals ─────────────────────────────────────────────────────
        function showIgnoreOriginsModal(currentOrigins, handlers) {
            if (!document.getElementById(ORIGINS_OVERLAY_ID)) {
                const overlay = document.createElement("div");
                overlay.id = ORIGINS_OVERLAY_ID;
                overlay.addEventListener("click", () => closeIgnoreOriginsModal());
                document.body.appendChild(overlay);
            }
    
            if (!document.getElementById(ORIGINS_MODAL_ID)) {
                const modal = document.createElement("div");
                modal.id = ORIGINS_MODAL_ID;
                modal.innerHTML = `
                    <h3>Ignore Origins</h3>
                    <textarea id="kes_origins_textarea" placeholder="Enter coordinates to ignore, one per line:&#10;494|506&#10;507|519&#10;..."></textarea>
                    <div class="kes-modal-hint">All attacks from these villages will be automatically hidden.<br>Accepts formats: 494|506, (494|506), etc.</div>
                    <button id="kes_origins_save">Save</button>
                    <button id="kes_origins_cancel">Cancel</button>
                    <button id="kes_origins_clear" class="kes-btn-clear">Clear All Ignored</button>
                `;
                modal.addEventListener("click", (e) => e.stopPropagation());
                document.body.appendChild(modal);
    
                document.getElementById("kes_origins_save").addEventListener("click", () => {
                    const textarea = document.getElementById("kes_origins_textarea");
                    if (!textarea) return;
                    const lines = textarea.value
                        .split("\n")
                        .map((l) => {
                            const m = l.match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
                            if (!m) return null;
                            return `${m[1].padStart(3, "0")}|${m[2].padStart(3, "0")}`;
                        })
                        .filter(Boolean);
                    handlers.onSave([...new Set(lines)]);
                    closeIgnoreOriginsModal();
                });
    
                document.getElementById("kes_origins_cancel").addEventListener("click", () => closeIgnoreOriginsModal());
                document.getElementById("kes_origins_clear").addEventListener("click", () => {
                    if (confirm("Clear all ignored attacks AND origins list?")) {
                        handlers.onClearAll();
                        closeIgnoreOriginsModal();
                    }
                });
            }
    
            const ta = document.getElementById("kes_origins_textarea");
            if (ta) ta.value = (currentOrigins || []).join("\n");
    
            document.getElementById(ORIGINS_OVERLAY_ID).style.display = "block";
            document.getElementById(ORIGINS_MODAL_ID).style.display = "block";
        }
    
        function closeIgnoreOriginsModal() {
            const o = document.getElementById(ORIGINS_OVERLAY_ID);
            const m = document.getElementById(ORIGINS_MODAL_ID);
            if (o) o.style.display = "none";
            if (m) m.style.display = "none";
        }
    
        function showExtractOriginsModal(origins) {
            if (!document.getElementById(EXTRACT_OVERLAY_ID)) {
                const overlay = document.createElement("div");
                overlay.id = EXTRACT_OVERLAY_ID;
                overlay.addEventListener("click", closeExtractOriginsModal);
                document.body.appendChild(overlay);
            }
    
            if (!document.getElementById(EXTRACT_MODAL_ID)) {
                const modal = document.createElement("div");
                modal.id = EXTRACT_MODAL_ID;
                modal.innerHTML = `
                    <h3>Extract Origins</h3>
                    <textarea id="kes_extract_textarea" readonly></textarea>
                    <div class="kes-modal-hint">Unique origin coordinates of all loaded attacks (one per line).</div>
                    <button id="kes_extract_close">Close</button>
                `;
                modal.addEventListener("click", (e) => e.stopPropagation());
                document.body.appendChild(modal);
    
                document.getElementById("kes_extract_close").addEventListener("click", closeExtractOriginsModal);
            }
    
            const ta = document.getElementById("kes_extract_textarea");
            if (ta) ta.value = (origins || []).join("\n");
    
            document.getElementById(EXTRACT_OVERLAY_ID).style.display = "block";
            document.getElementById(EXTRACT_MODAL_ID).style.display = "block";
        }
    
        function closeExtractOriginsModal() {
            const o = document.getElementById(EXTRACT_OVERLAY_ID);
            const m = document.getElementById(EXTRACT_MODAL_ID);
            if (o) o.style.display = "none";
            if (m) m.style.display = "none";
        }
    
        // ── Runtime calculator prefill ─────────────────────────────────
        function prefillRuntimeCalculator(data) {
            if (!data?.source || !data?.target) return;
            if (Date.now() - (data.ts || 0) > 120000) return;
    
            const [sx, sy] = data.source.split("|");
            const [tx, ty] = data.target.split("|");
    
            const startX = document.getElementById("start_x");
            const startY = document.getElementById("start_y");
            const targetX = document.getElementById("target_x");
            const targetY = document.getElementById("target_y");
    
            if (startX) startX.value = sx;
            if (startY) startY.value = sy;
            if (targetX) targetX.value = tx;
            if (targetY) targetY.value = ty;
    
            const btn =
                document.querySelector('input[type="submit"][value="Calculate"]') ||
                document.querySelector('button[type="submit"]') ||
                document.querySelector('input[type="submit"], button[type="submit"]');
            if (btn) setTimeout(() => btn.click(), 50);
        }
    
        // ── Tbody listener attach/detach ───────────────────────────────
        /**
         * @param {Object} handlers - { onMouseOver, onMouseOut, onClick }
         * @returns {Function} detach
         */
        function attachTbodyListeners(handlers) {
            const tbody = document.getElementById("kes_attacks_tbody");
            if (!tbody) return () => { };
    
            tbody.addEventListener("mouseover", handlers.onMouseOver);
            tbody.addEventListener("mouseout", handlers.onMouseOut);
            tbody.addEventListener("click", handlers.onClick);
    
            return function detach() {
                tbody.removeEventListener("mouseover", handlers.onMouseOver);
                tbody.removeEventListener("mouseout", handlers.onMouseOut);
                tbody.removeEventListener("click", handlers.onClick);
            };
        }
    
        // ── Scroll listener attach/detach ──────────────────────────────
        /**
         * @returns {Function} detach
         */
        function attachScrollListener(handler) {
            const scrollContainer = document.getElementById("kes_scroll_container");
            if (!scrollContainer) return () => { };
    
            scrollContainer.addEventListener("scroll", handler, { passive: true });
            return function detach() {
                scrollContainer.removeEventListener("scroll", handler);
            };
        }
    
        // ── Cleanup ────────────────────────────────────────────────────
        function cleanup() {
            [
                WRAPPER_ID,
                HOVERBOX_ID,
                ORIGINS_OVERLAY_ID,
                ORIGINS_MODAL_ID,
                EXTRACT_OVERLAY_ID,
                EXTRACT_MODAL_ID,
                LOADING_INDICATOR_ID,
            ].forEach((id) => document.getElementById(id)?.remove());
    
            // Restore original table
            const originalTable = findAttacksTable();
            if (originalTable) originalTable.style.display = "";
        }
    
        // ── Private: server-time formatter used only by renderVisibleRows ──
        function _formatServerTimeOfDay(ts, opts) {
            if (!opts.formatServerTimeOfDayFromUnix) return "";
            return opts.formatServerTimeOfDayFromUnix(ts);
        }
    
        // ── Exports ────────────────────────────────────────────────────
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.attacksFlagBanner = {
            // constants
            VIRTUAL_ROW_HEIGHT,
            VIRTUAL_MAX_HEIGHT,
            UNIT_IMG,
            UNITS_DISPLAY,
    
            // helpers
            escapeHtml,
            parseCoords,
            calculateDistance,
            buildMapUrl,
            formatDuration,
            formatHHMMSSFromSecondsOfDay,
            getTimeColorClass,
    
            // scraping
            findAttacksTable,
            getAttackPagesCount,
            getCurrentVillageCoords,
            parseAttackRow,
            parseAttackRowsFromHtml,
    
            // hover
            ensureHoverBox,
            showHover,
            hideHover,
            buildHoverHtml,
    
            // UI
            mountCustomUI,
            applySettings,
            showLoadingIndicator,
            updateLoadingIndicator,
            removeLoadingIndicator,
    
            // virtual render
            renderVisibleRows,
            updateRenderedCountdowns,
            setSpacerHeight,
            setCountDisplay,
            getFilterValues,
            getCheckedRowKeys,
    
            // modals
            showIgnoreOriginsModal,
            closeIgnoreOriginsModal,
            showExtractOriginsModal,
            closeExtractOriginsModal,
    
            // runtime calc
            prefillRuntimeCalculator,
    
            // listeners
            attachTbodyListeners,
            attachScrollListener,
    
            // lifecycle
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/attack-planner.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/attack-planner.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const PANEL_ID = "seed_ap2_panel";
        const LOG_ID = "seed_ap2_log";
    
        // ── Shared UI constants ────────────────────────────────────────
        const TROOP_KEYS = [
            "farmer", "sword", "spear", "axe", "bow", "spy",
            "light", "heavy", "ram", "kata", "snob",
        ];
        const TROOP_LABELS = Object.freeze({
            farmer: "Militia", sword: "Templar", spear: "Squire",
            axe: "Berserker", bow: "Longbow", spy: "Spy",
            light: "Crusader", heavy: "Black Knt", ram: "Ram",
            kata: "Trebuchet", snob: "Count",
        });
        const KATA_TARGETS = Object.freeze({
            main: "Castle", stone: "Quarry", wood: "Sawmill", iron: "Ore Mine",
            storage: "Warehouse", farm: "Miller", barracks: "Barracks",
            wall: "Town Wall", stable: "Donkey Stable", market: "Market",
            garage: "Alchemist", snob: "Residence", smith: "Goldsmith",
            statue: "Memorial",
        });
        const HL_PALETTE = [
            "#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4",
            "#3b82f6", "#8b5cf6", "#ec4899", "#78716c", "#ffffff",
        ];
    
        // ── Small helpers ──────────────────────────────────────────────
        function el(id) { return document.getElementById(id); }
        function esc(s) {
            return String(s ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;");
        }
    
        // ── Game-form reader ───────────────────────────────────────────
        function getPlannerForm() {
            return document.querySelector('form[name="kingsage"]');
        }
    
        function readFormDefaults() {
            const f = getPlannerForm();
            if (!f) return null;
    
            const g = (n) => f.querySelector(`input[name="${n}"]`)?.value ?? "";
            const troops = {};
            for (const k of TROOP_KEYS) troops[k] = g(k) || "0";
    
            return {
                action: f.action,
                start_x: g("start_x"),
                start_y: g("start_y"),
                day: g("day"),
                month: g("month"),
                year: g("year"),
                hour: g("hour"),
                minute: g("minute"),
                second: g("second"),
                troops,
                ownlist: f.querySelector("#ownlist"),
            };
        }
    
        // ── Panel ──────────────────────────────────────────────────────
        /**
         * Build the panel. Returns handles.
         *
         * @param {Object} opts
         *   {
         *     defaults,         // from readFormDefaults()
         *     savedState: {     // from feature's storage
         *       panelPos, fontSize, activeTab, targets, delay, sendMode,
         *       kataTarget, useKata, startMode, multi, multiSel, autoref,
         *       earlyMs, prefetchMs, staggerMs, arThresh,
         *       hlMode, hlRules
         *     },
         *     onClose,          // () => void
         *     onSavePanelPos,   // (left, top, w, h) => void
         *     onSaveSetting,    // (key, value) => void
         *     onSaveHlRules,    // (rules) => void
         *     onPlan1,          // () => void
         *     onPlanAll,        // () => void
         *     onStop,           // () => void
         *     onCopyPage,       // () => void
         *     onStartSelChanged,// (x, y) => void
         *     onAutoRefToggle,  // () => void
         *     onSliderChange,   // (which, value) => void
         *     onCleanerStart,   // () => void
         *     getAlias,         // (coordStr) => string | null
         *     getOwnlistOptions,// () => Array<{value,label}>
         *   }
         * @returns {Object} handles
         */
        function mountPanel(opts) {
            if (el(PANEL_ID)) return null;
    
            const { defaults, savedState } = opts;
            if (!defaults) return null;
    
            const panel = document.createElement("div");
            panel.id = PANEL_ID;
            panel.classList.add("seed-ap-visible");
    
            // ── Position + size ────────────────────────────────────────
            try {
                const p = savedState.panelPos || {};
                if (p.left) panel.style.left = p.left;
                if (p.top) panel.style.top = p.top;
                if (p.w) panel.style.width = p.w;
                if (p.h) panel.style.height = p.h;
                if (!p.left && !p.top) {
                    panel.style.right = "60px";
                    panel.style.bottom = "60px";
                }
            } catch {
                panel.style.right = "60px";
                panel.style.bottom = "60px";
            }
    
            const fs = parseInt(savedState.fontSize, 10) || 12;
            panel.style.fontSize = fs + "px";
            const activeTab = savedState.activeTab || "planner";
    
            // ── Build ownlist options + checks ────────────────────────
            let ownOpts = '<option value="">— select —</option>';
            let ownChecks = "";
    
            if (defaults.ownlist) {
                const aliased = opts.getOwnlistOptions();
                ownOpts = aliased
                    .map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`)
                    .join("");
                const savedSel = new Set(
                    (savedState.multiSel || "").split(",").filter(Boolean),
                );
                ownChecks = aliased
                    .filter((o) => (o.value || "").includes("|"))
                    .map(
                        (o) => `<label><input type="checkbox" data-coords="1" value="${esc(o.value)}" ${savedSel.has(o.value) ? "checked" : ""
                            }>${esc(o.label)}</label>`
                    )
                    .join("");
            }
    
            // ── Initial field values ──────────────────────────────────
            const smDef = savedState.sendMode || "attack";
            const ktDef = savedState.kataTarget || "main";
            const useKataDef = savedState.useKata === "1";
            const useDD = (savedState.startMode || "dropdown") !== "coords";
            const multiOn = savedState.multi === "1";
    
            panel.innerHTML = `
    <div class="ap2-hdr">
        <span class="ap2-title">⚔ Attack Planner</span>
        <span id="ap2_count" class="ap2-count"></span>
        <span class="ap2-close" id="ap2_close">✕</span>
    </div>
    <div class="ap2-tabs">
        <div class="ap2-tab${activeTab === "planner" ? " active" : ""}" data-tab="planner">Planner</div>
        <div class="ap2-tab${activeTab === "executor" ? " active" : ""}" data-tab="executor">Executor</div>
        <div class="ap2-tab${activeTab === "highlight" ? " active" : ""}" data-tab="highlight">Highlight</div>
        <div class="ap2-tab${activeTab === "cleaner" ? " active" : ""}" data-tab="cleaner">Cleaner</div>
    </div>
    <div class="ap2-body">
        <div class="ap2-pane${activeTab === "planner" ? " active" : ""}" data-pane="planner">
            <div class="ap2-row">
                <span class="ap2-lbl">Start</span>
                <label class="ap2-radio-label"><input type="radio" name="ap2_sm" id="ap2_sm_dd" ${useDD ? "checked" : ""}> Drop</label>
                <label class="ap2-radio-label"><input type="radio" name="ap2_sm" id="ap2_sm_co" ${!useDD ? "checked" : ""}> Coords</label>
                <label class="ap2-radio-label"><input type="checkbox" id="ap2_multi" ${multiOn ? "checked" : ""}> Multi</label>
            </div>
            <select id="ap2_startsel" class="ap2-select is-full">${ownOpts}</select>
            <div id="ap2_multibox" class="ap2-multibox" style="display:none;">${ownChecks}</div>
            <div class="ap2-row">
                <span class="ap2-lbl is-tiny">x</span>
                <input id="ap2_sx" class="ap2-input is-coord" value="${esc(defaults.start_x)}">
                <span class="ap2-lbl is-tiny">y</span>
                <input id="ap2_sy" class="ap2-input is-coord" value="${esc(defaults.start_y)}">
                <button class="ap2-btn is-tiny" id="ap2_copyfp">Copy page</button>
            </div>
            <div class="ap2-row is-top">
                <span class="ap2-lbl">Targets</span>
                <textarea id="ap2_targets" class="ap2-ta" placeholder="514|517&#10;520|520">${esc(savedState.targets || "")}</textarea>
            </div>
            <div class="ap2-row">
                <span class="ap2-lbl">Arrival</span>
                <div class="ap2-arrival">
                    <input id="ap2_day" class="ap2-input" value="${esc(defaults.day)}"><span>.</span>
                    <input id="ap2_month" class="ap2-input" value="${esc(defaults.month)}"><span>.</span>
                    <input id="ap2_year" class="ap2-input yr" value="${esc(defaults.year)}"><span>–</span>
                    <input id="ap2_hour" class="ap2-input" value="${esc(defaults.hour)}"><span>:</span>
                    <input id="ap2_min" class="ap2-input" value="${esc(defaults.minute)}"><span>:</span>
                    <input id="ap2_sec" class="ap2-input" value="${esc(defaults.second)}">
                </div>
            </div>
            <div class="ap2-row">
                <span class="ap2-lbl">Delay</span>
                <input id="ap2_delay" class="ap2-input is-num-sm" type="number" min="0" value="${esc(savedState.delay || "80")}">
            </div>
            <div class="ap2-row">
                <span class="ap2-lbl">Send as</span>
                <select id="ap2_sendmode" class="ap2-select is-md">
                    <option value="attack" ${smDef === "attack" ? "selected" : ""}>⚔ Attack</option>
                    <option value="support" ${smDef === "support" ? "selected" : ""}>🛡 Support</option>
                    <option value="silentspy" ${smDef === "silentspy" ? "selected" : ""}>👁 Silent Spy</option>
                </select>
                <div class="ap2-kata-wrap">
                    <label class="ap2-kata-label" title="Enable Trebuchet Target">
                        <input type="checkbox" id="ap2_use_kata" class="ap2-kata-check" ${useKataDef ? "checked" : ""}>🎯
                    </label>
                    <select id="ap2_katatarget" class="ap2-select${useKataDef ? "" : " is-disabled"}" style="min-width:90px;">
                        ${Object.entries(KATA_TARGETS)
                    .map(([val, label]) =>
                        `<option value="${val}" ${val === ktDef ? "selected" : ""}>${label}</option>`
                    )
                    .join("")}
                    </select>
                </div>
            </div>
            <div class="ap2-units">
                ${TROOP_KEYS.map((k) => `
                    <div class="ap2-unit-cell">
                        <span class="ap2-ulbl">${TROOP_LABELS[k]}</span>
                        <input id="ap2_t_${k}" class="ap2-input" type="number" min="0" value="${esc(defaults.troops[k])}">
                    </div>`).join("")}
            </div>
            <div class="ap2-row is-actions">
                <button class="ap2-btn" id="ap2_test1">Plan 1</button>
                <button class="ap2-btn primary" id="ap2_planall">Plan All</button>
                <button class="ap2-btn" id="ap2_stop" disabled>Stop</button>
            </div>
            <div class="ap2-progress"><div id="ap2_progbar" class="ap2-progress-bar"></div></div>
            <div id="ap2_progtxt" class="ap2-progtxt">0 / 0</div>
            <div id="ap2_status" class="ap2-status"></div>
        </div>
        <div class="ap2-pane${activeTab === "executor" ? " active" : ""}" data-pane="executor">
            <div id="ap2_autoref" class="ap2-autoref">Auto-Refresh: OFF</div>
            <div class="ap2-slider-row"><span class="ap2-lbl">Lead (Ping)</span><input id="ap2_sl_early" type="range" min="0" max="2000" step="50"><span id="ap2_v_early" class="ap2-slider-val"></span></div>
            <div class="ap2-slider-row"><span class="ap2-lbl">Pre-fetch</span><input id="ap2_sl_pf" type="range" min="1000" max="10000" step="500"><span id="ap2_v_pf" class="ap2-slider-val"></span></div>
            <div class="ap2-slider-row"><span class="ap2-lbl">Stagger</span><input id="ap2_sl_st" type="range" min="0" max="200" step="5"><span id="ap2_v_st" class="ap2-slider-val"></span></div>
            <div class="ap2-slider-row"><span class="ap2-lbl">Refresh ></span><input id="ap2_sl_ar" type="range" min="5" max="300" step="5"><span id="ap2_v_ar" class="ap2-slider-val"></span></div>
            <div id="${LOG_ID}" class="ap2-log-wrap"><div class="ap2-empty">Scanning planner…</div></div>
        </div>
        <div class="ap2-pane${activeTab === "highlight" ? " active" : ""}" data-pane="highlight">
            <div class="ap2-row is-tight">
                <span class="ap2-lbl">Match</span>
                <label class="ap2-radio-label">
                    <input type="radio" name="ap2_hlm" value="target" ${(savedState.hlMode || "target") === "target" ? "checked" : ""}> Target
                </label>
                <label class="ap2-radio-label">
                    <input type="radio" name="ap2_hlm" value="start" ${(savedState.hlMode || "target") === "start" ? "checked" : ""}> Start
                </label>
            </div>
            <div id="ap2_hlrows"></div>
            <div class="ap2-row is-mt-sm">
                <input id="ap2_hlnew" class="ap2-input is-hl-new" placeholder="xxx|xxx">
                <div class="ap2-palette" id="ap2_hlpal"></div>
            </div>
            <div class="ap2-row is-mt-xs">
                <button class="ap2-btn" id="ap2_hladd">+ Add</button>
                <button class="ap2-btn is-right" id="ap2_hlclear">Clear</button>
            </div>
            <div class="ap2-hint">Rows matching coords get coloured backgrounds.</div>
        </div>
        <div class="ap2-pane${activeTab === "cleaner" ? " active" : ""}" data-pane="cleaner">
            <div class="ap2-cleaner-info">Deletes all planned entries from the Attack Planner. Handles pagination automatically.</div>
            <div id="ap2_cleaner_count" class="ap2-cleaner-count"></div>
            <button class="ap2-btn danger is-full-lg" id="ap2_clearall">🗑 Clear All Attacks</button>
            <div id="ap2_cleaner_status" class="ap2-status is-mt-md"></div>
        </div>
            </div>`;
            document.body.appendChild(panel);
    
            // ── Tabs ──────────────────────────────────────────────────
            panel.querySelectorAll(".ap2-tab").forEach((tab) => {
                tab.addEventListener("click", () => {
                    panel.querySelectorAll(".ap2-tab").forEach((t) => t.classList.remove("active"));
                    panel.querySelectorAll(".ap2-pane").forEach((p) => p.classList.remove("active"));
                    tab.classList.add("active");
                    panel.querySelector(`.ap2-pane[data-pane="${tab.dataset.tab}"]`)?.classList.add("active");
                    opts.onSaveSetting("activeTab", tab.dataset.tab);
                });
            });
    
            // ── Close ─────────────────────────────────────────────────
            el("ap2_close").addEventListener("click", () => {
                panel.classList.remove("seed-ap-visible");
                opts.onClose();
            });
    
            // ── Ctrl+wheel font zoom ──────────────────────────────────
            panel.addEventListener("wheel", (e) => {
                if (!e.ctrlKey) return;
                e.preventDefault();
                let fsz = parseInt(panel.style.fontSize, 10) || 10;
                fsz = Math.max(7, Math.min(16, fsz + (e.deltaY < 0 ? 1 : -1)));
                panel.style.fontSize = fsz + "px";
                opts.onSaveSetting("fontSize", String(fsz));
            }, { passive: false });
    
            // ── Drag ──────────────────────────────────────────────────
            const hdr = panel.querySelector(".ap2-hdr");
            let dragging = false, ox = 0, oy = 0;
    
            const onDown = (e) => {
                if (e.target.id === "ap2_close") return;
                dragging = true;
                const r = panel.getBoundingClientRect();
                ox = e.clientX - r.left;
                oy = e.clientY - r.top;
                e.preventDefault();
            };
            const onMove = (e) => {
                if (!dragging) return;
                panel.style.left = e.clientX - ox + "px";
                panel.style.top = e.clientY - oy + "px";
                panel.style.right = "auto";
                panel.style.bottom = "auto";
            };
            const onUp = () => {
                if (!dragging) return;
                dragging = false;
                savePosition();
            };
            hdr.addEventListener("mousedown", onDown);
            document.addEventListener("mousemove", onMove);
            document.addEventListener("mouseup", onUp);
    
            function savePosition() {
                opts.onSavePanelPos(
                    panel.style.left, panel.style.top,
                    panel.style.width || panel.offsetWidth + "px",
                    panel.style.height || panel.offsetHeight + "px",
                );
            }
    
            const ro = new ResizeObserver(() => savePosition());
            ro.observe(panel);
    
            // ── Child wiring (delegated to feature) ───────────────────
            wirePlannerControls(panel, defaults, opts);
            wireExecutorControls(panel, savedState, opts);
            wireHighlighterControls(panel, savedState, opts);
            wireCleanerControls(panel, opts);
    
            return {
                panel,
                _detach() {
                    hdr.removeEventListener("mousedown", onDown);
                    document.removeEventListener("mousemove", onMove);
                    document.removeEventListener("mouseup", onUp);
                    try { ro.disconnect(); } catch { }
                },
    
                toggleVisibility() {
                    panel.classList.toggle("seed-ap-visible");
                },
                setCount(text) {
                    const c = el("ap2_count");
                    if (c) c.textContent = text;
                },
                setPlannerStatus(msg, err) {
                    const s = el("ap2_status");
                    if (!s) return;
                    s.textContent = msg;
                    s.className = "ap2-status " + (err ? "err" : "ok");
                },
                setPlannerProgress(done, total) {
                    const b = el("ap2_progbar");
                    const t = el("ap2_progtxt");
                    if (b) b.style.width = (total ? (done / total) * 100 : 0) + "%";
                    if (t) t.textContent = `${done} / ${total}`;
                },
                setCleanerStatus(msg, err) {
                    const s = el("ap2_cleaner_status");
                    if (!s) return;
                    s.textContent = msg;
                    s.className = "ap2-status " + (err ? "err" : "ok");
                },
                setCleanerCount(text) {
                    const c = el("ap2_cleaner_count");
                    if (c) c.textContent = text;
                },
                setAutoRefLabel(on) {
                    const b = el("ap2_autoref");
                    if (!b) return;
                    b.textContent = on ? "Auto-Refresh: ON" : "Auto-Refresh: OFF";
                    b.className = "ap2-autoref" + (on ? " on" : "");
                },
                setPlannerButtons({ planAllDisabled, test1Disabled, stopDisabled }) {
                    const pa = el("ap2_planall");
                    const t1 = el("ap2_test1");
                    const st = el("ap2_stop");
                    if (pa && planAllDisabled !== undefined) pa.disabled = planAllDisabled;
                    if (t1 && test1Disabled !== undefined) t1.disabled = test1Disabled;
                    if (st && stopDisabled !== undefined) st.disabled = stopDisabled;
                },
                setCleanerButton(label, disabled) {
                    const b = el("ap2_clearall");
                    if (!b) return;
                    b.textContent = label;
                    b.disabled = !!disabled;
                },
                setSliders({ earlyMs, prefetchMs, staggerMs, arSec }) {
                    const wireSlider = (sl, vl, val, fmt) => {
                        const s = el(sl), v = el(vl);
                        if (!s || !v) return;
                        s.value = val;
                        v.textContent = fmt(val);
                    };
                    if (earlyMs !== undefined) wireSlider("ap2_sl_early", "ap2_v_early", earlyMs, (v) => v + "ms");
                    if (prefetchMs !== undefined) wireSlider("ap2_sl_pf", "ap2_v_pf", prefetchMs, (v) => (v / 1000).toFixed(1) + "s");
                    if (staggerMs !== undefined) wireSlider("ap2_sl_st", "ap2_v_st", staggerMs, (v) => v + "ms");
                    if (arSec !== undefined) wireSlider("ap2_sl_ar", "ap2_v_ar", arSec, (v) => v + "s");
                },
    
                // Expose for testing / debugging
                _panel: panel,
            };
        }
    
        // ── Child control wiring ───────────────────────────────────────
        function wirePlannerControls(panel, defaults, opts) {
            el("ap2_targets")?.addEventListener("input", () =>
                opts.onSaveSetting("targets", el("ap2_targets").value),
            );
            el("ap2_delay")?.addEventListener("change", () =>
                opts.onSaveSetting("delay", el("ap2_delay").value),
            );
            el("ap2_sendmode")?.addEventListener("change", () =>
                opts.onSaveSetting("sendMode", el("ap2_sendmode").value),
            );
            el("ap2_katatarget")?.addEventListener("change", () =>
                opts.onSaveSetting("kataTarget", el("ap2_katatarget").value),
            );
            el("ap2_sm_dd")?.addEventListener("change", () =>
                opts.onSaveSetting("startMode", "dropdown"),
            );
            el("ap2_sm_co")?.addEventListener("change", () =>
                opts.onSaveSetting("startMode", "coords"),
            );
    
            const ukCheck = el("ap2_use_kata");
            const ktSel = el("ap2_katatarget");
            if (ukCheck && ktSel) {
                ukCheck.addEventListener("change", () => {
                    const on = ukCheck.checked;
                    opts.onSaveSetting("useKata", on ? "1" : "0");
                    ktSel.classList.toggle("is-disabled", !on);
                });
            }
    
            const syncMulti = () => {
                const on = el("ap2_multi")?.checked;
                opts.onSaveSetting("multi", on ? "1" : "0");
                const mb = el("ap2_multibox");
                if (mb) mb.style.display = on ? "block" : "none";
                const sel = el("ap2_startsel");
                if (sel) sel.disabled = !!on;
            };
            el("ap2_multi")?.addEventListener("change", syncMulti);
            syncMulti();
    
            el("ap2_multibox")?.addEventListener("change", () => {
                const sel = [
                    ...el("ap2_multibox").querySelectorAll('input[data-coords="1"]:checked'),
                ].map((c) => c.value);
                opts.onSaveSetting("multiSel", sel.join(","));
            });
    
            el("ap2_startsel")?.addEventListener("change", () => {
                const m = (el("ap2_startsel").value || "").match(/^(\d+)\|(\d+)$/);
                if (m) {
                    el("ap2_sx").value = m[1];
                    el("ap2_sy").value = m[2];
                    opts.onStartSelChanged?.(+m[1], +m[2]);
                }
            });
    
            el("ap2_copyfp")?.addEventListener("click", () => opts.onCopyPage());
    
            el("ap2_test1")?.addEventListener("click", () => opts.onPlan1());
            el("ap2_planall")?.addEventListener("click", () => opts.onPlanAll());
            el("ap2_stop")?.addEventListener("click", () => opts.onStop());
        }
    
        function wireExecutorControls(panel, savedState, opts) {
            el("ap2_autoref")?.addEventListener("click", () => opts.onAutoRefToggle());
    
            const wire = (sl, vl, key, getter, fmt) => {
                const s = el(sl), v = el(vl);
                if (!s || !v) return;
                const upd = (val) => { v.textContent = fmt(val); s.value = val; };
                s.addEventListener("input", () => {
                    const n = +s.value;
                    upd(n);
                    opts.onSaveSetting(key, String(n));
                });
                upd(getter());
            };
    
            wire("ap2_sl_early", "ap2_v_early", "earlyMs",
                () => parseInt(savedState.earlyMs, 10) || 300,
                (v) => v + "ms");
            wire("ap2_sl_pf", "ap2_v_pf", "prefetchMs",
                () => parseInt(savedState.prefetchMs, 10) || 3000,
                (v) => (v / 1000).toFixed(1) + "s");
            wire("ap2_sl_st", "ap2_v_st", "staggerMs",
                () => parseInt(savedState.staggerMs, 10) || 30,
                (v) => v + "ms");
    
            const arSl = el("ap2_sl_ar");
            const arVl = el("ap2_v_ar");
            if (arSl && arVl) {
                const savedArSec = Math.round((parseInt(savedState.arThresh, 10) || 20000) / 1000);
                arVl.textContent = savedArSec + "s";
                arSl.value = savedArSec;
                arSl.addEventListener("input", () => {
                    const v = +arSl.value;
                    arVl.textContent = v + "s";
                    opts.onSaveSetting("arThresh", String(v * 1000));
                });
            }
        }
    
        function wireHighlighterControls(panel, savedState, opts) {
            panel.querySelectorAll('input[name="ap2_hlm"]').forEach((r) => {
                r.addEventListener("change", () => {
                    opts.onSaveSetting("hlMode", r.value);
                    opts.onHighlightChanged?.();
                });
            });
    
            const pal = el("ap2_hlpal");
            if (pal) {
                pal.innerHTML = HL_PALETTE
                    .map((c, i) => `<div class="ap2-swatch${i === 0 ? " sel" : ""}" data-c="${c}" style="background:${c};" title="${c}"></div>`)
                    .join("");
                pal.addEventListener("click", (e) => {
                    const sw = e.target.closest(".ap2-swatch");
                    if (!sw) return;
                    pal.querySelectorAll(".ap2-swatch").forEach((s) => s.classList.remove("sel"));
                    sw.classList.add("sel");
                });
            }
    
            el("ap2_hladd")?.addEventListener("click", () => opts.onAddHlRule());
            el("ap2_hlnew")?.addEventListener("keydown", (e) => {
                if (e.key === "Enter") opts.onAddHlRule();
            });
            el("ap2_hlclear")?.addEventListener("click", () => opts.onClearHlRules());
    
            opts.renderHlRows?.();
        }
    
        function wireCleanerControls(panel, opts) {
            el("ap2_clearall")?.addEventListener("click", () => opts.onCleanerStart());
        }
    
        // ── Highlighter rendering ──────────────────────────────────────
        function renderHlRows(rules) {
            const c = el("ap2_hlrows");
            if (!c) return;
            c.innerHTML = rules
                .map((r, i) => `
            <div class="ap2-hl-row" data-idx="${i}">
                <input class="ap2-input is-hl-row" value="${esc(r.coord)}" readonly>
                <div class="ap2-swatch" style="background:${r.colour};"></div>
                <span class="ap2-hl-del">✕</span>
            </div>`)
                .join("");
        }
    
        function getSelectedHlColour() {
            const sel = el("ap2_hlpal")?.querySelector(".ap2-swatch.sel");
            return sel ? sel.dataset.c : HL_PALETTE[0];
        }
    
        /**
         * Apply highlights to the game's planner table (rows matching coord rules).
         *
         * @param {Array<{coord, colour}>} rules
         * @param {string} mode  'target' | 'start'
         */
        function applyHighlights(rules, mode) {
            try {
                if (!rules.length) {
                    clearHighlights();
                    return;
                }
    
                const colIdx = mode === "start" ? 1 : 2;
                const map = {};
                for (const r of rules) map[r.coord] = r.colour;
    
                const tables = document.querySelectorAll("table.borderlist");
                let tbl = null;
                for (const t of tables) {
                    const rows = t.querySelectorAll("tr");
                    let cnt = 0;
                    for (let i = 0; i < rows.length && i < 10; i++) {
                        if (rows[i].querySelectorAll("td").length >= 6) cnt++;
                    }
                    if (cnt >= 2) tbl = t;
                }
                if (!tbl) return;
    
                for (const row of tbl.querySelectorAll("tr")) {
                    const tds = row.querySelectorAll("td");
                    if (tds.length < 6 || tds[0].getAttribute("colspan")) continue;
    
                    const m = (tds[colIdx]?.textContent || "").match(/(\d{2,3})\|(\d{2,3})/);
                    const coord = m ? m[1] + "|" + m[2] : null;
                    const bg = coord ? map[coord] : null;
    
                    if (bg) {
                        const hex = bg.replace("#", "");
                        const rgba = `rgba(${parseInt(hex.substring(0, 2), 16)},${parseInt(hex.substring(2, 4), 16)},${parseInt(hex.substring(4, 6), 16)},.35)`;
                        for (const td of tds) {
                            if (!td.hasAttribute("data-aph-orig")) {
                                td.setAttribute("data-aph-orig", td.getAttribute("style") || "");
                            }
                            td.setAttribute("style", `background:${rgba} !important;`);
                        }
                        row.setAttribute("data-aph", "1");
                    } else if (row.getAttribute("data-aph")) {
                        for (const td of tds) {
                            td.setAttribute("style", td.getAttribute("data-aph-orig") || "");
                            td.removeAttribute("data-aph-orig");
                        }
                        row.removeAttribute("data-aph");
                    }
                }
            } catch { }
        }
    
        function clearHighlights() {
            document.querySelectorAll("tr[data-aph]").forEach((row) => {
                row.querySelectorAll("td").forEach((td) => {
                    td.setAttribute("style", td.getAttribute("data-aph-orig") || "");
                    td.removeAttribute("data-aph-orig");
                });
                row.removeAttribute("data-aph");
            });
        }
    
        // ── Planner row parsing (DOM) ──────────────────────────────────
        /**
         * @param {Function} serverNow - () => number
         * @param {Function} lookupSendMode - (sx, sy, tx, ty, arrivalText, urlParams) => { mode, kata }
         * @returns {Array<Row>}
         */
        function parsePlannerRows(serverNow, lookupSendMode) {
            const rows = [];
            const TOMORROW_WORDS = [
                "tomorrow", "morgen", "demain", "domani", "mañana", "manana",
                "sutra", "jutro", "zítra", "zitra", "завтра", "jutri",
            ];
    
            for (const tr of document.querySelectorAll("table.borderlist tr, table tr")) {
                const cells = tr.querySelectorAll("td");
                if (cells.length < 5) continue;
    
                const link = tr.querySelector('a[href*="build_barracks"][href*="send_x"]');
                if (!link) continue;
    
                const href = link.getAttribute("href");
                const startTimeText = cells[3]?.textContent?.trim() || "";
                const arrivalText = cells[4]?.textContent?.trim() || "";
                const countdownText = cells[5]?.textContent?.trim() || "";
                if (countdownText.toLowerCase().includes("overdue")) continue;
    
                const tm = startTimeText.match(/(\d{1,2}):(\d{2}):(\d{2})/);
                if (!tm) continue;
    
                const target = new Date(serverNow());
                target.setHours(+tm[1], +tm[2], +tm[3], 0);
    
                const lc = startTimeText.toLowerCase();
                const isTomorrow = TOMORROW_WORDS.some((w) => lc.includes(w));
                if (isTomorrow) target.setDate(target.getDate() + 1);
                else if (target - serverNow() < -60000) target.setDate(target.getDate() + 1);
    
                const hrefUrl = new URL(href.startsWith("http") ? href : location.origin + href);
                const tx = hrefUrl.searchParams.get("send_x") || "0";
                const ty = hrefUrl.searchParams.get("send_y") || "0";
    
                const sm = cells[1]?.textContent?.match(/\((\d{1,3})\|(\d{1,3})\)/);
                const sx = sm ? sm[1] : "0";
                const sy = sm ? sm[2] : "0";
    
                const modeData = lookupSendMode(sx, sy, tx, ty, arrivalText, hrefUrl.searchParams);
    
                const abort = tr.querySelector('a[href*="attackPlanerDelete"]');
                const um = abort?.getAttribute("href")?.match(/[?&]id=(\d+)/);
                const uid = um ? um[1] : href + startTimeText;
    
                rows.push({
                    uid,
                    href,
                    startTimeText,
                    arrivalText,
                    targetDate: target,
                    sendMode: modeData.mode,
                    kataTarget: modeData.kata,
                });
            }
            return rows;
        }
    
        // ── Cleaner helpers ────────────────────────────────────────────
        function collectDeleteLinks() {
            return [...document.querySelectorAll('a[href*="attackPlanerDelete"]')].map((a) => a.href);
        }
    
        function getAttackPlanerUrl() {
            const u = new URL(location.href);
            return `${location.origin}/?village=${u.searchParams.get("village") || ""}&s=tools&m=attack_planer`;
        }
    
        function parseDeleteLinksFromHtml(html) {
            const doc = new DOMParser().parseFromString(html, "text/html");
            return [...doc.querySelectorAll('a[href*="attackPlanerDelete"]')].map((a) => {
                const href = a.getAttribute("href");
                return href.startsWith("http")
                    ? href
                    : location.origin + (href.startsWith("/") ? "" : "/") + href;
            });
        }
    
        // ── Dropdown refresh (alias engine) ───────────────────────────
        /**
         * @param {Function} getAliasByCoords - (coordStr) => string | null
         * @param {Function} getSettlementOrder - () => Array<string>
         * @param {Function} getCoordToVid - () => Record<string, string>
         */
        function refreshDropdowns(getAliasByCoords, getSettlementOrder, getCoordToVid) {
            if (!getAliasByCoords) return;
    
            const sel = el("ap2_startsel");
            if (sel) {
                for (const opt of sel.options) {
                    const cm = (opt.value || "").match(/^(\d+)\|(\d+)$/);
                    if (!cm) continue;
                    const alias = getAliasByCoords(cm[1] + "|" + cm[2]);
                    if (alias) {
                        const d = alias + " (" + cm[1] + "|" + cm[2] + ")";
                        if (opt.textContent !== d) opt.textContent = d;
                    }
                }
    
                if (!sel.hasAttribute("data-seed-sorted")) {
                    sel.setAttribute("data-seed-sorted", "1");
                    const options = [...sel.options];
                    const first = options.shift();
    
                    try {
                        const order = getSettlementOrder();
                        const coordVidMap = getCoordToVid();
    
                        if (Array.isArray(order) && order.length > 0) {
                            const vidToPos = new Map();
                            order.forEach((vid, i) => vidToPos.set(String(vid), i));
                            const coordToPos = new Map();
                            for (const [coord, vid] of Object.entries(coordVidMap)) {
                                if (vidToPos.has(vid)) coordToPos.set(coord, vidToPos.get(vid));
                            }
                            options.sort((a, b) => {
                                const pa = coordToPos.get(a.value) ?? 99999;
                                const pb = coordToPos.get(b.value) ?? 99999;
                                return pa !== pb ? pa - pb : a.textContent.localeCompare(b.textContent);
                            });
                        } else {
                            options.sort((a, b) => a.textContent.localeCompare(b.textContent));
                        }
                    } catch {
                        options.sort((a, b) => a.textContent.localeCompare(b.textContent));
                    }
    
                    sel.innerHTML = "";
                    sel.appendChild(first);
                    for (const o of options) sel.appendChild(o);
                }
            }
    
            const ownlist = document.getElementById("ownlist");
            if (ownlist) {
                for (const opt of ownlist.options) {
                    const cm = (opt.value || "").match(/^(\d+)\|(\d+)$/);
                    if (!cm) continue;
                    const alias = getAliasByCoords(cm[1] + "|" + cm[2]);
                    if (alias) {
                        const d = alias + " (" + cm[1] + "|" + cm[2] + ")";
                        if (opt.textContent !== d) {
                            if (!opt.hasAttribute("data-seed-orig")) {
                                opt.setAttribute("data-seed-orig", opt.textContent);
                            }
                            opt.textContent = d;
                        }
                    }
                }
            }
    
            document.querySelectorAll("table.borderlist td a[href*='info_village']").forEach((a) => {
                const idMatch = (a.getAttribute("href") || "").match(/[?&]id=(\d+)/);
                if (!idMatch) return;
                const alias = window.__SEED_LocalAliases?.resolveOrReal(idMatch[1], "") || "";
                if (!alias || alias === a.textContent.trim()) return;
                if (!a.hasAttribute("data-seed-orig")) {
                    a.setAttribute("data-seed-orig", a.textContent);
                }
                a.textContent = alias;
            });
        }
    
        // ── Log rendering ──────────────────────────────────────────────
        function appendLog(lines) {
            const log = el(LOG_ID);
            if (!log) return;
            const frag = document.createDocumentFragment();
            for (const item of lines) {
                const d = document.createElement("div");
                d.className = "log-line" + (item.isErr ? " log-err" : "");
                d.innerHTML = `<span class="log-ts">${item.ts.toLocaleTimeString()}</span>${esc(item.msg)}`;
                frag.appendChild(d);
            }
            const existing = log.firstChild;
            if (existing) log.insertBefore(frag, existing);
            else log.appendChild(frag);
            while (log.children.length > 80) log.removeChild(log.lastChild);
        }
    
        // ── Full cleanup ───────────────────────────────────────────────
        function cleanup() {
            el(PANEL_ID)?.remove();
            clearHighlights();
        }
    
        // ── Exports ────────────────────────────────────────────────────
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.attackPlanner = {
            // constants
            TROOP_KEYS,
            TROOP_LABELS,
            KATA_TARGETS,
            HL_PALETTE,
    
            // helpers
            esc,
            getPlannerForm,
            readFormDefaults,
    
            // panel
            mountPanel,
    
            // child wiring exposed for feature callbacks
            renderHlRows,
            getSelectedHlColour,
    
            // highlighter
            applyHighlights,
            clearHighlights,
    
            // scraping
            parsePlannerRows,
            collectDeleteLinks,
            getAttackPlanerUrl,
            parseDeleteLinksFromHtml,
    
            // dropdowns
            refreshDropdowns,
    
            // log
            appendLog,
    
            // lifecycle
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/bob-the-builder.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/scr/bob-the-builder.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        // ── Building keys ──────────────────────────────────────────────
        const B = {
            castle: "main",
            quarry: "stone",
            sawmill: "wood",
            oreMine: "iron",
            warehouse: "storage",
            miller: "farm",
            hideout: "hide",
            barracks: "barracks",
            townWall: "wall",
            market: "market",
            donkeyStable: "stable",
            alchemist: "garage",
            residence: "snob",
            goldsmith: "smith",
            memorial: "statue",
        };
    
        const BUILDING_ORDER = [
            B.castle, B.quarry, B.sawmill, B.oreMine, B.warehouse,
            B.miller, B.hideout, B.barracks, B.townWall, B.market,
            B.donkeyStable, B.alchemist, B.residence, B.goldsmith, B.memorial,
        ];
    
        // ── Column indexes ─────────────────────────────────────────────
        const BT_BUILDINGS = 0, BT_LEVEL = 6;
        const CT_CONTRACT = 0, CT_PROGRESS = 1, CT_DURATION = 2;
        const CT_COMPLETION = 3, CT_ABORT = 4;
    
        // ── ID prefixes ────────────────────────────────────────────────
        const RxR = "RxR_", RxR_up = "RxRu_", RxR_down = "RxRd_";
        const RxR_del = "RxDelete_", RxR_overtake = "RxRo_", RxR_repeat = "RxRr_";
    
        // ── Resource metadata ──────────────────────────────────────────
        const RESOURCES = ["stone", "wood", "iron", "workers"];
        const RES_IMG = {
            stone: "/img/res2.png",
            wood: "/img/res1.png",
            iron: "/img/res3.png",
            workers: "/img/worker.png",
        };
    
        // ── Icons ──────────────────────────────────────────────────────
        const ICON_ARROW_DOWN = "⬇️";
        const ICON_ARROW_UP = "⬆️";
        const ICON_LOCK = "🔒";
        const ICON_UNLOCK = "🔓";
        const ICON_MAN_AT_WORK = "👷";
        const ICON_REPEAT = "🔄";
        const ICON_DELETE = "❌";
    
        const EXCL = "!";
        const NO_EXCL = "";
        const SPRTR = "&";
        const ITEM_SPRTR = "=";
        const SETT_SPRTR = "|";
        const TIME_SEP = ":";
        const AT_END = -1;
        const NO_SETT = -1;
        const MS_OF_DAY = 86400000;
        const BUILD_PARAM = "BUILD";
    
        // ── XPath + tree-walk helpers ──────────────────────────────────
        function xpath(node, query) {
            return document.evaluate(
                query, node, null,
                XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null,
            );
        }
    
        function getFirstChildEl(node) {
            let n = node && node.firstChild;
            while (n && n.nodeType !== 1) n = n.nextSibling;
            return n;
        }
    
        function getNextSiblingEl(node) {
            let n = node;
            do { n = n.nextSibling; } while (n && n.nodeType !== 1);
            return n;
        }
    
        function getPreviousSiblingEl(node) {
            let n = node;
            do { n = n.previousSibling; } while (n && n.nodeType !== 1);
            return n;
        }
    
        function paramValueFromHref(name, urlStr) {
            const upper = urlStr.toUpperCase();
            const safeName = name.replace(/[\[]/g, "\\[").replace(/[\]]/g, "\\]").toUpperCase();
            const re = new RegExp("[\\?&]" + safeName + "=([^&#]*)");
            const m = re.exec(upper);
            return m ? m[1] : "";
        }
    
        function replaceUrlParam(url, name, newValue) {
            const arr = url.split("?");
            if (arr.length < 2) return url;
            const params = arr[1].split("&");
            let i = 0;
            while (i < params.length) {
                const kv = params[i].split("=");
                if (kv[0] === name) {
                    if (newValue !== "") params[i] = kv[0] + "=" + newValue;
                    else { params.splice(i, 1); continue; }
                }
                i++;
            }
            return arr[0] + "?" + params.join("&");
        }
    
        function removeMultipleBR(node) {
            const pNode = getPreviousSiblingEl(node);
            if (pNode && pNode.nodeName === "BR") {
                let pp = getPreviousSiblingEl(pNode);
                while (pp && pp.nodeName === "BR") {
                    pp.parentNode.removeChild(pp);
                    pp = getPreviousSiblingEl(pNode);
                }
            }
        }
    
        // ── Time formatting helpers ────────────────────────────────────
        function getMilliseconds(str) {
            const x = String(str || "0:0:0").split(TIME_SEP);
            return 1000 * (1 * x[2] + 60 * (1 * x[1] + 60 * 1 * x[0]));
        }
    
        function millisecondsToString(ms, add0) {
            const two = (x) => (x > 9 ? "" : "0") + x;
            let s = Math.round(ms / 1000);
            let txt = two(s % 60);
            s = Math.floor(s / 60);
            txt = two(s % 60) + TIME_SEP + txt;
            return (add0 && s < 600 ? "0" : "") + Math.floor(s / 60) + TIME_SEP + txt;
        }
    
        function getHMSString(d) {
            const two = (x) => (x < 10 ? "0" : "") + x;
            return two(d.getHours()) + TIME_SEP + two(d.getMinutes()) + TIME_SEP + two(d.getSeconds());
        }
    
        function getServerTime() {
            const ALLOWED_DIFF = 300000;
            const node = document.getElementById("servertime");
            const compTime = getHMSString(new Date());
            if (node) {
                const servTime = node.innerHTML;
                if (servTime.indexOf("NaN") >= 0) return compTime;
                return Math.abs(getMilliseconds(compTime) - getMilliseconds(servTime)) > ALLOWED_DIFF
                    ? compTime
                    : servTime;
            }
            return compTime;
        }
    
        function getNumberOfDays(_date) {
            const today = new Date();
            today.setHours(0); today.setMinutes(0); today.setSeconds(0);
            _date.setHours(0); _date.setMinutes(0); _date.setSeconds(0);
            return Math.round(Math.abs(today.getTime() - _date.getTime()) / MS_OF_DAY);
        }
    
        function extractTime(txt) {
            const m = txt.match(/(\d{1,2}\:\d{2}:\d{2})/);
            if (m) return m[0];
            return getServerTime();
        }
    
        function extractDate(txt, opts, caption) {
            if (txt && txt !== extractTime(txt)) {
                const tomorrowText = caption.getOriginalText("constructionTable.timeColumn.tomorrow");
                if (txt.indexOf(tomorrowText) >= 0) return tomorrowText;
                const re = opts.showNumberOfDays ? /(\+\d{1,})/ : /(\d{1,2}\.\d{1,2}\.)/;
                const m = txt.match(re);
                return m ? m[0] : "???";
            }
            return "";
        }
    
        /**
         * Given a string like "tomorrow 14:30:00", returns "tomorrow 15:00:00" given duration.
         */
        function getFinishTime(finish, duration, opts, caption) {
            const ERR = "???";
            const TOMORROW_SUB = "+1";
            finish = (finish || "").trim();
            if (!finish) return " ";
            let tFinish = getMilliseconds(extractTime(finish)) + duration;
            let dFinish = extractDate(finish, opts, caption);
            const numberOfDays = Math.floor(tFinish / MS_OF_DAY);
            const tomorrowText = caption.getOriginalText("constructionTable.timeColumn.tomorrow");
    
            if (numberOfDays > 0) {
                tFinish %= MS_OF_DAY;
                if (numberOfDays < 2 && !dFinish) dFinish = tomorrowText;
                else {
                    const d = new Date();
                    if (!dFinish || dFinish === tomorrowText) {
                        d.setDate(d.getDate() + numberOfDays + (dFinish ? 1 : 0));
                        dFinish = opts.showNumberOfDays
                            ? "+" + getNumberOfDays(d)
                            : d.getDate() + "." + (d.getMonth() + 1) + ".";
                    } else if (opts.showNumberOfDays) {
                        const dd = parseInt(dFinish);
                        dFinish = "+" + (dd + 1 * numberOfDays);
                    } else {
                        const dd = parseInt(dFinish);
                        if (!isNaN(dd)) {
                            const iDot = dFinish.indexOf(".");
                            if (iDot > 0) {
                                const mm = parseInt(dFinish.substr(iDot + 1));
                                if (!isNaN(mm)) {
                                    d.setFullYear(d.getFullYear(), mm - 1, dd);
                                    d.setDate(d.getDate() + numberOfDays);
                                    dFinish = opts.showNumberOfDays
                                        ? "+" + getNumberOfDays(d)
                                        : d.getDate() + "." + (d.getMonth() + 1) + ".";
                                } else dFinish = ERR;
                            } else dFinish = ERR;
                        } else dFinish = ERR;
                    }
                }
            }
    
            const displayNumNotTomorrow = opts.showNumberOfDays && opts.showNumberInsteadOfTomorrow;
            if (!displayNumNotTomorrow) {
                if (dFinish === TOMORROW_SUB) dFinish = tomorrowText;
            } else if (opts.showNumberOfDays) {
                dFinish = dFinish.replace(tomorrowText, TOMORROW_SUB);
            }
    
            return (dFinish ? dFinish + " " : "") + millisecondsToString(tFinish, true);
        }
    
        // ── Amount formatting ──────────────────────────────────────────
        function amountToString(needed, present) {
            let txt = String(needed);
            if (needed > 999999) txt = txt.slice(0, 1) + "." + txt.slice(1, 3) + " M";
            else if (needed > 999) txt = txt.slice(0, -3) + "." + txt.slice(-3);
            if (needed > present) txt = '<span style="color:#CC0000">' + txt + "</span>";
            return txt;
        }
    
        function amountToLesserString(needed, present, future) {
            const rest = needed - present;
            if (rest > 0) {
                if (future > present) {
                    if (needed > future) {
                        return '<span class="text_info"> ' + amountToString(needed - future, 0) + "</span>";
                    }
                    return '<span class="notice_small"> ' + amountToString(rest, rest + 1) + "</span>";
                }
                return '<span class="text_info"> ' + amountToString(rest, 0) + "</span>";
            }
            return "";
        }
    
        // ── Page detection helpers ─────────────────────────────────────
        function isModernStyle(cls) {
            return xpath(document, '//div[contains(@class,"' + cls + '")]').snapshotLength > 0;
        }
    
        function getListOfBuildings(modern) {
            const q = modern
                ? '//div[contains(@class,"mainBuild")]'
                : '//table[@class="borderlist"]/tbody/tr/td[@class="shadow"]/../../..';
            const r = xpath(document, q);
            return r.snapshotLength === 1 ? r.snapshotItem(0) : null;
        }
    
        function getConstructionTable() {
            const r = xpath(document, '//table[@class="borderlist"]');
            for (let i = 0; i < r.snapshotLength; i++) {
                const t = r.snapshotItem(i);
                if (t.rows[0] && t.rows[0].cells.length === 5) return t;
            }
            return null;
        }
    
        function getBuildingsList(LoB, modern) {
            return modern
                ? xpath(LoB, 'child::div[(@class="box") or (@class="boxDone")]')
                : xpath(LoB.rows[1].cells[0], 'child::table[@class="noborder"]');
        }
    
        function getInnerTable(outer) {
            return getFirstChildEl(outer.rows[0].cells[1]);
        }
    
        function getBuildingTypeFromCell(cell) {
            const img = getFirstChildEl(cell);
            if (!img || !img.src) return null;
            let m = img.src.match(/\/([a-z]{1,})\.png$/i);
            if (m && STRUCTURE[m[1]] !== undefined) return m[1];
            m = img.src.match(/\/([a-z]{1,})(\d{1})\.png$/i);
            if (m && STRUCTURE[m[1]] !== undefined) return m[1];
            return null;
        }
    
        function getBuildingLevelFromCell(cell) {
            let m = cell.innerHTML.match(/\((\D{1,}) (\d{1,})\)/);
            if (m) return 1 * (m.length === 3 ? m[2] : 0);
            m = cell.innerHTML.match(/\((\D{1,}) (\d{1,}) \+ (\d{1,})\)/);
            return 1 * (m && m.length === 4 ? m[2] : 0);
        }
    
        function setCurrentLevels(LoB, modern, state) {
            const outer = getBuildingsList(LoB, modern);
            for (let i = 0; i < outer.snapshotLength; i++) {
                if (modern) {
                    const xDiv = getFirstChildEl(outer.snapshotItem(i));
                    const buildingType = getBuildingTypeFromCell(xDiv);
                    const nameDiv = getNextSiblingEl(xDiv);
                    if (buildingType && nameDiv) {
                        state.curLevels[buildingType] = getBuildingLevelFromCell(nameDiv);
                    }
                } else {
                    const inner = getInnerTable(outer.snapshotItem(i));
                    if (inner) {
                        const bt = getBuildingTypeFromCell(inner.rows[0].cells[BT_BUILDINGS]);
                        if (bt) {
                            state.curLevels[bt] = getBuildingLevelFromCell(
                                inner.rows[0].cells[BT_BUILDINGS],
                            );
                        }
                    }
                }
            }
        }
    
        function getAmountFromNode(node) {
            if (!node) return -1;
            const txt = node.innerHTML;
            const amount = txt.indexOf('class="zero"') < 0 ? txt.replace(/\./g, "") : 0;
            return 1 * amount;
        }
    
        function readSupplies(state, gameVer) {
            for (let i = 0; i < 3; i++) {
                state.resources[RESOURCES[i]].amount = getAmountFromNode(
                    document.getElementById(RESOURCES[i]),
                );
            }
            state.resources.workers.amount = -1;
            const fnd = compareGameVersion(gameVer, "2.2.8") < 0
                ? '//table[@class="ressilist"]/tbody/tr/td[3]/span'
                : '//div[@class="villageInfobar"]/div[@class="freeSettlers"]/span';
            const nodes = xpath(document, fnd);
            if (nodes.snapshotLength === 1) {
                state.resources.workers.amount = getAmountFromNode(nodes.snapshotItem(0));
            }
        }
    
        function getGameVersion() {
            const r = xpath(document, '//div[(@class="status")]/a[contains(@href, "s=changelog")]');
            if (r.snapshotLength === 1) {
                const parts = r.snapshotItem(0).innerHTML.split(".");
                return {
                    big: parseInt(parts[0]) || 0,
                    mid: parseInt(parts[1]) || 0,
                    low: parseInt(parts[2]) || 0,
                };
            }
            return { big: 0, mid: 0, low: 0 };
        }
    
        function compareGameVersion(v, str) {
            const a = str.split(".");
            const big = parseInt(a[0]) || 0;
            const mid = parseInt(a[1]) || 0;
            const low = parseInt(a[2]) || 0;
            if (v.big < big) return -1;
            if (v.big > big) return 1;
            if (v.mid < mid) return -1;
            if (v.mid > mid) return 1;
            if (v.low < low) return -1;
            if (v.low > low) return 1;
            return 0;
        }
    
        function isPremiumAccount(gameVer) {
            if (compareGameVersion(gameVer, "1.0.3") < 0) {
                return xpath(document, '//table[(@class="shortcut") and contains(@style, "sc_premium_middle.png")]').snapshotLength < 1;
            }
            return xpath(document, '//div[(@class="buff") and contains(@style, "premium-account.png")]').snapshotLength > 0;
        }
    
        function getVillageID() {
            let v = paramValueFromHref("VILLAGE", window.location.href);
            if (isNaN(parseInt(v)) || v === "") {
                const a = xpath(document, '//a[contains(@href,"a=logout")]');
                if (a.snapshotLength > 0) {
                    v = paramValueFromHref("VILLAGE", a.snapshotItem(0).href);
                    if (isNaN(parseInt(v))) v = NO_SETT;
                } else v = NO_SETT;
            }
            return v === NO_SETT ? NO_SETT : parseInt(v);
        }
    
        function getBuildMainLink(villageID) {
            return window.location.href.replace(
                window.location.search,
                "?village=" + villageID + "&s=build_main",
            );
        }
    
        // ── I18n Caption class ─────────────────────────────────────────
        class Caption {
            constructor(domain, txt) {
                this.unknownLanguage = "unknownLanguage";
                this.unknownSomething = "???";
                this.languageIndex = {
                    unknownLanguage: "en",
                    org: "en",
                    com: "en",
                    sk: "cz",
                    cs: "cs",
                    cz: "cz",
                };
                this._txt = txt;
                const langID = this._detectLanguageID(domain);
                this.automaticLanguageID = langID;
                this.languageID = langID;
            }
            _detectLanguageID(domain) {
                const h = String(domain || "").toLowerCase();
                // KingsAge uses both *.kingsage.<ccTLD> and *.kingsage.gameforge.com.
                if (h.endsWith(".kingsage.cz") || h.endsWith(".cz")) return "cz";
                if (h.endsWith(".kingsage.sk") || h.endsWith(".sk")) return "sk";
                return this.unknownLanguage;
            }
            setLanguage(lang) {
                if (!lang || lang === "-") return;
                for (const key in this.languageIndex) {
                    if (this.languageIndex[key] === lang) {
                        this.languageID = key;
                        break;
                    }
                }
            }
            _byKey(txt, langID) {
                const lang = this.languageIndex[langID];
                let obj = this._txt[lang];
                const tokens = txt.split(".");
                for (let i = 0; i < tokens.length; i++) {
                    if (obj && typeof obj[tokens[i]] !== "undefined") obj = obj[tokens[i]];
                    else return langID === this.unknownLanguage
                        ? this.unknownSomething
                        : this._byKey(txt, this.unknownLanguage);
                }
                return obj;
            }
            getTranslation(txt) { return this._byKey(txt, this.languageID); }
            getOriginalText(txt) { return this._byKey(txt, this.automaticLanguageID); }
            getAutomaticLanguage() { return this._txt[this.languageIndex[this.automaticLanguageID]]; }
            getLanguageList() {
                const out = {};
                for (const key in this.languageIndex) {
                    const acro = this.languageIndex[key];
                    if (!(acro in out)) out[acro] = this._byKey("languageName", key);
                }
                return out;
            }
        }
    
        // ── DOM render: link builders ─────────────────────────────────
        function getTextPremiumAccount(caption) {
            return caption.getTranslation("constructionTable.forgetAboutPremium") +
                ' <img src="/img/forum/smilies/cool.png" alt="" />';
        }
    
        function createConstructionTableEl(p2i, caption) {
            if (!p2i) return null;
            const t = document.createElement("table");
            t.className = "borderlist";
            t.width = "820";
    
            const head = t.insertRow(0);
            for (let i = 0; i < 5; i++) head.appendChild(document.createElement("th"));
    
            head.cells[0].innerHTML = caption.getTranslation("constructionTable.buildingContract");
            head.cells[1].style.width = "205px";
            head.cells[1].innerHTML = caption.getTranslation("constructionTable.buildingProgress");
            head.cells[2].style.width = "100px";
            head.cells[2].style.textAlign = "center";
            head.cells[2].innerHTML = caption.getTranslation("constructionTable.duration");
            head.cells[3].style.width = "200px";
            head.cells[3].innerHTML = caption.getTranslation("constructionTable.completion");
            head.cells[4].innerHTML = caption.getTranslation("constructionTable.abort");
    
            p2i.parentNode.insertBefore(t, p2i);
            const br1 = document.createElement("br");
            p2i.parentNode.insertBefore(br1, p2i);
            const br2 = document.createElement("br");
            p2i.parentNode.insertBefore(br2, t);
            return t;
        }
    
        function thereIsSomethingToUpgrade(LoB, modern, waitingQueue, state) {
            const outer = getBuildingsList(LoB, modern);
            for (let i = 0; i < outer.snapshotLength; i++) {
                if (modern) {
                    const xDiv = getFirstChildEl(outer.snapshotItem(i));
                    const t = getBuildingTypeFromCell(xDiv);
                    if (t && waitingQueue.getMaxLevel(t, state) < STRUCTURE[t].maxLevel) return true;
                } else {
                    const inner = getInnerTable(outer.snapshotItem(i));
                    if (!inner) continue;
                    const t = getBuildingTypeFromCell(inner.rows[0].cells[BT_BUILDINGS]);
                    if (t && waitingQueue.getMaxLevel(t, state) < STRUCTURE[t].maxLevel) return true;
                }
            }
            return false;
        }
    
        function createPlusLink(state, wq, buildingKey, helpers) {
            const { caption, villageID } = state;
            const xLevel = Math.max(1, wq.getMaxLevel(buildingKey, state) + 1);
            const realCastleLvl = wq.getMaxLevel(B.castle, state);
            const xTitle = caption.getTranslation("titleText.level") + ": " + xLevel + ", " +
                caption.getTranslation("titleText.duration") + ": " +
                millisecondsToString(helpers.getRealTime(buildingKey, xLevel, realCastleLvl, state), false);
    
            const a = document.createElement("a");
            a.href = getBuildMainLink(villageID);
            a.id = RxR + buildingKey;
            const im = document.createElement("span");
            im.textContent = ICON_MAN_AT_WORK;
            im.className = "bob-icon bob-icon-worker";
            im.title = xTitle;
            a.appendChild(im);
            a.addEventListener("click", function () {
                const buildKey = this.id.replace(RxR, "");
                wq.putBuilding(buildKey, false, false, AT_END, state);
                wq.saveQueue();
            }, true);
            return a;
        }
    
        // ── DOM render: header buttons ─────────────────────────────────
        function addShowAllButton(state) {
            const { caption, opts } = state;
            const tabsDiv = xpath(document, '//div[contains(@style,"img/tabs/menue_back.png")]');
            if (tabsDiv.snapshotLength !== 1) return;
            const myTable = tabsDiv.snapshotItem(0);
            const btn = document.createElement("div");
            btn.className = "smallButton";
            btn.title = caption.getTranslation(opts.showAllBuildings ? "doNotShowAllTitle" : "showAllTitle");
            btn.style.cssFloat = "right";
            btn.style.margin = "2px 0px 0px 0px";
            btn.style.padding = "3px 3px 0px 3px";
            btn.innerHTML = '<a href="' + getBuildMainLink(state.villageID) + '">' +
                caption.getTranslation(opts.showAllBuildings ? "doNotShowAll" : "showAll") + "</a>";
            btn.addEventListener("click", function () {
                state.opts.showAllBuildings = !state.opts.showAllBuildings;
                state.opts.save();
            }, true);
            myTable.parentNode.insertBefore(btn, myTable);
        }
    
        function addCancelAllButton(state, wq, helpers) {
            const { caption, villageID } = state;
            const tabsDiv = xpath(document, '//div[contains(@style,"img/tabs/menue_back.png")]');
            if (tabsDiv.snapshotLength !== 1) return;
            const myTable = tabsDiv.snapshotItem(0);
            const btn = document.createElement("div");
            btn.className = "smallButton";
            btn.title = caption.getTranslation("cancelAllTitle");
            btn.style.cssFloat = "right";
            btn.style.margin = "2px 5px 0px 0px";
            btn.style.padding = "3px 3px 0px 3px";
            btn.innerHTML = '<a href="' + getBuildMainLink(villageID) + '">' +
                caption.getTranslation("cancelAll") + "</a>";
            btn.addEventListener("click", function () {
                wq.removeAllBuildings();
                wq.saveQueue();
                helpers.removeFromUCS(villageID);
            }, true);
            myTable.parentNode.insertBefore(btn, myTable);
        }
    
        function addBuildAllButton(state, wq, LoB, modern, helpers) {
            const { caption, villageID } = state;
            const tabsDiv = xpath(document, '//div[contains(@style,"img/tabs/menue_back.png")]');
            if (tabsDiv.snapshotLength !== 1) return;
            const myTable = tabsDiv.snapshotItem(0);
            const btn = document.createElement("div");
            btn.className = "smallButton";
            btn.title = caption.getTranslation("buildAllTitle");
            btn.style.cssFloat = "right";
            btn.style.margin = "2px 5px 0px 0px";
            btn.style.padding = "3px 3px 0px 3px";
            btn.innerHTML = '<a href="' + getBuildMainLink(villageID) + '">' +
                caption.getTranslation("buildAll") + "</a>";
            btn.addEventListener("click", function () {
                const outer = getBuildingsList(LoB, modern);
                for (let i = 0; i < outer.snapshotLength; i++) {
                    let t;
                    if (modern) {
                        const xDiv = getFirstChildEl(outer.snapshotItem(i));
                        t = getBuildingTypeFromCell(xDiv);
                    } else {
                        const inner = getInnerTable(outer.snapshotItem(i));
                        if (!inner) continue;
                        t = getBuildingTypeFromCell(inner.rows[0].cells[BT_BUILDINGS]);
                    }
                    if (t && wq.getMaxLevel(t, state) < STRUCTURE[t].maxLevel) {
                        wq.putBuilding(t, false, true, AT_END, state);
                    }
                }
                wq.saveQueue();
                helpers.addToUCS(villageID, state);
            }, true);
            myTable.parentNode.insertBefore(btn, myTable);
        }
    
        // ── DOM render: list links (+ buttons) ─────────────────────────
        function renderListLinks(state, wq, LoB, modern, helpers) {
            const { premium, opts } = state;
            addShowAllButton(state);
            if (wq.isFilled()) addCancelAllButton(state, wq, helpers);
            if (thereIsSomethingToUpgrade(LoB, modern, wq, state)) {
                addBuildAllButton(state, wq, LoB, modern, helpers);
            }
    
            const myLines = getBuildingsList(LoB, modern);
            if (modern) {
                for (let i = 0; i < myLines.snapshotLength; i++) {
                    const btnDiv = xpath(myLines.snapshotItem(i), 'child::div[@class="button"]');
                    if (btnDiv.snapshotLength !== 1) continue;
                    const fc = getFirstChildEl(btnDiv.snapshotItem(0));
                    const thereIsNoLink = !fc || fc.nodeName !== "A";
                    const xDiv = getFirstChildEl(myLines.snapshotItem(i));
                    const t = getBuildingTypeFromCell(xDiv);
                    if (!t) continue;
                    if (wq.getMaxLevel(t, state) >= STRUCTURE[t].maxLevel) continue;
                    if (premium && !opts.showAllLinksInPA && !thereIsNoLink) continue;
                    const inner = getFirstChildEl(btnDiv.snapshotItem(0));
                    if (!inner) continue;
                    if (inner.nodeName === "TABLE") {
                        const newCell = document.createElement("td");
                        newCell.style.textAlign = "right";
                        newCell.style.verticalAlign = "top";
                        newCell.appendChild(createPlusLink(state, wq, t, helpers));
                        inner.rows[0].appendChild(newCell);
                    } else if (inner.nodeName === "A") {
                        const newTable = document.createElement("table");
                        newTable.insertRow(0);
                        newTable.className = "noborder";
                        newTable.cellSpacing = "0";
                        newTable.cellPadding = "0";
                        newTable.width = "100%";
                        newTable.rows[0].insertCell(0);
                        newTable.rows[0].insertCell(1);
                        newTable.rows[0].cells[0].style.textAlign = "center";
                        newTable.rows[0].cells[0].appendChild(inner.cloneNode(true));
                        newTable.rows[0].cells[1].style.textAlign = "right";
                        newTable.rows[0].cells[1].appendChild(createPlusLink(state, wq, t, helpers));
                        inner.parentNode.replaceChild(newTable, inner);
                    }
                }
            } else {
                for (let i = 0; i < myLines.snapshotLength; i++) {
                    const inner = getInnerTable(myLines.snapshotItem(i));
                    if (!inner) continue;
                    const myLine = inner.rows[0];
                    const t = getBuildingTypeFromCell(myLine.cells[BT_BUILDINGS]);
                    if (!t) continue;
                    if (wq.getMaxLevel(t, state) >= STRUCTURE[t].maxLevel) continue;
                    let thereIsNoLink = null;
                    if (myLine.cells.length > BT_LEVEL) {
                        thereIsNoLink = getFirstChildEl(myLine.cells[BT_LEVEL]);
                    }
                    thereIsNoLink = !thereIsNoLink || thereIsNoLink.nodeName !== "A";
                    if (premium && !opts.showAllLinksInPA && !thereIsNoLink) continue;
                    const newCell = document.createElement("td");
                    newCell.style.textAlign = "right";
                    newCell.style.verticalAlign = "top";
                    newCell.appendChild(createPlusLink(state, wq, t, helpers));
                    myLine.appendChild(newCell);
                }
            }
        }
    
        // ── DOM render: tabs ───────────────────────────────────────────
        function renderTabs(state, LoB, winHost) {
            const { caption, villageID } = state;
            const myLines = xpath(document, '//div[contains(@style,"img/tabs/menue_back.png")]/table');
            let myTable;
            if (myLines.snapshotLength === 1) {
                myTable = myLines.snapshotItem(0);
            } else {
                const divNode = document.createElement("div");
                LoB.parentNode.insertBefore(divNode, LoB);
                const br = document.createElement("br");
                divNode.parentNode.insertBefore(br, LoB);
                divNode.style.backgroundImage = "url(img/tabs/menue_back.png)";
                divNode.style.backgroundPosition = "left";
                divNode.style.backgroundRepeat = "repeat-x";
                divNode.width = "100%";
    
                myTable = document.createElement("table");
                divNode.appendChild(myTable);
                myTable.cellSpacing = "0";
                myTable.cellPadding = "0";
                myTable.insertRow(0);
                let cur = myTable.rows[0].insertCell(0);
                cur.innerHTML = '<img src="' + winHost + '/img/tabs/menue_s_left.png" >';
                cur = myTable.rows[0].insertCell(1);
                cur.style.backgroundImage = "url(img/tabs/menue_s_back.png)";
                cur.innerHTML = '<a href="' + winHost + "/game.php?village=" + villageID +
                    '&s=build_main&m=build">' + caption.getTranslation("buildTab") + "</a>";
                cur = myTable.rows[0].insertCell(2);
                cur.innerHTML = '<img src="' + winHost + '/img/tabs/menue_s_right.png" >';
            }
        }
    
        // ── DOM render: UCS navigation arrows ──────────────────────────
        function renderUCSArrows(state, ucsList, winHost, helpers) {
            const { villageID, opts, caption } = state;
            if (!ucsList.isFilled()) return;
    
            const r = xpath(document, '//table[@class="ressilist"]/tbody/tr/td[1]');
            if (r.snapshotLength !== 1) return;
            const myCell = r.snapshotItem(0);
            const fChild = getFirstChildEl(myCell);
            if (myCell.querySelector("[data-bob-ucs]")) return;
    
            const myImg = document.createElement("span");
            myImg.textContent = ICON_MAN_AT_WORK;
            myImg.className = "bob-icon";
            myImg.setAttribute("data-bob-ucs", "1");
            if (opts.selectUCS) {
                myImg.title = caption.getTranslation("turnOffUCSBrowsingTitle");
            } else {
                myImg.title = caption.getTranslation("turnOnUCSBrowsingTitle");
                myImg.style.opacity = "0.3";
            }
            const aNode = document.createElement("a");
            aNode.appendChild(myImg);
            aNode.href = window.location.href;
            aNode.addEventListener("click", function () {
                opts.selectUCS = !opts.selectUCS;
                state.opts.save();
                if (opts.selectUCS && ucsList.getSettIndex(villageID) < 0) {
                    this.href = "game.php?village=" + ucsList.Queue[0].ID + "&s=build_main&m=build";
                }
            }, true);
            myCell.insertBefore(aNode, myCell.firstChild);
    
            if (!opts.selectUCS) return;
    
            const sChild = getNextSiblingEl(fChild);
            if (!fChild || fChild.nodeName === "B") return;
    
            const ixPrev = ucsList.getPreviousSett(villageID);
            if (ixPrev < 0) {
                if (fChild.nodeName === "A") {
                    const im = document.createElement("img");
                    im.src = winHost + "/img/arrow_left_i.png";
                    im.alt = "";
                    fChild.parentNode.replaceChild(im, fChild);
                }
            } else {
                if (fChild.nodeName === "IMG") {
                    const a = document.createElement("a");
                    a.innerHTML = '<img src="' + winHost + '/img/arrow_left.png" alt="" />';
                    a.href = window.location.href;
                    fChild.parentNode.replaceChild(a, fChild);
                } else if (fChild.nodeName === "A") {
                    fChild.href = "game.php?village=" + ucsList.Queue[ixPrev].ID + "&s=build_main&m=build";
                }
            }
    
            const ixNext = ucsList.getNextSett(villageID);
            if (ixNext < 0) {
                if (sChild && sChild.nodeName === "A") {
                    const im = document.createElement("img");
                    im.src = winHost + "/img/arrow_right_i.png";
                    im.alt = "";
                    sChild.parentNode.replaceChild(im, sChild);
                }
            } else {
                if (sChild && sChild.nodeName === "IMG") {
                    const a = document.createElement("a");
                    a.innerHTML = '<img src="' + winHost + '/img/arrow_right.png" alt="" />';
                    a.href = window.location.href;
                    sChild.parentNode.replaceChild(a, sChild);
                } else if (sChild && sChild.nodeName === "A") {
                    sChild.href = "game.php?village=" + ucsList.Queue[ixNext].ID + "&s=build_main&m=build";
                }
            }
        }
    
        // ── Construction table renderer ────────────────────────────────
        function renderConstructionTable(
            state, ucsList, wq, cq, ctTable, p2i, winHost, LoB, helpers,
        ) {
            const { caption, opts, villageID } = state;
    
            if (!ctTable) {
                ctTable = createConstructionTableEl(p2i, caption);
                if (!ctTable) return null;
            }
    
            const ctSpace = cq.hasSpace();
    
            if (wq.isFilled()) {
                if (ctSpace) {
                    const lastRow = ctTable.insertRow(-1);
                    lastRow.insertCell(0);
                    lastRow.cells[0].colSpan = ctTable.rows[0].cells.length;
                    lastRow.cells[0].innerHTML =
                        caption.getTranslation("constructionTable.additionalCosts") +
                        '<b>0%</b><br><span class="text_info">' +
                        caption.getTranslation("constructionTable.willBeRefunded") +
                        "</span>";
                } else {
                    let lastRow = ctTable.rows[ctTable.rows.length - 1];
                    if (lastRow.cells.length > 1) {
                        lastRow = ctTable.insertRow(-1);
                        lastRow.insertCell(-1);
                        lastRow.cells[0].colSpan = ctTable.rows[0].cells.length;
                    }
                    lastRow.cells[0].innerHTML =
                        '<a href="' + window.location.href.replace(
                            window.location.search,
                            "?village=" + villageID + "&s=premium",
                        ) + '">' + getTextPremiumAccount(caption) + "</a>";
                }
            } else if (
                !state.premium && cq.thereIsCT &&
                (ctSpace || ctTable.rows[ctTable.rows.length - 1].cells.length > CT_ABORT)
            ) {
                const lastLine = ctTable.insertRow(-1);
                lastLine.insertCell(0);
                lastLine.cells[0].colSpan = CT_ABORT + 1;
                lastLine.cells[0].innerHTML =
                    caption.getTranslation("constructionTable.additionalCosts") +
                    '<b>0%</b><br><span class="text_info">' +
                    caption.getTranslation("constructionTable.willBeRefunded") +
                    "</span>";
            }
    
            const numCells = ctTable.rows[0].cells.length;
            let finishTime = "";
            let castleFutureLevel = state.curLevels[B.castle];
            const lng = caption.getAutomaticLanguage();
    
            for (let i = 0; i < ctTable.rows.length; i++) {
                for (let j = 0; j < ctTable.rows[i].cells.length; j++) {
                    ctTable.rows[i].cells[j].style.width = "";
                }
                if (ctTable.rows[i].cells.length >= numCells) {
                    ctTable.rows[i].cells[numCells - 1].style.textAlign = "center";
                }
                if (ctTable.rows[i].cells.length >= CT_COMPLETION) {
                    const timeCell = ctTable.rows[i].cells[CT_COMPLETION];
                    timeCell.style.textAlign = "center";
                    if (i > 0) {
                        if (lng && lng.constructionTable && lng.constructionTable.timeColumn &&
                            lng.constructionTable.timeColumn.toDelete) {
                            for (const k in lng.constructionTable.timeColumn.toDelete) {
                                timeCell.innerHTML = timeCell.innerHTML.replace(
                                    lng.constructionTable.timeColumn.toDelete[k], "");
                            }
                        }
                        if (i === 1) {
                            finishTime = timeCell.innerHTML = getFinishTime(
                                timeCell.innerHTML, 0, opts, caption);
                        } else {
                            const cqItem = cq.Queue[i - 1];
                            let tDuration;
                            if (cqItem.isDemolition()) {
                                tDuration = getMilliseconds(ctTable.rows[i].cells[CT_DURATION].innerHTML);
                            } else {
                                tDuration = cqItem.getDuration(castleFutureLevel, state);
                                ctTable.rows[i].cells[CT_DURATION].innerHTML = millisecondsToString(tDuration, true);
                            }
                            finishTime = timeCell.innerHTML = getFinishTime(
                                finishTime, tDuration, opts, caption);
                        }
                        const cqItem = cq.Queue[i - 1];
                        if (cqItem && cqItem.getType() === B.castle) {
                            if (cqItem.isDemolition()) --castleFutureLevel;
                            else ++castleFutureLevel;
                        }
                    }
                }
            }
    
            ctTable.rows[0].cells[CT_CONTRACT].style.width = "190px";
            ctTable.rows[0].cells[CT_PROGRESS].style.width = "250px";
            ctTable.rows[0].cells[CT_DURATION].style.width = "100px";
            ctTable.rows[0].cells[CT_ABORT].style.width = "130px";
    
            if (wq.isFilled()) {
                const millerCur = STRUCTURE[B.miller].special.value[Math.max(0, state.curLevels[B.miller])];
                let workersFutureNumber = millerCur;
    
                for (let i = cq.Queue.length - 1; i >= 0; i--) {
                    if (cq.Queue[i].getType() === B.miller) {
                        workersFutureNumber = STRUCTURE[B.miller].special.value[cq.Queue[i].getLevel() - 1];
                        break;
                    }
                }
    
                let cFL = cq.getMaxLevel(B.castle, state.curLevels[B.castle]);
    
                for (let i = 0; i < wq.Queue.length; i++) {
                    const lastRow = ctTable.insertRow(ctTable.rows.length);
                    for (let j = 0; j < numCells; j++) {
                        const cell = lastRow.insertCell(j);
                        if (opts.highlightRow) {
                            cell.addEventListener("mouseover", function () {
                                const tr = this.parentNode;
                                for (let k = 0; k < tr.cells.length; k++) {
                                    tr.cells[k].style.backgroundImage = "url(img/layout/bg_table_head.png)";
                                }
                            }, true);
                            cell.addEventListener("mouseout", function () {
                                const tr = this.parentNode;
                                for (let k = 0; k < tr.cells.length; k++) {
                                    tr.cells[k].style.backgroundImage = "url(img/layout/bg_table_cell.jpg)";
                                }
                            }, true);
                        }
                    }
                    const wb = wq.Queue[i];
                    lastRow.cells[CT_CONTRACT].innerHTML =
                        '<img src="' + wb.getImg() + '" /> ' +
                        caption.getTranslation(STRUCTURE[wb.getType()].indexToTexty) +
                        " (" + wq.levelTXT + " " + wb.getLevel() + ")";
    
                    if (wb.requirementsMet(state)) {
                        let inner = '<table class="noborder" cellpadding="0" cellspacing="0" width="100%"><colgroup><col width="72" span="3" /><col /></colgroup><tbody><tr>';
                        for (const rsrc of RESOURCES) {
                            const needed = wb.getAmount(rsrc);
                            const present = state.resources[rsrc].amount;
                            if (opts.showMissingResourcesIncrementaly) {
                                state.resources[rsrc].missing += needed;
                            } else {
                                state.resources[rsrc].missing = needed;
                            }
                            const future = present + (rsrc === "workers" ? workersFutureNumber - millerCur : 0);
                            inner += '<td class="nowrap">' +
                                (state.resources[rsrc].missing > present
                                    ? '<img src="' + winHost + state.resources[rsrc].img + '" />' +
                                    amountToLesserString(state.resources[rsrc].missing, present, future)
                                    : " ") + "</td>";
                        }
                        lastRow.cells[CT_PROGRESS].innerHTML = inner + "</tr></tbody></table>";
                    } else {
                        lastRow.cells[CT_PROGRESS].className = "notice_small";
                        lastRow.cells[CT_PROGRESS].style.textAlign = "center";
                        lastRow.cells[CT_PROGRESS].style.verticalAlign = "middle";
                        lastRow.cells[CT_PROGRESS].innerHTML = caption.getTranslation("constructionTable.requirementsNotMet");
                    }
    
                    if (wb.getType() === B.miller) workersFutureNumber = wb.getWorkersFutureNumber();
    
                    const tDuration = wb.getDuration(cFL, state);
                    if (wb.getType() === B.castle) {
                        if (wb.buildAutomatically()) cFL = STRUCTURE[B.castle].maxLevel;
                        else cFL++;
                    }
                    lastRow.cells[CT_DURATION].innerHTML = millisecondsToString(tDuration, true);
                    lastRow.cells[CT_DURATION].style.textAlign = "center";
                    if (i > 0) {
                        finishTime = ctTable.rows[ctTable.rows.length - 2].cells[CT_COMPLETION].innerHTML;
                    }
                    lastRow.cells[CT_COMPLETION].innerHTML = getFinishTime(finishTime, tDuration, opts, caption);
                    lastRow.cells[CT_COMPLETION].style.textAlign = "center";
                    lastRow.cells[CT_ABORT].style.textAlign = "center";
    
                    const aHref = window.location.href.replace(
                        window.location.search,
                        "?village=" + villageID + "&s=build_main",
                    );
    
                    const iconContainer = document.createElement("span");
                    iconContainer.className = "bob-icon-group";
    
                    // Down
                    let aNode;
                    if (i < wq.Queue.length - 1) {
                        aNode = document.createElement("a");
                        aNode.innerHTML = ICON_ARROW_DOWN;
                        aNode.href = aHref;
                        aNode.id = RxR_down + i;
                        aNode.className = "bob-icon-link";
                        aNode.addEventListener("click", function () {
                            const n = 1 * this.id.replace(RxR_down, "");
                            wq.moveBuildingDown(n, state);
                            wq.saveQueue();
                        }, true);
                        iconContainer.appendChild(aNode);
                    } else {
                        aNode = document.createElement("span");
                        aNode.textContent = ICON_ARROW_DOWN;
                        aNode.style.visibility = "hidden";
                        iconContainer.appendChild(aNode);
                    }
    
                    // Delete
                    aNode = document.createElement("a");
                    aNode.innerHTML = ICON_DELETE;
                    aNode.href = aHref;
                    aNode.id = RxR_del + i;
                    aNode.className = "bob-icon-link bob-icon-delete";
                    aNode.addEventListener("click", function () {
                        const n = 1 * this.id.replace(RxR_del, "");
                        wq.removeBuilding(n, state);
                        wq.saveQueue();
                        if (!wq.isFilled()) helpers.removeFromUCS(villageID);
                    }, true);
                    iconContainer.appendChild(aNode);
    
                    // Up
                    if (i > 0) {
                        aNode = document.createElement("a");
                        aNode.innerHTML = ICON_ARROW_UP;
                        aNode.href = aHref;
                        aNode.id = RxR_up + i;
                        aNode.className = "bob-icon-link";
                        aNode.addEventListener("click", function () {
                            const n = 1 * this.id.replace(RxR_up, "");
                            wq.moveBuildingUp(n, state);
                            wq.saveQueue();
                        }, true);
                        iconContainer.appendChild(aNode);
                    } else {
                        aNode = document.createElement("span");
                        aNode.textContent = ICON_ARROW_UP;
                        aNode.style.visibility = "hidden";
                        iconContainer.appendChild(aNode);
                    }
    
                    // Overtake toggle
                    aNode = document.createElement("a");
                    aNode.href = aHref;
                    aNode.id = RxR_overtake + i;
                    const stopSpan = document.createElement("span");
                    stopSpan.textContent = wb.isOvertakeble() ? ICON_UNLOCK : ICON_LOCK;
                    stopSpan.title = wb.isOvertakeble() ? "Unlocked – click to lock" : "Locked – click to unlock";
                    stopSpan.className = "bob-pill " + (wb.isOvertakeble() ? "lock-off" : "lock-on");
                    aNode.appendChild(stopSpan);
                    aNode.addEventListener("click", function () {
                        const n = 1 * this.id.replace(RxR_overtake, "");
                        wq.changeOvertaking(n);
                        wq.saveQueue();
                    });
                    iconContainer.appendChild(aNode);
    
                    // Repeat
                    aNode = document.createElement("a");
                    aNode.href = aHref;
                    aNode.id = RxR_repeat + i;
                    const repSpan = document.createElement("span");
                    repSpan.textContent = ICON_REPEAT;
                    repSpan.className = "bob-pill " + (wb.buildAutomatically() ? "repeat-on" : "repeat-off");
                    repSpan.title = wb.buildAutomatically()
                        ? "Repeat active – click to disable"
                        : "Repeat inactive – click to enable";
                    aNode.appendChild(repSpan);
                    aNode.addEventListener("click", function () {
                        const n = 1 * this.id.replace(RxR_repeat, "");
                        wq.changeAutobuilding(n);
                        wq.saveQueue();
                    });
                    iconContainer.appendChild(aNode);
                    lastRow.cells[4].appendChild(iconContainer);
                }
            }
    
            if (opts.changeNotification && ucsList.isChanged(villageID)) {
                const tabsDiv = xpath(document, '//div[contains(@style,"img/tabs/menue_back.png")]');
                if (tabsDiv.snapshotLength === 1) {
                    const myTable = tabsDiv.snapshotItem(0);
                    const btn = document.createElement("div");
                    btn.className = "smallButton";
                    btn.title = caption.getTranslation("acknowledgeChangesTitle");
                    btn.style.cssFloat = "right";
                    btn.style.margin = "2px 5px 0px 0px";
                    btn.style.padding = "3px 3px 0px 3px";
                    btn.innerHTML = '<a href="' + getBuildMainLink(villageID) + '">' +
                        caption.getTranslation("acknowledgeChanges") + "</a>";
                    btn.addEventListener("click", function () {
                        ucsList.clearChange(villageID);
                        ucsList.saveQueue();
                    }, true);
                    myTable.parentNode.insertBefore(btn, myTable);
                }
            }
    
            return ctTable;
        }
    
        // ── Cleanup ────────────────────────────────────────────────────
        function cleanup() {
            document.querySelector('[data-bob-rendered]')?.removeAttribute('data-bob-rendered');
            document.getElementById("bob-icon-style")?.remove();
        }
    
        // ── STRUCTURE table ────────────────────────────────────────────
        // The STRUCTURE table is injected by the module file and assigned here.
        let STRUCTURE = {};
    
        function setStructure(table) {
            STRUCTURE = table;
        }
    
        // ── Exports ────────────────────────────────────────────────────
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.bobTheBuilder = {
            // constants
            B, BUILDING_ORDER,
            BT_BUILDINGS, BT_LEVEL,
            CT_CONTRACT, CT_PROGRESS, CT_DURATION, CT_COMPLETION, CT_ABORT,
            RxR, RxR_up, RxR_down, RxR_del, RxR_overtake, RxR_repeat,
            RESOURCES, RES_IMG,
            ICON_ARROW_DOWN, ICON_ARROW_UP, ICON_LOCK, ICON_UNLOCK,
            ICON_MAN_AT_WORK, ICON_REPEAT, ICON_DELETE,
            EXCL, NO_EXCL, SPRTR, ITEM_SPRTR, SETT_SPRTR, TIME_SEP,
            AT_END, NO_SETT, MS_OF_DAY, BUILD_PARAM,
    
            cleanup,
    
            // xpath + tree
            xpath, getFirstChildEl, getNextSiblingEl, getPreviousSiblingEl,
            paramValueFromHref, replaceUrlParam, removeMultipleBR,
    
            // time
            getMilliseconds, millisecondsToString, getHMSString, getServerTime,
            getNumberOfDays, extractTime, extractDate, getFinishTime,
    
            // formatting
            amountToString, amountToLesserString,
    
            // page detection
            isModernStyle, getListOfBuildings, getConstructionTable,
            getBuildingsList, getInnerTable,
            getBuildingTypeFromCell, getBuildingLevelFromCell,
            setCurrentLevels, getAmountFromNode, readSupplies,
            getGameVersion, compareGameVersion, isPremiumAccount, getVillageID,
            getBuildMainLink,
    
            // i18n
            Caption,
            getTextPremiumAccount,
    
            // render helpers
            createConstructionTableEl,
            thereIsSomethingToUpgrade,
            createPlusLink,
            addShowAllButton, addCancelAllButton, addBuildAllButton,
            renderListLinks, renderTabs, renderUCSArrows,
            renderConstructionTable,
    
            // STRUCTURE injection (from feature/module)
            setStructure,
            getStructure: () => STRUCTURE,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/message-center-pro.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/src/message-center-pro.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const BAR_ID = "msg_pro_bar";
        const SINGLE_BAR_ID = "msg_single_bar";
        const STYLE_ID = "seed-msgpro-css";
        const NAV_BTN_CLASS = "mc-nav-btn";
    
        // ── DOM helpers ────────────────────────────────────────────────
        function el(id) { return document.getElementById(id); }
    
        function findMessageForm() {
            const all = document.querySelectorAll("form");
            for (const f of all) {
                if (f.querySelector('input[name="mid[]"]')) return f;
            }
            return document.querySelector('form[name="kingsage"]') || all[0] || null;
        }
    
        function getRows() {
            const form = findMessageForm();
            return form ? form.querySelectorAll("tr") : [];
        }
    
        function getId(row) {
            return row.querySelector('input[name="mid[]"]')?.value;
        }
    
        // ── Type detection ─────────────────────────────────────────────
        const TYPE_MAP = [
            ["mail_unread", "unread"],
            ["mail_read", "mailRead"],
            ["mailRead", "mailRead"],
            ["dots/green", "green"],
            ["dots/yellow", "yellow"],
            ["dots/blue", "blue"],
            ["dots/red", "red"],
            ["trade", "trade"],
            ["support", "support"],
            ["misc", "misc"],
        ];
    
        function detectType(row) {
            const imgs = row.querySelectorAll("img");
            for (const img of imgs) {
                const src = img.getAttribute("src") || "";
                for (const [key, type] of TYPE_MAP) {
                    if (src.includes(key)) return type;
                }
            }
            return "other";
        }
    
        // ── Checkbox sync ──────────────────────────────────────────────
        function getCheckbox(row) {
            return row.querySelector('input[name="mid[]"]');
        }
    
        function setCheckbox(row, checked) {
            const cb = getCheckbox(row);
            if (cb) cb.checked = !!checked;
        }
    
        function applyCheckboxes(selectedSet) {
            getRows().forEach((row) => {
                const id = getId(row);
                if (!id) return;
                setCheckbox(row, selectedSet.has(id));
            });
        }
    
        function checkCheckboxForIds(ids) {
            document.querySelectorAll('input[name="mid[]"]').forEach((cb) => {
                cb.checked = ids.includes(cb.value);
            });
        }
    
        // ── UI construction ────────────────────────────────────────────
        function createRow(buttons) {
            const row = document.createElement("div");
            row.className = "mc-row";
            buttons.forEach(([text, fn, theme]) => {
                const b = document.createElement("button");
                b.className = "mc-btn";
                b.textContent = text;
                b.onclick = fn;
                if (theme) b.classList.add(`mc-${theme}`);
                if (theme === "danger") b.classList.add("mc-danger");
                row.appendChild(b);
            });
            return row;
        }
    
        /**
         * Mount the bulk-action toolbar (only when the message list form exists).
         *
         * @param {Object} handlers - {
         *   onSelectByType, onSelectAll, onClearSelection, onBulkDelete
         * }
         * @returns {HTMLElement|null}
         */
        function mountBulkBar(handlers) {
            const form = findMessageForm();
            if (!form) return null;
            if (el(BAR_ID)) return el(BAR_ID);
    
            const ROW_COLORS = [
                ["🟢 Green", () => handlers.onSelectByType("green"), "green"],
                ["🟡 Yellow", () => handlers.onSelectByType("yellow"), "yellow"],
                ["🔵 Blue", () => handlers.onSelectByType("blue"), "blue"],
                ["🔴 Red", () => handlers.onSelectByType("red"), "red"],
            ];
            const ROW_TYPES = [
                ["⚠️ Warning", () => handlers.onSelectByType("misc"), "orange"],
                ["📨 Read", () => handlers.onSelectByType("mailRead"), "purple"],
                ["💰 Trade", () => handlers.onSelectByType("trade"), "gold"],
                ["⚔ Support", () => handlers.onSelectByType("support"), "gray"],
            ];
            const ROW_ACTIONS = [
                ["📥 All", () => handlers.onSelectAll(), "all"],
                ["🧹 Clear", () => handlers.onClearSelection(), "clear"],
                ["💀 DELETE", () => handlers.onBulkDelete(), "danger"],
            ];
    
            const bar = document.createElement("div");
            bar.id = BAR_ID;
            bar.appendChild(createRow(ROW_COLORS));
            bar.appendChild(createRow(ROW_TYPES));
            bar.appendChild(createRow(ROW_ACTIONS));
            form.parentNode.insertBefore(bar, form);
    
            return bar;
        }
    
        /**
         * Mount the single-message toolbar (only on message detail view).
         *
         * @param {Object} handlers - { onSingleDelete }
         * @returns {HTMLElement|null}
         */
        function mountSingleBar(handlers) {
            const deleteLink = document.querySelector(
                'div.smallButton a[href*="delete=1"], div.smallButton a[href*="delete="]'
            );
            if (!deleteLink) return null;
            if (el(SINGLE_BAR_ID)) return el(SINGLE_BAR_ID);
    
            const deleteWrapper = deleteLink.closest("div.smallButton");
            if (!deleteWrapper) return null;
            const actionRow = deleteWrapper.parentNode;
            if (!actionRow) return null;
    
            const bar = document.createElement("div");
            bar.id = SINGLE_BAR_ID;
            bar.appendChild(createRow([
                ["🗑️ Delete msg", () => handlers.onSingleDelete(), "danger"],
            ]));
            actionRow.parentNode.insertBefore(bar, actionRow);
            return bar;
        }
    
        /**
         * Add Previous / Next navigation buttons to the message detail view.
         * Idempotent.
         */
        function addNavigationButtons() {
            const params = new URLSearchParams(location.search);
            if (params.get("s") !== "messages") return;
            if (document.querySelector("." + NAV_BTN_CLASS)) return;
    
            const leftImg = document.querySelector('td.left img[src*="arrow_left"]');
            const rightImg = document.querySelector('td.right img[src*="arrow_right"]');
            if (!rightImg) return;
    
            const rightTd = rightImg.closest("td.right");
            const rightLink = rightTd ? rightTd.querySelector("a[href]") : null;
            const nextHref = rightLink ? rightLink.getAttribute("href") : null;
    
            let prevHref = null;
            if (leftImg) {
                const leftTd = leftImg.closest("td.left");
                const leftLink = leftTd ? leftTd.querySelector("a[href]") : null;
                prevHref = leftLink ? leftLink.getAttribute("href") : null;
            }
    
            const predatBtn = document.querySelector('div.smallButton a[href*="forward_report"]');
            if (!predatBtn) return;
            const buttonRow = predatBtn.closest("div.smallButton").parentNode;
            if (!buttonRow) return;
    
            const saveBtn = document.getElementById("seed-spy-save-btn")?.closest("div.smallButton");
    
            function makeNavButton(label, href) {
                const container = document.createElement("div");
                container.className = "smallButton " + NAV_BTN_CLASS;
                const a = document.createElement("a");
                a.href = href || "#";
                a.style.cursor = href ? "pointer" : "default";
                const span = document.createElement("span");
                span.textContent = label;
                a.appendChild(span);
                container.appendChild(a);
                if (!href) {
                    a.classList.add("mc-nav-disabled");
                    a.addEventListener("click", (e) => e.preventDefault());
                }
                return container;
            }
    
            const prevBtn = makeNavButton("◀ Previous", prevHref);
            predatBtn.closest("div.smallButton").before(prevBtn);
    
            const nextBtn = makeNavButton("Next ▶", nextHref);
            if (saveBtn) saveBtn.after(nextBtn);
            else buttonRow.appendChild(nextBtn);
        }
    
        // ── Delete ─────────────────────────────────────────────────────
        function clickDeleteInForm() {
            const form = findMessageForm();
            if (!form) return false;
            const btn = form.querySelector('input[name="delete"]');
            if (!btn) return false;
            btn.click();
            return true;
        }
    
        function clickSingleDelete() {
            const deleteLink = document.querySelector(
                'div.smallButton a[href*="delete=1"], div.smallButton a[href*="delete="]'
            );
            if (!deleteLink) return false;
            deleteLink.click();
            return true;
        }
    
        // ── Cleanup ────────────────────────────────────────────────────
        function cleanup() {
            el(BAR_ID)?.remove();
            el(SINGLE_BAR_ID)?.remove();
            document.querySelectorAll("." + NAV_BTN_CLASS).forEach((el) => el.remove());
            el(STYLE_ID)?.remove();
        }
    
        // ── Exports ────────────────────────────────────────────────────
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.messageCenterPro = {
            // DOM
            findMessageForm,
            getRows,
            getId,
            getCheckbox,
            setCheckbox,
            applyCheckboxes,
            checkCheckboxForIds,
    
            // type detection
            detectType,
    
            // UI
            mountBulkBar,
            mountSingleBar,
            addNavigationButtons,
    
            // delete
            clickDeleteInForm,
            clickSingleDelete,
    
            // lifecycle
            cleanup,
        };
    })();
// ═══════════════════════════════════════════════════════════
// packages/adapter-kingsage/src/arrival-time.js
// ═══════════════════════════════════════════════════════════

    // packages/adapter-kingsage/src/arrival-time.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const ATTR_DONE = "data-act-done";
        const ATTR_ORIG = "data-act-orig";
    
        // ── Row detection ─────────────────────────────────────────────
        function findArrivalCell(row) {
            const tds = row.querySelectorAll("td");
            if (tds.length < 5) return null;
    
            const cmdLink = row.querySelector('a[href*="s=info_command"]');
            if (!cmdLink) return null;
    
            const dateTimeRegex =
                /(today|tomorrow|dnes|zítra|dne\s+\d{1,2}\.\d{1,2}\.|on\s+\d{1,2}\/\d{1,2}(\/\d{2,4})?)\s+(at|v)\s+\d{1,2}:\d{2}(\s+(O'Clock|hodin))?/i;
    
            for (const td of tds) {
                if (dateTimeRegex.test(td.textContent)) return td;
            }
            return null;
        }
    
        function extractCommandId(row) {
            const cmdLink = row.querySelector('a[href*="s=info_command"]');
            if (!cmdLink) return null;
            const m = cmdLink.href.match(/[?&]id=(\d+)/);
            return m ? m[1] : null;
        }
    
        /**
         * Enumerate rows that have not been processed yet.
         * Marks them with ATTR_DONE = "pending" and saves original text.
         * Returns an array of { cmdId, url, cell, row }.
         */
        function collectPendingRows(alreadyQueued) {
            const out = [];
            const tables = document.querySelectorAll("table.borderlist");
    
            for (const table of tables) {
                for (const tr of table.querySelectorAll("tr")) {
                    if (tr.hasAttribute(ATTR_DONE)) continue;
                    if (tr.querySelectorAll("td").length < 5) continue;
    
                    const cell = findArrivalCell(tr);
                    if (!cell) continue;
    
                    const cmdId = extractCommandId(tr);
                    if (!cmdId) continue;
                    if (alreadyQueued.has(cmdId)) continue;
    
                    const cmdLink = tr.querySelector('a[href*="s=info_command"]');
                    const url = cmdLink.href;
    
                    tr.setAttribute(ATTR_DONE, "pending");
                    cell.setAttribute(ATTR_ORIG, cell.textContent.trim());
                    cell.style.opacity = "0.5";
    
                    out.push({ cmdId, url, cell, row: tr });
                }
            }
            return out;
        }
    
        // ── Fetch ─────────────────────────────────────────────────────
        async function fetchCommandHtml(url) {
            const res = await fetch(url, { credentials: "include" });
            if (!res.ok) throw new Error("HTTP " + res.status);
            return await res.text();
        }
    
        // ── Parse the fetched HTML ────────────────────────────────────
        /**
         * Extract a displayable arrival string from a command detail page.
         * Returns a string like "24.5.2025 14:23:07", "14:23:07", or null.
         */
        function parseArrivalFromHtml(html) {
            let arrivalText = null;
    
            // 1) Look for the "Příjezd:" / "Arrival:" row
            const labelRegex =
                /<td[^>]*>(Příjezd|Arrival)[^<]*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i;
            const labelMatch = html.match(labelRegex);
            if (labelMatch) {
                arrivalText = labelMatch[2].replace(/<[^>]+>/g, "").trim();
            }
    
            // 2) Fallback: anchored regex over the whole HTML
            if (!arrivalText) {
                const anchoredRegex =
                    /(?:dnes|zítra|dne\s+\d{1,2}\.\d{1,2}\.|today|tomorrow|on\s+\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\s+(?:at\s+|v\s+)?(\d{1,2}:\d{2}:\d{2})(?:\s+(?:O'Clock|hodin))?/i;
                const m = html.match(anchoredRegex);
                if (m) arrivalText = m[0];
            }
    
            // Safety: reject absurdly long matches
            if (arrivalText && arrivalText.length > 100) {
                Core.SEED.warn("[ArrivalTime] arrivalText too long, ignoring");
                arrivalText = null;
            }
    
            if (!arrivalText) return null;
    
            // Extract time with seconds and optional date
            const timeMatch = arrivalText.match(/(\d{1,2}:\d{2}:\d{2})/);
            const dateMatch = arrivalText.match(
                /(?:dne\s+|on\s+)?(\d{1,2}\.\d{1,2}\.\d{4}|\d{1,2}\.\d{1,2}\.|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/i,
            );
    
            if (timeMatch) {
                const [h, m, s] = timeMatch[1].split(":");
                const formattedTime =
                    String(parseInt(h, 10)).padStart(2, "0") + ":" + m + ":" + s;
    
                if (dateMatch && dateMatch[1]) {
                    let dateStr = dateMatch[1]
                        .replace(/\//g, ".")
                        .replace(/\.\s*$/, "")
                        .trim();
                    if (!dateStr.endsWith(".")) dateStr += ".";
                    return dateStr + " " + formattedTime;
                }
                return formattedTime;
            }
    
            return arrivalText;
        }
    
        // ── Apply result / restore ────────────────────────────────────
        function setCellSuccess(cell, row, displayText) {
            cell.textContent = displayText;
            cell.style.opacity = "";
            cell.style.fontFamily = "monospace";
            cell.title = cell.getAttribute(ATTR_ORIG) || "";
            row.setAttribute(ATTR_DONE, "done");
        }
    
        function setCellFailure(cell, row) {
            cell.textContent = cell.getAttribute(ATTR_ORIG) || cell.textContent;
            cell.style.opacity = "";
            row.setAttribute(ATTR_DONE, "failed");
        }
    
        function restoreOriginals() {
            document.querySelectorAll("[" + ATTR_ORIG + "]").forEach((cell) => {
                cell.textContent = cell.getAttribute(ATTR_ORIG);
                cell.removeAttribute(ATTR_ORIG);
                cell.style.fontFamily = "";
                cell.style.opacity = "";
                cell.title = "";
            });
            document.querySelectorAll("[" + ATTR_DONE + "]").forEach((tr) => {
                tr.removeAttribute(ATTR_DONE);
            });
        }
    
        // ── Cleanup ───────────────────────────────────────────────────
        function cleanup() {
            restoreOriginals();
        }
    
        // ── Exports ───────────────────────────────────────────────────
        Core.Adapter = Core.Adapter || {};
        Core.Adapter.KingAge = Core.Adapter.KingAge || {};
        Core.Adapter.KingAge.arrivalTime = {
            ATTR_DONE,
            ATTR_ORIG,
    
            // row discovery
            collectPendingRows,
            findArrivalCell,
            extractCommandId,
    
            // fetch + parse
            fetchCommandHtml,
            parseArrivalFromHtml,
    
            // result application
            setCellSuccess,
            setCellFailure,
            restoreOriginals,
    
            // lifecycle
            cleanup,
        };
    })();
    // ════════════════════════════════════════════════════════════
    // §features
    // ════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// packages/features/market-presets/domain.js
// ═══════════════════════════════════════════════════════════

    // packages/features/market-presets/domain.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const RAW_KEY = "market_custom_presets_v2";
    
        const DEFAULT_PRESETS = Object.freeze([
            { id: "reset", label: "Reset", isAll: false, enabled: true, stone: 0, wood: 0, ore: 0 },
            { id: "all", label: "All", isAll: true, enabled: true, stone: 0, wood: 0, ore: 0 },
            { id: "1k", label: "1K", isAll: false, enabled: true, stone: 1000, wood: 1000, ore: 1000 },
            { id: "5k", label: "5K", isAll: false, enabled: true, stone: 5000, wood: 5000, ore: 5000 },
            { id: "10k", label: "10K", isAll: false, enabled: true, stone: 10000, wood: 10000, ore: 10000 },
            { id: "50k", label: "50K", isAll: false, enabled: true, stone: 50000, wood: 50000, ore: 50000 },
            { id: "100k", label: "100K", isAll: false, enabled: true, stone: 100000, wood: 100000, ore: 100000 },
            { id: "200k", label: "200K", isAll: false, enabled: true, stone: 200000, wood: 200000, ore: 200000 },
        ]);
    
        const DEFAULT_PRESET_ID = "1k";
    
        function cloneDefaults() {
            return DEFAULT_PRESETS.map(p => ({ ...p }));
        }
    
        function normalize(arr) {
            if (!Array.isArray(arr)) return cloneDefaults();
            if (arr.length === 0) return cloneDefaults();
    
            let out = arr.slice();
            if (!out.some(p => p.id === "reset")) {
                out.unshift({ id: "reset", label: "Reset", isAll: false, enabled: true, stone: 0, wood: 0, ore: 0 });
            }
            return out;
        }
    
        /**
         * Create a domain instance.
         *
         * @param {Object} deps
         * @param {Object} deps.kv  - Storage-like interface (getItem/setItem) — will be
         *                            a plain KV adapter, not SEED's namespaced Storage.
         * @param {Function} deps.emit - callback to signal "presets changed"
         */
        function createMarketPresetsDomain({ kv, emit }) {
            function load() {
                try {
                    const raw = kv.getItem(RAW_KEY);
                    if (!raw) return cloneDefaults();
                    let parsed = JSON.parse(raw);
                    if (typeof parsed === "string") parsed = JSON.parse(parsed);
                    const arr = Array.isArray(parsed) ? parsed : Object.values(parsed || {});
                    return normalize(arr);
                } catch (e) {
                    Core.SEED.warn("[MarketPresets] load failed:", e);
                    return cloneDefaults();
                }
            }
    
            function save(data) {
                try {
                    kv.setItem(RAW_KEY, JSON.stringify(data));
                } catch (e) {
                    Core.SEED.warn("[MarketPresets] save failed:", e);
                }
                if (typeof emit === "function") emit();
            }
    
            return {
                RAW_KEY,
                DEFAULT_PRESET_ID,
    
                load,
                save,
    
                /** Return preset by id, with fallbacks. */
                find(id) {
                    const list = load();
                    return list.find(p => p.id === id)
                        || list.find(p => p.id === DEFAULT_PRESET_ID)
                        || list.find(p => !p.isAll)
                        || null;
                },
    
                /** Return enabled presets only (for the in-game button bar). */
                enabled() {
                    return load().filter(p => p.enabled !== false);
                },
    
                /** Mutate-in-place helper: apply a change, save, emit. */
                update(id, patch) {
                    const list = load();
                    const idx = list.findIndex(p => p.id === id);
                    if (idx < 0) return false;
                    list[idx] = { ...list[idx], ...patch };
                    save(list);
                    return true;
                },
    
                toggle(id) {
                    const list = load();
                    const idx = list.findIndex(p => p.id === id);
                    if (idx < 0) return false;
                    list[idx].enabled = !list[idx].enabled;
                    save(list);
                    return true;
                },
    
                remove(id) {
                    const list = load();
                    const idx = list.findIndex(p => p.id === id);
                    if (idx < 0) return false;
                    list.splice(idx, 1);
                    save(list);
                    return true;
                },
    
                add(preset) {
                    const list = load();
                    list.push(preset);
                    save(list);
                    return preset;
                },
    
                newId() {
                    return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
                },
            };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createMarketPresetsDomain = createMarketPresetsDomain;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/market-presets/editor.js
// ═══════════════════════════════════════════════════════════

    // packages/features/market-presets/editor.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        /**
         * Render the preset editor into a container element.
         *
         * @param {HTMLElement} container - the panel body (already created by BookShell)
         * @param {Object} deps
         * @param {Object} deps.domain   - from createMarketPresetsDomain
         * @param {Object} deps.css      - CSS class names (see below)
         */
        function renderEditor(container, { domain, css }) {
            const K = css || {
                page: "mp-page",
                scroll: "mp-scroll",
                card: "mp-card",
                cardDisabled: "mp-disabled",
                seal: "mp-seal",
                sealOn: "on",
                name: "mp-name",
                resGroup: "mp-res-group",
                resWrap: "mp-res-wrap",
                resLabel: "mp-res-lbl",
                resInput: "mp-res-inp",
                allLabel: "mp-all-lbl",
                del: "mp-del",
                addBtn: "mp-add-btn",
                footerNote: "mp-footer-note",
            };
    
            const scroll = document.createElement("div");
            scroll.className = K.scroll;
    
            function buildCard(preset) {
                const ref = { id: preset.id };
                const card = document.createElement("div");
                const findIdx = (data) => data.findIndex(p => p.id === ref.id);
    
                card.className = K.card + (preset.enabled ? "" : " " + K.cardDisabled);
    
                // Seal (enable/disable toggle)
                const seal = document.createElement("div");
                seal.className = K.seal + (preset.enabled ? " " + K.sealOn : "");
                seal.textContent = preset.enabled ? "✦" : "·";
                seal.title = preset.enabled ? "Disable" : "Enable";
                seal.addEventListener("click", () => {
                    domain.toggle(ref.id);
                    const list = domain.load();
                    const idx = findIdx(list);
                    if (idx < 0) return;
                    const on = list[idx].enabled;
                    card.className = K.card + (on ? "" : " " + K.cardDisabled);
                    seal.className = K.seal + (on ? " " + K.sealOn : "");
                    seal.textContent = on ? "✦" : "·";
                    seal.title = on ? "Disable" : "Enable";
                });
    
                // Name input
                const nameInp = document.createElement("input");
                nameInp.type = "text";
                nameInp.className = K.name;
                nameInp.value = preset.label || "";
                nameInp.maxLength = 8;
                nameInp.addEventListener("input", () => {
                    domain.update(ref.id, { label: nameInp.value });
                });
    
                card.appendChild(seal);
                card.appendChild(nameInp);
    
                // Resource inputs OR "sends all" label
                if (preset.isAll) {
                    const lbl = document.createElement("div");
                    lbl.className = K.allLabel;
                    lbl.textContent = "Sends all resources (up to donkey capacity)";
                    card.appendChild(lbl);
                } else {
                    const resGroup = document.createElement("div");
                    resGroup.className = K.resGroup;
    
                    [
                        { key: "stone", label: "Stone" },
                        { key: "wood", label: "Wood" },
                        { key: "ore", label: "Ore" },
                    ].forEach(res => {
                        const w = document.createElement("div");
                        w.className = K.resWrap;
                        w.dataset.res = res.key;
    
                        const lbl = document.createElement("div");
                        lbl.className = K.resLabel;
                        lbl.textContent = res.label;
    
                        const inp = document.createElement("input");
                        inp.type = "number";
                        inp.className = K.resInput;
    
                        inp.min = "0";
                        inp.max = "9999999";
                        inp.value = preset[res.key] ?? 0;
                        inp.addEventListener("input", () => {
                            const v = parseInt(inp.value) || 0;
                            domain.update(ref.id, { [res.key]: v });
                        });
    
                        w.appendChild(lbl);
                        w.appendChild(inp);
                        resGroup.appendChild(w);
                    });
    
                    card.appendChild(resGroup);
                }
    
                // Delete button
                const del = document.createElement("div");
                del.className = K.del;
                del.textContent = "✕";
                del.title = "Remove preset";
                del.addEventListener("click", () => {
                    domain.remove(ref.id);
                    card.remove();
                });
                card.appendChild(del);
    
                return card;
            }
    
            domain.load().forEach(preset => scroll.appendChild(buildCard(preset)));
    
            // Add-new button
            const addBtn = document.createElement("div");
            addBtn.className = K.addBtn;
            addBtn.innerHTML = `<span style="font-size:14px;line-height:1;">＋</span> Add Preset`;
            addBtn.addEventListener("click", () => {
                const newPreset = {
                    id: domain.newId(),
                    label: "New",
                    isAll: false,
                    enabled: true,
                    stone: 10000,
                    wood: 10000,
                    ore: 10000,
                };
                domain.add(newPreset);
                const newCard = buildCard(newPreset);
                scroll.insertBefore(newCard, addBtn);
                newCard.querySelector("." + K.name)?.focus();
                setTimeout(() => { scroll.scrollTop = scroll.scrollHeight; }, 50);
            });
    
            scroll.appendChild(addBtn);
            container.appendChild(scroll);
    
            const note = document.createElement("div");
            note.className = K.footerNote;
            note.textContent = "Each preset appears as a button on the Market page.";
            container.appendChild(note);
        }
    
        Core.Features = Core.Features || {};
        Core.Features.renderMarketPresetsEditor = renderEditor;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/market-presets/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/market-presets/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        function createMarketPresetsFeature({ adapter, kv }) {
            const domain = Core.Features.createMarketPresetsDomain({
                kv,
                emit: () => {
                    // On any domain change, rebuild the button bar (if mounted).
                    rebuildBar();
                    // Fire a DOM event so listeners in main.js (e.g. cross-module) can react.
                    window.dispatchEvent(new CustomEvent("seed-market-presets-changed"));
                },
            });
    
            let unmountBar = null;
            let unmountSettlement = null;
            let started = false;
    
            function applyPreset(id) {
                const p = domain.find(id);
                if (!p) return;
    
                let s, w, o;
                if (p.isAll) {
                    [s, w, o] = adapter.getAvailableResources();
                    if (!s && !w && !o) {
                        const cap = adapter.getDonkeyCapacity();
                        if (cap > 0) {
                            const each = Math.floor(cap / 3);
                            s = each; w = each; o = cap - each - each;
                        }
                    }
                } else {
                    s = p.stone || 0;
                    w = p.wood || 0;
                    o = p.ore || 0;
                }
    
                const [S, W, O] = adapter.showAllResources(s, w, o);
                adapter.applyResources(S, W, O);
                adapter.highlightActivePreset(p.id);
    
                // Adapter-local preference: remember this as last applied.
                try { kv.setItem("marketPresets.lastPresetId", p.id); } catch { }
            }
    
            function rebuildBar() {
                if (!unmountBar) return;
                unmountBar();
                unmountBar = adapter.mountButtonBar(domain.enabled(), applyPreset);
            }
    
            function tick() {
                if (started) return;
                started = true;
    
                const presets = domain.enabled();
                unmountBar = adapter.mountButtonBar(presets, applyPreset);
    
                if (typeof adapter.wireSettlementDropdown === "function") {
                    unmountSettlement = adapter.wireSettlementDropdown() || (() => { });
                }
    
                // If inputs are empty, apply last preset.
                const inputs = adapter.findSendInputs();
                if (inputs.length === 3) {
                    let lastPreset = "1k";
                    try { lastPreset = kv.getItem("marketPresets.lastPresetId") || "1k"; } catch { }
                    const allEmpty = inputs.every(i => !parseInt(String(i.value || "0"), 10));
                    if (allEmpty) {
                        setTimeout(() => applyPreset(lastPreset), 150);
                        setTimeout(() => applyPreset(lastPreset), 900);
                    }
                }
            }
    
            function destroy() {
                if (unmountBar) { try { unmountBar(); } catch { } unmountBar = null; }
                if (unmountSettlement) { try { unmountSettlement(); } catch { } unmountSettlement = null; }
                started = false;
            }
    
            return { tick, destroy, domain };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createMarketPresetsFeature = createMarketPresetsFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/research-all/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/research-all/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        /**
         * Research-All feature.
         *
         * @param {Object} deps
         * @param {Object} deps.adapter - KingAge barracks adapter
         *        ({ detectStyle, getLinks, mountButton, unmountButton })
         */
        function createResearchAllFeature({ adapter }) {
            let mounted = false;
            let running = false;
    
            async function handleClick(btn) {
                if (running) return;
    
                const links = adapter.getLinks();
                if (!links.length) {
                    adapter.setButtonState(btn, "done");
                    return;
                }
    
                if (!confirm(`Queue ${links.length} research item(s)?`)) return;
    
                running = true;
                adapter.setButtonState(btn, "running", 0, links.length);
    
                let done = 0;
                for (const href of links) {
                    try {
                        await fetch(href, { method: "GET", credentials: "same-origin" });
                    } catch {
                        /* keep going; some items fail harmlessly */
                    }
                    done++;
                    adapter.setButtonState(btn, "running", done, links.length);
                }
    
                running = false;
                adapter.setButtonState(btn, done === links.length ? "done" : "partial", done, links.length);
                setTimeout(() => location.reload(), 1000);
            }
    
            function tick() {
                if (mounted) return;
                const ok = adapter.mountButton(handleClick);
                mounted = ok;
            }
    
            function destroy() {
                adapter.unmountButton();
                mounted = false;
                running = false;
            }
    
            return { tick, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createResearchAllFeature = createResearchAllFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/market-accept-total/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/market-accept-total/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        /**
         * Market Accept Totals feature.
         *
         * @param {Object} deps
         * @param {Object} deps.adapter - KingAge market-accept adapter
         *        ({ augmentTables, cleanup })
         */
        function createMarketAcceptTotalFeature({ adapter }) {
            let started = false;
    
            function tick() {
                if (started) return;
                started = true;
                adapter.augmentTables();
            }
    
            function destroy() {
                adapter.cleanup();
                started = false;
            }
    
            return { tick, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createMarketAcceptTotalFeature = createMarketAcceptTotalFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/resource-warning/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/resource-warning/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        function createResourceWarningFeature({ adapter }) {
            let started = false;
    
            function tick() {
                if (started) return;
                started = true;
                adapter.highlight();
            }
    
            function destroy() {
                adapter.cleanup();
                started = false;
            }
    
            return { tick, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createResourceWarningFeature = createResourceWarningFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/default-tab/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/default-tab/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        function createDefaultTabFeature({ adapter }) {
            let started = false;
    
            function tick() {
                adapter.fixLinks();
                if (started) return;
                started = true;
                adapter.startObserver();
            }
    
            function destroy() {
                adapter.stopObserver();
                adapter.restoreLinks();
                started = false;
            }
    
            return { tick, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createDefaultTabFeature = createDefaultTabFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/quick-notes/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/quick-notes/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        /**
         * Quick Notes — two-adapter feature.
         *
         * - info_village: villageAdapter renders the note box
         * - map:           mapAdapter renders note chips
         *
         * Storage keys:
         *   seed_note_village_<vid>  — per-village note
         *   seed_note_player_<pid>   — per-player note (shared across all their villages)
         */
        function createQuickNotesFeature({ villageAdapter, mapAdapter, storage }) {
            let unmountVillage = null;
            let unmountMap = null;
    
            // ── Storage helpers ────────────────────────────────────────
            const vKey = (vid) => `seed_note_village_${vid}`;
            const pKey = (pid) => `seed_note_player_${pid}`;
    
            const getVillageNote = (vid) => storage.get(vKey(vid), "") || "";
            const getPlayerNote = (pid) => storage.get(pKey(pid), "") || "";
    
            function saveVillageNote(vid, val) {
                if (val) storage.set(vKey(vid), val);
                else storage.del(vKey(vid));
            }
    
            function savePlayerNote(pid, val) {
                if (val) storage.set(pKey(pid), val);
                else storage.del(pKey(pid));
            }
    
            // ── Teardown helpers ───────────────────────────────────────
            function teardownVillage() {
                if (unmountVillage) {
                    try { unmountVillage(); } catch { }
                    unmountVillage = null;
                }
            }
    
            function teardownMap() {
                if (unmountMap) {
                    try { unmountMap(); } catch { }
                    unmountMap = null;
                }
            }
    
            // ── Page handlers ──────────────────────────────────────────
            function runVillage() {
                const ctx = villageAdapter.extractContext();
                if (!ctx) return; // DOM not ready — router will re-tick
    
                // Already mounted? skip
                if (unmountVillage) return;
    
                unmountVillage = villageAdapter.mount(ctx, {
                    villageNote: getVillageNote(ctx.villageId),
                    playerNote: ctx.playerId ? getPlayerNote(ctx.playerId) : "",
                    onSaveVillage: saveVillageNote,
                    onSavePlayer: savePlayerNote,
                });
            }
    
            function runMap() {
                // Map tiles are re-rendered by the game; safest to remount
                // on every tick.
                teardownMap();
                unmountMap = mapAdapter.mount(getVillageNote);
            }
    
            // ── Public API ─────────────────────────────────────────────
            function tick(ctx) {
                // Tear down whatever was mounted for a *different* page.
                if (ctx.s !== "info_village") teardownVillage();
                if (ctx.s !== "map") teardownMap();
    
                if (ctx.s === "info_village") return runVillage();
                if (ctx.s === "map") return runMap();
            }
    
            function destroy() {
                teardownVillage();
                teardownMap();
                villageAdapter.cleanup();
                mapAdapter.cleanup();
            }
    
            return { tick, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createQuickNotesFeature = createQuickNotesFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/group-membership/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/group-membership/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        /**
         * Group Membership — single-adapter feature.
         *
         * Replaces the group-membership popup link on the Settlement view with
         * inline checkboxes that save via POST the moment they change.
         */
        function createGroupMembershipFeature({ adapter }) {
            let unmount = null;
    
            // Prevent duplicate parallel fetches during the same render window.
            let fetchInFlight = false;
            let lastVillageId = null;
    
            // ── Save ───────────────────────────────────────────────────
            async function save(villageId, checkedIds) {
                const h = adapter.getSessionToken();
                const params = new URLSearchParams();
                if (h) params.set("h", h);
                for (const id of checkedIds) params.append("vg[]", id);
    
                try {
                    await fetch(adapter.saveUrl(villageId), {
                        method: "POST",
                        credentials: "same-origin",
                        headers: {
                            "Content-Type": "application/x-www-form-urlencoded",
                        },
                        body: params.toString(),
                    });
                    adapter.flashSaved();
                } catch {
                    /* silently ignore — user can retry by toggling again */
                }
            }
    
            // ── Tick ───────────────────────────────────────────────────
            function tick(ctx) {
                const villageId = adapter.getVillageId();
                if (!villageId) return;
    
                // Already mounted for this village? Nothing to do.
                if (adapter.isMounted()) return;
    
                // Already tried this village? Don't retry on every DOM mutation.
                if (lastVillageId === villageId) return;
    
                // Guard against overlapping fetches.
                if (fetchInFlight) return;
    
                const anchor = adapter.findAnchor();
                if (!anchor) return;
    
                fetchInFlight = true;
                lastVillageId = villageId;
    
                const url = adapter.popupUrl(villageId);
    
                fetch(url, { credentials: "same-origin" })
                    .then((r) => r.text())
                    .then((html) => {
                        const groups = adapter.parseGroups(html);
                        if (!groups.length) return;
    
                        // Re-check: the DOM may have changed while we fetched.
                        if (adapter.isMounted()) return;
    
                        unmount = adapter.mount(
                            anchor,
                            groups,
                            (checkedIds) => save(villageId, checkedIds),
                        );
                    })
                    .catch(() => {
                        // Silent failure — router may retry on next tick if we
                        // reset lastVillageId. For now we keep the guard so we
                        // don't hammer the server.
                    })
                    .finally(() => {
                        fetchInFlight = false;
                    });
            }
    
            // ── Destroy ────────────────────────────────────────────────
            function destroy() {
                if (unmount) {
                    try { unmount(); } catch { }
                    unmount = null;
                }
                adapter.cleanup();
                fetchInFlight = false;
                lastVillageId = null;
            }
    
            return { tick, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createGroupMembershipFeature = createGroupMembershipFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/forum-village-fix/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/forum-village-fix/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        /**
         * Forum Village Fix — single-adapter feature.
         *
         * On any forum page, rewrites `village=&…` links to embed the current
         * village ID. Remembers the last known village ID in Storage so it can
         * still work on forum pages where the game doesn't expose one directly.
         */
        function createForumVillageFixFeature({ adapter, storage }) {
            let currentVid = null;
    
            // ── Village ID resolution ──────────────────────────────────
            function resolveVillageId() {
                if (currentVid) return currentVid;
    
                const detected = adapter.detectCurrentVillageId();
                if (detected) {
                    currentVid = detected;
                    storage.set("lastVillageId", detected);
                    return currentVid;
                }
    
                const stored = storage.get("lastVillageId", null);
                if (stored) {
                    currentVid = stored;
                    return currentVid;
                }
    
                return null;
            }
    
            // ── Tick ───────────────────────────────────────────────────
            function tick(ctx) {
                const onForum = /(?:s=forum_|m=forum)/.test(ctx.search || location.search);
    
                if (!onForum) {
                    // Left the forum: tear the observer down but keep currentVid
                    // cached so we don't have to redetect when we come back.
                    adapter.stopObserver();
                    return;
                }
    
                const vid = resolveVillageId();
                if (!vid) return; // no village known yet — router will re-tick
    
                adapter.fixAll(vid);
                adapter.startObserver(resolveVillageId);
            }
    
            // ── Destroy ────────────────────────────────────────────────
            function destroy() {
                adapter.cleanup();
                currentVid = null;
            }
    
            return { tick, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createForumVillageFixFeature = createForumVillageFixFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/troop-points/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/troop-points/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const CACHE_KEY = "trooppointsCalc.cache";
        const CACHE_TTL_MS = 10 * 60 * 1000;
        const RATE_LIMIT_MS = 180;
    
        /**
         * Troop Points Calculation — single-adapter feature.
         *
         * - info_player : inject a "Trooppoints: N (x%)" row
         * - info_ally   : inject a button that scrapes all members and
         *                 renders their individual + total trooppoints
         *
         * Network calls go through SEED.fetchWithTimeout with an
         * AbortController, throttled by a Semaphore(6) and a
         * fixed inter-request delay.
         */
        function createTroopPointsFeature({ adapter, storage, fetchWithTimeout, semaphoreCls }) {
            let running = false;
            let cancelRequested = false;
            let abortController = null;
    
            const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    
            // ── Cache ──────────────────────────────────────────────────
            function cacheGet(key) {
                const cache = storage.get(CACHE_KEY, {}) || {};
                const entry = cache[key];
                if (!entry || !entry.ts) return null;
                if (Date.now() - entry.ts > CACHE_TTL_MS) return null;
                return entry;
            }
    
            function cacheSet(key, payload) {
                const cache = storage.get(CACHE_KEY, {}) || {};
                cache[key] = { ...payload, ts: Date.now() };
                storage.set(CACHE_KEY, cache);
            }
    
            // ── Network ────────────────────────────────────────────────
            async function postHtml(url, signal) {
                try {
                    const res = await fetchWithTimeout(url, {
                        method: "POST",
                        credentials: "include",
                        signal,
                    }, 15000);
                    if (!res.ok) return null;
                    return await res.text();
                } catch {
                    return null;
                }
            }
    
            async function fetchMember(memberUrl, signal) {
                let html = await postHtml(memberUrl, signal);
                if (!html && !cancelRequested) {
                    await sleep(250);
                    html = await postHtml(memberUrl, signal);
                }
                if (!html) return null;
                return adapter.parsePlayerProfile(html);
            }
    
            // ── Alliance run ───────────────────────────────────────────
            async function runAllianceScan(ctx, handles) {
                if (running) return;
    
                const allyKey = String(ctx.id || adapter.getAllianceName() || "ally").trim();
                const cached = cacheGet(allyKey);
                if (cached?.allyName && Array.isArray(cached?.data)) {
                    adapter.showAllianceData(cached.allyName, cached.data);
                    handles.remove();
                    return;
                }
    
                running = true;
                cancelRequested = false;
                abortController = new AbortController();
                const signal = abortController.signal;
    
                // Wire cancel button (rendered by setProgress)
                handles.setProgress(0, 0);
                handles.getCancelButton()?.addEventListener("click", () => {
                    cancelRequested = true;
                    abortController.abort();
                    handles.setCancelPending();
                }, { once: true });
    
                const membersPage = adapter.getAllianceMembersLink();
                if (!membersPage) {
                    running = false;
                    handles.remove();
                    return;
                }
    
                const membersHtml = await postHtml(membersPage, signal);
                if (!membersHtml) {
                    running = false;
                    handles.remove();
                    return;
                }
    
                const memberHrefs = adapter.parseMemberHrefs(membersHtml);
                const len = memberHrefs.length;
                if (!len) {
                    running = false;
                    handles.remove();
                    return;
                }
    
                const allyName = adapter.getAllianceName();
                const allyTroopPoints = [];
                const semaphore = new semaphoreCls(6);
                let completed = 0;
    
                handles.setProgress(0, len);
    
                const tasks = memberHrefs.map((url) =>
                    (async () => {
                        await semaphore.acquire();
                        try {
                            if (cancelRequested) return null;
                            const data = await fetchMember(url, signal);
                            completed++;
                            handles.setProgress(completed, len);
                            if (!cancelRequested) await sleep(RATE_LIMIT_MS);
                            return data;
                        } finally {
                            semaphore.release();
                        }
                    })()
                );
    
                const results = await Promise.all(tasks);
                for (const res of results) if (res) allyTroopPoints.push([res.name, res.score]);
    
                running = false;
                handles.remove();
    
                if (!cancelRequested) {
                    adapter.showAllianceData(allyName, allyTroopPoints);
                    cacheSet(allyKey, { allyName, data: allyTroopPoints });
                }
            }
    
            // ── Page handlers ──────────────────────────────────────────
            function runPlayerPage() {
                adapter.injectPlayerLine();
            }
    
            function runAllyPage(ctx) {
                const handles = adapter.injectAllianceLine();
                if (!handles) return;
                handles.setOnClick(() => runAllianceScan(ctx, handles));
            }
    
            // ── Tick ───────────────────────────────────────────────────
            function tick(ctx) {
                if (ctx.s === "info_player") return runPlayerPage();
                if (ctx.s === "info_ally") return runAllyPage(ctx);
            }
    
            // ── Destroy ────────────────────────────────────────────────
            function destroy() {
                if (abortController) {
                    try { abortController.abort(); } catch { }
                    abortController = null;
                }
                running = false;
                cancelRequested = false;
                adapter.cleanup();
            }
    
            return { tick, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createTroopPointsFeature = createTroopPointsFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/settlement-navigator/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/settlement-navigator/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const MODULE_ID = "settlementNavigator";
        const REFRESH_TTL_MS = 30 * 60 * 1000;
    
        /**
         * Settlement Navigator — single-adapter feature.
         *
         * Caches the player's village list (fetched from `info_player`),
         * sorts it (custom settlementOrder first, alphabetical fallback),
         * and drives the prev/next navigation bar.
         */
        function createSettlementNavigatorFeature({ adapter, storage, modules, fetchWithTimeout }) {
            let currentList = null;
            let fetching = false;
            let onVisibilityChange = null;
            let onPageShow = null;
            let started = false;
    
            // ── Display name (alias-aware) ─────────────────────────────
            function getDisplayName(vid) {
                const aliases = modules.getModuleData("localAliases", "aliases", {});
                return aliases[String(vid)] || vid;
            }
    
            // ── Village list cache ────────────────────────────────────
            function getVillageList() {
                if (Array.isArray(currentList)) return currentList;
                const raw = modules.getModuleData(MODULE_ID, "villages", null);
                currentList = Array.isArray(raw) ? raw : [];
                if (raw !== null && !Array.isArray(raw)) {
                    // self-heal corrupted cache
                    modules.setModuleData(MODULE_ID, "villages", []);
                }
                return currentList;
            }
    
            function saveVillageList(list) {
                currentList = Array.isArray(list) ? list : [];
                modules.setModuleData(MODULE_ID, "villages", currentList);
                modules.setModuleData(MODULE_ID, "fetchTs", Date.now());
            }
    
            function needsRefresh() {
                const list = getVillageList();
                if (!list.length) return true;
    
                const ts = modules.getModuleData(MODULE_ID, "fetchTs", 0);
                if (Date.now() - ts > REFRESH_TTL_MS) return true;
    
                const vid = adapter.getCurrentVid();
                if (vid && !list.some((v) => v.vid === vid)) return true;
    
                return false;
            }
    
            // ── Ordering ──────────────────────────────────────────────
            function getOrderedList() {
                const list = getVillageList();
    
                let order = storage.get("settlementOrder", []);
                if (typeof order === "string") {
                    try { order = JSON.parse(order); } catch { order = []; }
                }
    
                const byName = (a, b) => {
                    const na = getDisplayName(a.vid) || a.name || "";
                    const nb = getDisplayName(b.vid) || b.name || "";
                    return na.localeCompare(nb);
                };
    
                if (!Array.isArray(order) || order.length === 0) {
                    return [...list].sort(byName);
                }
    
                const posMap = new Map();
                order.forEach((vid, i) => posMap.set(String(vid), i));
    
                return [...list].sort((a, b) => {
                    const pa = posMap.has(String(a.vid)) ? posMap.get(String(a.vid)) : 99999;
                    const pb = posMap.has(String(b.vid)) ? posMap.get(String(b.vid)) : 99999;
                    if (pa !== pb) return pa - pb;
                    return byName(a, b);
                });
            }
    
            // ── Discovery ─────────────────────────────────────────────
            async function discoverVillages() {
                if (fetching) return;
                const vid = adapter.getCurrentVid();
                if (!vid) return;
    
                fetching = true;
                try {
                    const res = await fetchWithTimeout(
                        adapter.playerInfoUrl(vid),
                        { credentials: "include" },
                        15000,
                    );
                    if (!res.ok) throw new Error("HTTP " + res.status);
    
                    const html = await res.text();
                    const villages = adapter.parsePlayerVillagesFromHtml(html);
                    if (villages.length) saveVillageList(villages);
                } catch (err) {
                    Core.SEED.warn("[SettlementNav] discovery failed:", err);
                } finally {
                    fetching = false;
                }
            }
    
            // ── Render ────────────────────────────────────────────────
            function renderNavBar() {
                const vid = adapter.getCurrentVid();
                if (!vid) return;
    
                const ordered = getOrderedList();
                if (!ordered.length) return;
    
                const idx = ordered.findIndex((v) => v.vid === vid);
                if (idx === -1) return;
    
                const suffix = adapter.getPageParamsSuffix();
                const total = ordered.length;
    
                const prev = ordered[(idx - 1 + total) % total];
                const next = ordered[(idx + 1) % total];
    
                const prevHref = `?village=${prev.vid}${suffix}`;
                const nextHref = `?village=${next.vid}${suffix}`;
                const prevName = getDisplayName(prev.vid);
                const nextName = getDisplayName(next.vid);
    
                adapter.patchGameArrows(prevHref, nextHref);
                adapter.mountNavBar({
                    prevHref, prevName,
                    nextHref, nextName,
                    position: idx + 1,
                    total,
                });
            }
    
            // ── Lifecycle hooks ───────────────────────────────────────
            function wireLifecycle() {
                if (started) return;
                started = true;
    
                onVisibilityChange = () => {
                    if (!document.hidden) setTimeout(renderNavBar, 150);
                };
                onPageShow = (e) => {
                    if (e.persisted) renderNavBar();
                };
    
                document.addEventListener("visibilitychange", onVisibilityChange);
                window.addEventListener("pageshow", onPageShow);
            }
    
            function unwireLifecycle() {
                if (onVisibilityChange) {
                    document.removeEventListener("visibilitychange", onVisibilityChange);
                    onVisibilityChange = null;
                }
                if (onPageShow) {
                    window.removeEventListener("pageshow", onPageShow);
                    onPageShow = null;
                }
                started = false;
            }
    
            // ── Tick ──────────────────────────────────────────────────
            async function tick(ctx) {
                wireLifecycle();
    
                if (needsRefresh()) {
                    await discoverVillages();
                }
    
                renderNavBar();
            }
    
            // ── Destroy ───────────────────────────────────────────────
            function destroy() {
                unwireLifecycle();
                adapter.cleanup();
                currentList = null;
                fetching = false;
            }
    
            // ── Public ────────────────────────────────────────────────
            return { tick, destroy, refresh: renderNavBar };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createSettlementNavigatorFeature = createSettlementNavigatorFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/silent-spy-sender/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/silent-spy-sender/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const MIN_ATTACK_DELAY_MS = 700;
    
        /**
         * Silent Spy Sender — single-adapter feature.
         *
         * Owns: session token cache, target iteration, pause/resume/stop state,
         * GM_xmlhttpRequest round-trips, prefs storage, UI mounting.
         */
        function createSilentSpySenderFeature({ adapter, storage, gmXhr }) {
            const K = (suffix) => `silentSpySender.${suffix}`;
    
            // ── Prefs ──────────────────────────────────────────────────
            function loadBool(k, fallback = false) {
                const v = storage.get(K(k), null);
                return v === null ? fallback : !!v;
            }
            function saveBool(k, v) { storage.set(K(k), !!v); }
            function loadNum(k, fallback = 0) {
                const v = storage.get(K(k), null);
                return v === null ? fallback : parseInt(v, 10) || fallback;
            }
            function saveNum(k, v) { storage.set(K(k), Number(v)); }
    
            function isDebug() { return loadBool("debug", false); }
            function isFilterOn() { return loadNum("minPts", 500) > 0; }
            function getMinPts() { return loadNum("minPts", 500); }
    
            // ── Closed/open state ──────────────────────────────────────
            let _closed = false;
            function isClosed() { return _closed || loadBool("closed", false); }
            function markClosed() { _closed = true; saveBool("closed", true); }
            function markOpen() { _closed = false; saveBool("closed", false); }
    
            // ── Position ───────────────────────────────────────────────
            function loadPosition() {
                const saved = storage.get(K("position"), {}) || {};
                return { left: saved.left || "100px", top: saved.top || "100px" };
            }
            function savePosition(left, top) {
                storage.set(K("position"), { left, top });
            }
    
            // ── Run state ──────────────────────────────────────────────
            let isPaused = false;
            let shouldStop = false;
            let currentTargetIndex = 0;
            let targetsList = [];
            let pendingTimeout = null;
    
            // ── UI mount ───────────────────────────────────────────────
            function mountToolbox() {
                adapter.mountToolbox({
                    // prefs
                    loadNum,
                    saveNum,
                    loadBool,
                    saveBool,
                    loadPosition,
                    savePosition,
    
                    // button handlers
                    onClose: () => {
                        markClosed();
                        adapter.detachHover();
                        adapter.ensureToggle(() => openToolbox());
                    },
                    onStart: () => {
                        const btn = adapter.IDS.btnStart;
                        const el = document.getElementById(btn);
                        if (!el) return;
                        if (el.textContent === "Start Spying") sendSpies();
                        else if (el.textContent === "Resume") resumeSpying();
                    },
                    onPauseToggle: () => {
                        const pause = document.getElementById(adapter.IDS.btnPause);
                        if (!pause) return;
                        if (pause.textContent === "Pause") {
                            pauseSpying();
                            pause.textContent = "Resume";
                            const start = document.getElementById(adapter.IDS.btnStart);
                            if (start) start.textContent = "Stop";
                        } else {
                            resumeSpying();
                            pause.textContent = "Pause";
                        }
                    },
                    onStop: () => stopSpying(),
                });
    
                // attach hover with feature-side callbacks
                adapter.attachHover({
                    isDebug,
                    isFilterOn,
                    getMinPts,
                    onAccept: (coords, points) => {
                        if (isFilterOn()) {
                            adapter.updateStatus(`✅ Added ${coords} (${points} pts)`, false);
                            setTimeout(() => {
                                const el = document.getElementById(adapter.IDS.status);
                                if (el?.innerText.includes("Added")) adapter.updateStatus("Ready! 🕵️");
                            }, 1000);
                        }
                    },
                    onRejectLow: (coords, points, minPts) => {
                        adapter.updateStatus(`⛔ Ignored ${coords} (${points} pts < ${minPts})`, true);
                        setTimeout(() => {
                            const el = document.getElementById(adapter.IDS.status);
                            if (el?.innerText.includes("Ignored")) adapter.updateStatus("Ready! 🕵️");
                        }, 1500);
                    },
                    onRejectUnreadable: (coords) => {
                        adapter.updateStatus(`⚠️ Cannot read points for ${coords} – rejected`, true);
                        setTimeout(() => {
                            const el = document.getElementById(adapter.IDS.status);
                            if (el?.innerText.includes("rejected")) adapter.updateStatus("Ready! 🕵️");
                        }, 2000);
                    },
                });
            }
    
            function ensureUI() {
                if (isClosed()) {
                    adapter.ensureToggle(() => openToolbox());
                    return;
                }
                mountToolbox();
                adapter.ensureToggle(() => openToolbox());
            }
    
            function openToolbox() {
                markOpen();
                const tool = document.getElementById(adapter.IDS.toolbox);
                if (tool) {
                    tool.style.display = "block";
                    mountToolbox();
                    adapter.removeToggle();
                } else {
                    mountToolbox();
                }
            }
    
            // ── Network ────────────────────────────────────────────────
            function postHtml(url, data) {
                return new Promise((resolve, reject) => {
                    gmXhr({
                        method: "POST",
                        url,
                        headers: {
                            "Content-Type": "application/x-www-form-urlencoded",
                            Accept: "text/html",
                        },
                        data: data.toString(),
                        onload: resolve,
                        onerror: reject,
                    });
                });
            }
    
            // ── Send flow ──────────────────────────────────────────────
            function sendSpies() {
                const targets = adapter.parseTargetsFromUI();
                if (!targets.length) { adapter.updateStatus("No targets entered", true); return; }
    
                const spyCount = adapter.getSpyCount();
                if (spyCount <= 0) { adapter.updateStatus("Spy count must be > 0", true); return; }
    
                const vilnum = adapter.getVillageId();
                if (!vilnum) { adapter.updateStatus("Could not get village ID", true); return; }
    
                const token = adapter.getSessionToken();
                if (!token) { adapter.updateStatus("Could not find session token. Try refreshing.", true); return; }
    
                if (typeof gmXhr === "undefined") {
                    adapter.updateStatus("GM_xmlhttpRequest not available!", true);
                    alert("ERROR: Add @grant GM_xmlhttpRequest to The_Seed header!");
                    return;
                }
    
                adapter.setButtonState({
                    startText: "Spying...",
                    startDisabled: true,
                    pauseText: "Pause",
                    pauseDisabled: false,
                    stopDisabled: false,
                });
    
                shouldStop = false;
                isPaused = false;
                currentTargetIndex = 0;
                targetsList = targets;
    
                const multi = adapter.getMultiCount();
                adapter.updateProgress(0, targets.length * multi);
                adapter.updateStatus("Sending...");
    
                storage.set(K("token"), token);
    
                sendNextSpy(0, targets).catch((e) => {
                    adapter.updateStatus(`Error: ${e.message}`, true);
                    finishSequence("Error");
                });
            }
    
            async function sendNextSpy(index, targets) {
                try {
                    currentTargetIndex = index;
                    targetsList = targets;
    
                    if (shouldStop) { finishSequence("Stopped"); return; }
                    if (isPaused) return;
    
                    if (index >= targets.length) {
                        const multi = adapter.getMultiCount();
                        adapter.updateProgress(targets.length * multi, targets.length * multi);
                        finishSequence("All done! 🎉");
                        return;
                    }
    
                    const line = targets[index] || "";
                    if (!line.includes("|")) { scheduleNextTarget(index); return; }
    
                    const [tx, ty] = line.split("|");
                    const targetX = Number(String(tx).trim());
                    const targetY = Number(String(ty).trim());
                    if (!Number.isFinite(targetX) || !Number.isFinite(targetY)) {
                        adapter.updateStatus(`Invalid coords: ${line}`, true);
                        scheduleNextTarget(index);
                        return;
                    }
    
                    const spyCount = adapter.getSpyCount();
                    const vilnum = adapter.getVillageId();
                    const multi = adapter.getMultiCount();
                    const burstDelayMs = Math.max(MIN_ATTACK_DELAY_MS, adapter.getMultiDelay());
                    const h = storage.get(K("token"), "");
                    if (!h) {
                        adapter.updateStatus("Token lost. Try again.", true);
                        finishSequence("Token lost");
                        return;
                    }
    
                    await performSequentialBurst(
                        index, targets, targetX, targetY,
                        spyCount, vilnum, multi, burstDelayMs, h,
                    );
                } catch (e) {
                    adapter.updateStatus(`Error: ${e.message}`, true);
                    finishSequence("Error");
                }
            }
    
            async function performSequentialBurst(index, targets, targetX, targetY, spyCount, vilnum, multi, burstDelayMs, h) {
                const sendUrl = `${location.origin}/game.php?village=${vilnum}&s=build_barracks&m=command&sub=send`;
                let pCode = null;
                let confirmH = h;
    
                // ── Step 1: confirm page ─────────────────────────────
                try {
                    const formData = new URLSearchParams();
                    formData.append("h", h);
                    formData.append("spy", String(spyCount));
                    formData.append("send_x", String(targetX));
                    formData.append("send_y", String(targetY));
                    formData.append("x", String(targetX));
                    formData.append("y", String(targetY));
                    formData.append("espy", "Spy");
    
                    const confirmResp = await postHtml(sendUrl, formData);
                    const confirmDoc = new DOMParser().parseFromString(confirmResp.responseText, "text/html");
                    const errorEl = confirmDoc.querySelector(".error");
                    if (errorEl?.textContent.trim()) throw new Error(errorEl.textContent.trim());
    
                    const form = confirmDoc.querySelector("form");
                    if (!form || !form.action) throw new Error("No confirmation form");
    
                    const actionUrl = form.action;
                    const pMatch = actionUrl.match(/[?&]p=([^&]+)/);
                    pCode = pMatch ? pMatch[1] : "";
                    if (!pCode) throw new Error("No p code");
    
                    const hInput = confirmDoc.querySelector('input[name="h"]');
                    if (hInput?.value) confirmH = hInput.value;
                    else {
                        for (const script of confirmDoc.getElementsByTagName("script")) {
                            const text = script.textContent || "";
                            const m = text.match(/var\s+h\s*=\s*['"]([^'"]+)['"]/);
                            if (m?.[1]) { confirmH = m[1]; break; }
                        }
                    }
                } catch (e) {
                    adapter.updateStatus(`Error: ${e.message}`, true);
                    scheduleNextTarget(index);
                    return;
                }
    
                const confirmUrl = `${location.origin}/game.php?village=${vilnum}&s=build_barracks&m=command&a=sendTroop&p=${pCode}`;
    
                // ── Step 2: multi-send loop ──────────────────────────
                for (let i = 0; i < multi; i++) {
                    if (shouldStop) { finishSequence("Stopped"); return; }
                    if (isPaused) return;
    
                    const confirmData = new URLSearchParams();
                    confirmData.append("h", confirmH);
                    confirmData.append("spy", String(spyCount));
                    confirmData.append("send_x", String(targetX));
                    confirmData.append("send_y", String(targetY));
                    confirmData.append("x", String(targetX));
                    confirmData.append("y", String(targetY));
                    confirmData.append("espy", "Spy");
                    confirmData.append("overwrite_attack", "1");
    
                    try {
                        const sendResp = await postHtml(confirmUrl, confirmData);
                        const sendDoc = new DOMParser().parseFromString(sendResp.responseText, "text/html");
                        const sendError = sendDoc.querySelector(".error");
                        if (sendError?.textContent.trim()) {
                            adapter.updateStatus(`❌ Send failed: ${sendError.textContent.trim()}`, true);
                            finishSequence("Stopped – send failed");
                            return;
                        }
    
                        adapter.updateProgress(index * multi + i + 1, targetsList.length * multi);
                        adapter.updateStatus(`Sent ${i + 1}/${multi} to ${targetX}|${targetY}`);
                    } catch {
                        adapter.updateStatus("Network error during confirm", true);
                        scheduleNextTarget(index);
                        return;
                    }
    
                    if (i + 1 < multi) {
                        await new Promise(r => setTimeout(r, burstDelayMs));
                    }
                }
    
                scheduleNextTarget(index);
            }
    
            function scheduleNextTarget(currentIndex) {
                if (shouldStop) { finishSequence("Stopped"); return; }
                if (isPaused) return;
    
                pendingTimeout = setTimeout(() => {
                    pendingTimeout = null;
                    sendNextSpy(currentIndex + 1, targetsList).catch((e) => {
                        adapter.updateStatus(`Error: ${e.message}`, true);
                        finishSequence("Error");
                    });
                }, MIN_ATTACK_DELAY_MS);
            }
    
            function pauseSpying() {
                isPaused = true;
                adapter.updateStatus("Paused");
                if (pendingTimeout) {
                    clearTimeout(pendingTimeout);
                    pendingTimeout = null;
                }
            }
    
            function resumeSpying() {
                isPaused = false;
                adapter.updateStatus("Resuming...");
                sendNextSpy(currentTargetIndex, targetsList).catch((e) => {
                    adapter.updateStatus(`Error: ${e.message}`, true);
                    finishSequence("Error");
                });
            }
    
            function stopSpying() {
                shouldStop = true;
                isPaused = false;
                if (pendingTimeout) {
                    clearTimeout(pendingTimeout);
                    pendingTimeout = null;
                }
                adapter.setButtonState({
                    startText: "Start Spying",
                    startDisabled: false,
                    pauseText: "Pause",
                    pauseDisabled: true,
                    stopDisabled: true,
                });
                adapter.updateStatus("Stopped");
            }
    
            function finishSequence(message) {
                adapter.updateStatus(message);
                adapter.setButtonState({
                    startText: "Start Spying",
                    startDisabled: false,
                    pauseText: "Pause",
                    pauseDisabled: true,
                    stopDisabled: true,
                });
                isPaused = false;
                shouldStop = false;
                if (pendingTimeout) {
                    clearTimeout(pendingTimeout);
                    pendingTimeout = null;
                }
            }
    
            // ── Lifecycle ──────────────────────────────────────────────
            let uiReady = false;
    
            function tick() {
                if (uiReady) return;
                uiReady = true;
                ensureUI();
            }
    
            function openToolboxFromTower() {
                tick();
                openToolbox();
            }
    
            function destroy() {
                isPaused = false;
                shouldStop = true;
                if (pendingTimeout) {
                    clearTimeout(pendingTimeout);
                    pendingTimeout = null;
                }
                adapter.cleanup();
                uiReady = false;
            }
    
            return { tick, openToolbox: openToolboxFromTower, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createSilentSpySenderFeature = createSilentSpySenderFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/intel-system/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/intel-system/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const INTEL_KEY = "intelSystem.intel";
        const TAG_KEY = "intelSystem.tags";
        const MIGRATED_KEY = "intelSystem.migrated";
    
        /**
         * Intel System — single-adapter feature.
         *
         * Pages:
         *   s=messages       — capture spy report → "Save to Map" button
         *   s=info_village   — "Remove from Map" link if data exists
         *   s=map            — chips + hover panel + export buttons
         *
         * Sync: exposes an entity adapter for EntitySync under entity 'intel'.
         * It has no other outward-facing state — the sync hooks read/write the
         * same Storage keys this feature uses.
         */
        function createIntelSystemFeature({ adapter, storage }) {
            // ── Storage helpers ────────────────────────────────────────
            function loadIntelMap() { return storage.get(INTEL_KEY, {}); }
            function saveIntelMap(m) { storage.set(INTEL_KEY, m); }
            function loadTagMap() { return storage.get(TAG_KEY, {}); }
            function saveTagMap(m) { storage.set(TAG_KEY, m); }
    
            function getIntel(vid) { return loadIntelMap()[vid] || null; }
            function setIntel(vid, data) {
                const m = loadIntelMap();
                m[vid] = data;
                saveIntelMap(m);
            }
            function deleteIntel(vid) {
                const m = loadIntelMap();
                delete m[vid];
                saveIntelMap(m);
            }
            function getTag(vid) { return loadTagMap()[vid] || ""; }
            function setTag(vid, tag) {
                const m = loadTagMap();
                if (tag) m[vid] = tag;
                else delete m[vid];
                saveTagMap(m);
            }
            function removeFromMap(vid) {
                deleteIntel(vid);
                setTag(vid, "");
            }
    
            // ── Legacy migration (one-shot) ───────────────────────────
            function migrateLegacyKeys() {
                if (storage.get(MIGRATED_KEY, false)) return;
    
                try {
                    const intel = loadIntelMap();
                    const tags = loadTagMap();
                    let moved = 0;
    
                    for (let i = localStorage.length - 1; i >= 0; i--) {
                        const k = localStorage.key(i);
                        if (!k) continue;
    
                        const m = k.match(/^(intel|tag)_(\d+)$/);
                        if (!m) continue;
                        const [, kind, vid] = m;
                        const v = localStorage.getItem(k);
    
                        if (kind === "intel" && v) {
                            try {
                                intel[vid] = JSON.parse(v);
                                moved++;
                            } catch { /* corrupt, skip */ }
                            localStorage.removeItem(k);
                        } else if (kind === "tag" && v) {
                            tags[vid] = v;
                            moved++;
                            localStorage.removeItem(k);
                        }
                    }
    
                    if (moved) {
                        saveIntelMap(intel);
                        saveTagMap(tags);
                        Core.SEED.log(`[Intel] migrated ${moved} legacy keys`);
                    }
    
                    storage.set(MIGRATED_KEY, true);
                } catch (e) {
                    Core.SEED.warn("[Intel] migration failed:", e);
                }
            }
    
            // ── BBCode export ──────────────────────────────────────────
            function exportAllBBCode() {
                const intelMap = loadIntelMap();
                const vids = Object.keys(intelMap);
                if (!vids.length) {
                    alert("Žádná intel data k exportu.");
                    return;
                }
    
                const newOnly = vids.filter(v => !intelMap[v].exportedAt);
                const allCount = vids.length;
                const newCount = newOnly.length;
    
                let choice = "all";
                if (newCount > 0 && newCount < allCount) {
                    const answer = confirm(
                        `Nalezeno ${allCount} reportů, z toho ${newCount} dosud neexportovaných.\n\n` +
                        `OK = exportovat POUZE nové (${newCount})\n` +
                        `Cancel = exportovat VŠECHNY (${allCount})`
                    );
                    choice = answer ? "new" : "all";
                } else if (newCount === 0) {
                    const answer = confirm(
                        `Všechny reporty (${allCount}) už byly exportovány.\n\n` +
                        `OK = exportovat znovu všechny\n` +
                        `Cancel = zrušit`
                    );
                    if (!answer) return;
                    choice = "all";
                }
    
                const toExport = choice === "new" ? newOnly : vids;
    
                toExport.sort((a, b) => {
                    const na = intelMap[a].villageName || "";
                    const nb = intelMap[b].villageName || "";
                    return na.localeCompare(nb);
                });
    
                const reports = toExport
                    .map(vid => adapter.buildBBReport(intelMap[vid]))
                    .filter(Boolean);
    
                if (!reports.length) {
                    alert("Žádné reporty s jednotkami k exportu.");
                    return;
                }
    
                const chunks = adapter.chunkReports(reports, adapter.BB_MAX_CHARS);
                Core.SEED.log("[Intel] chunk sizes:", chunks.map(c => c.length));
    
                // Mark as exported
                const now = Date.now();
                const m = loadIntelMap();
                for (const vid of toExport) {
                    if (m[vid]) m[vid].exportedAt = now;
                }
                saveIntelMap(m);
    
                adapter.openExportModal({
                    reportCount: reports.length,
                    chunks,
                });
            }
    
            function resetExportFlags() {
                if (!confirm("Opravdu resetovat export flagy u všech reportů?")) return;
                const m = loadIntelMap();
                for (const vid of Object.keys(m)) delete m[vid].exportedAt;
                saveIntelMap(m);
                alert("Export flagy resetovány.");
    
                document.querySelectorAll(`[${adapter.TAG_ATTR}]`).forEach(el =>
                    el.removeAttribute(adapter.TAG_ATTR)
                );
                document.querySelectorAll(`.${adapter.CHIP_CLASS}`).forEach(el => el.remove());
            }
    
            // ── Map overlay ────────────────────────────────────────────
            function processTd(td) {
                if (td.getAttribute(adapter.TAG_ATTR)) return;
    
                const vid = adapter.getVillageIdFromTd(td);
                if (!vid) return;
    
                td.setAttribute(adapter.TAG_ATTR, "1");
                td.style.position = "relative";
    
                const savedTag = getTag(vid);
                const intel = getIntel(vid);
    
                const chip = adapter.buildChip(savedTag, intel, {
                    onChipClick: (c) => {
                        adapter.openTagEditor(c, savedTag, (val) => {
                            setTag(vid, val);
                            const hasValue = val.length > 0;
                            c.textContent = hasValue ? val : "✎";
                            c.className = adapter.buildChipClass(val, !!intel);
                            if (intel && !intel.exportedAt) {
                                c.classList.add("not-exported");
                            }
                        });
                    },
                    onChipHover: (i, c) => adapter.showPanel(i, c),
                    onChipLeave: () => adapter.hidePanel(),
                });
    
                td.appendChild(chip);
            }
    
            function sweepMapTiles() {
                document.querySelectorAll("td.occupied").forEach((td) => {
                    if (adapter.isOwnTd(td)) return;
                    processTd(td);
                });
            }
    
            // ── Spy report page ────────────────────────────────────────
            function runMessagesPage() {
                if (document.getElementById("seed-spy-save-btn")) return;
    
                const parsed = adapter.parseSpyReport();
                if (!parsed) return;
    
                adapter.injectSaveButton(parsed.anchorTable, (span) => {
                    const intel = {
                        villageId: parsed.villageId,
                        villageName: parsed.villageName,
                        timestamp: parsed.timestamp,
                        savedAt: Date.now(),
                        units: JSON.parse(JSON.stringify(parsed.units)),
                        resources: { ...parsed.resources },
                        buildings: parsed.buildings.slice(),
                        wallLevel: parsed.wallLevel,
                        hasMemorial: parsed.hasMemorial,
                    };
                    setIntel(parsed.villageId, intel);
                    if (!getTag(parsed.villageId)) setTag(parsed.villageId, "SPY");
    
                    span.textContent = "✓ Saved!";
                    setTimeout(() => { span.textContent = "Save to Map"; }, 2000);
                });
            }
    
            // ── Info village page ──────────────────────────────────────
            function runInfoVillagePage() {
                const villageId = new URL(location.href).searchParams.get("id");
                if (!villageId) return;
    
                adapter.injectRemoveLink(villageId, {
                    getIntel,
                    getTag,
                    onRemove: removeFromMap,
                });
            }
    
            // ── Map page ───────────────────────────────────────────────
            function runMapPage() {
                adapter.ensureExportButtons({
                    onExport: exportAllBBCode,
                    onReset: resetExportFlags,
                });
    
                sweepMapTiles();
                adapter.startMapObserver(sweepMapTiles);
            }
    
            // ── Tick ───────────────────────────────────────────────────
            function tick(ctx) {
                migrateLegacyKeys();
    
                if (ctx.s === "messages" && ctx.id) return runMessagesPage();
                if (ctx.s === "info_village") return runInfoVillagePage();
                if (ctx.s === "map") return runMapPage();
            }
    
            // ── Destroy ────────────────────────────────────────────────
            function destroy() {
                adapter.cleanup();
            }
    
            // ── Sync hooks (registered on the module) ──────────────────
            function syncKeyOf(row) { return String(row.villageId); }
    
            function syncCollect() {
                const intel = loadIntelMap();
                const tags = loadTagMap();
                const vids = new Set([...Object.keys(intel), ...Object.keys(tags)]);
                const out = [];
                for (const vid of vids) {
                    out.push({
                        villageId: vid,
                        intel: intel[vid] || null,
                        tag: tags[vid] || "",
                    });
                }
                return out;
            }
    
            function syncApply(rows) {
                const intel = loadIntelMap();
                const tags = loadTagMap();
                for (const row of rows) {
                    const vid = String(row.villageId);
                    if (row.intel) intel[vid] = row.intel;
                    else delete intel[vid];
                    if (row.tag) tags[vid] = row.tag;
                    else delete tags[vid];
                }
                saveIntelMap(intel);
                saveTagMap(tags);
            }
    
            return {
                tick,
                destroy,
                sync: {
                    keyOf: syncKeyOf,
                    collect: syncCollect,
                    apply: syncApply,
                },
            };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createIntelSystemFeature = createIntelSystemFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/battle-mode/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/battle-mode/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const MOD_ID = "battleMode";
        const AUTO_CHECK_INTERVAL_MS = 30_000;
        const RENAME_DELAY_MS = 150;
    
        /**
         * Battle Mode — single-adapter feature.
         *
         * Renames all player villages to a decoy name server-side, keeps the
         * real names visible locally via the Local Aliases module.
         *
         * Depends on `window.__SEED_LocalAliases` being loaded.
         */
        function createBattleModeFeature({ adapter, storage, modules, fetchImpl }) {
            let autoCheckTimer = null;
    
            // ── Module data helpers ────────────────────────────────────
            function isBattleActive() {
                return modules.getModuleData(MOD_ID, "active", "0") === "1";
            }
            function setActive(flag) {
                modules.setModuleData(MOD_ID, "active", flag ? "1" : "0");
            }
            function getDecoy() {
                return modules.getModuleData(MOD_ID, "decoy", "");
            }
            function setDecoy(v) {
                modules.setModuleData(MOD_ID, "decoy", v);
            }
            function loadRealNames() {
                const r = modules.getModuleData(MOD_ID, "realNames", {});
                return r && typeof r === "object" && !Array.isArray(r) ? r : {};
            }
            function saveRealNames(map) {
                modules.setModuleData(MOD_ID, "realNames", map);
            }
    
            // ── Alias engine access ────────────────────────────────────
            function getAliasAPI() {
                const api = window.__SEED_LocalAliases;
                if (!api) {
                    Core.SEED.warn(
                        "[BattleMode] Local Aliases module is not loaded. " +
                        "Battle Mode cannot function."
                    );
                    return null;
                }
                return api;
            }
    
            // ── Server rename ──────────────────────────────────────────
            async function renameVillage(vid, newName) {
                const url = `/zjax.php?func=renamevillage&fclass=game&id=${vid}`;
                const body = new URLSearchParams({ name: newName }).toString();
    
                let response = await fetchImpl(url, {
                    method: "POST",
                    credentials: "same-origin",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body,
                });
    
                if (!response.ok) {
                    return renameVillageFallback(vid, newName);
                }
    
                const text = await response.text();
                try {
                    const xml = new DOMParser().parseFromString(text, "text/xml");
    
                    const errorNode = xml.querySelector("error");
                    if (errorNode) {
                        const errorMsg = errorNode.textContent;
                        if (errorMsg && /premium/i.test(errorMsg)) {
                            return renameVillageFallback(vid, newName);
                        }
                        throw new Error(errorMsg);
                    }
    
                    const resultNode = xml.querySelector("result");
                    if (resultNode) {
                        const result = resultNode.textContent;
                        if (result && /only_pa|premium/i.test(result)) {
                            return renameVillageFallback(vid, newName);
                        }
                    }
    
                    return;
                } catch {
                    return renameVillageFallback(vid, newName);
                }
            }
    
            async function renameVillageFallback(vid, newName) {
                let body = new URLSearchParams({
                    name: newName,
                    _method: "PATCH",
                }).toString();
                let r = await fetchImpl(`/game/village/${vid}/changeName`, {
                    method: "POST",
                    credentials: "same-origin",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body,
                });
                if (!r.ok) {
                    body = new URLSearchParams({ name: newName }).toString();
                    r = await fetchImpl(`/game/village/${vid}/changeName`, {
                        method: "PATCH",
                        credentials: "same-origin",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body,
                    });
                    if (!r.ok) {
                        let msg = `HTTP ${r.status}`;
                        try {
                            const j = await r.json();
                            msg = j.error || msg;
                        } catch { }
                        throw new Error(msg);
                    }
                }
            }
    
            // ── Activate / deactivate ──────────────────────────────────
            async function activate(decoyName) {
                const handles = adapter.getActiveHandles();
                if (!decoyName.trim()) return;
    
                const api = getAliasAPI();
                if (!api) {
                    handles?.setStatus("Local Aliases module not active.", true);
                    return;
                }
    
                const villages = adapter.discoverVillages();
                if (!villages.length) {
                    handles?.setStatus("No villages found.", true);
                    return;
                }
    
                setDecoy(decoyName.trim());
    
                // Store real names via alias engine
                const realNames = {};
                for (const v of villages) {
                    realNames[v.vid] = v.name;
                    api.setAlias(v.vid, v.name);
                }
                saveRealNames(realNames);
    
                // Rename all villages
                let done = 0, errors = 0;
                const total = villages.length;
    
                for (const v of villages) {
                    try {
                        handles?.setStatus(`Renaming ${done + 1}/${total}…`);
                        handles?.setProgress(done, total);
                        await renameVillage(v.vid, decoyName.trim());
                        done++;
                    } catch (e) {
                        errors++;
                        done++;
                        handles?.appendLog(`❌ ${v.name}: ${e.message}`);
                    }
                    if (done < total) {
                        await new Promise((r) => setTimeout(r, RENAME_DELAY_MS));
                    }
                }
    
                setActive(true);
                handles?.setProgress(total, total);
                handles?.setStatus(
                    `Battle Mode ON — ${total - errors} renamed${errors ? `, ${errors} failed` : ""}!`
                );
                handles?.updateToggle(true);
                handles?.appendLog(
                    `✅ Activated — ${total - errors}/${total} renamed to "${decoyName.trim()}"`
                );
                setTimeout(() => location.reload(), 1200);
            }
    
            async function deactivate() {
                const handles = adapter.getActiveHandles();
                const api = getAliasAPI();
                if (!api) return;
    
                const realNames = loadRealNames();
                const vids = Object.keys(realNames);
    
                if (!vids.length) {
                    setActive(false);
                    handles?.setStatus("No saved names.");
                    handles?.updateToggle(false);
                    return;
                }
    
                let done = 0, errors = 0;
                const total = vids.length;
    
                for (const vid of vids) {
                    try {
                        handles?.setStatus(`Restoring ${done + 1}/${total}…`);
                        handles?.setProgress(done, total);
                        await renameVillage(vid, realNames[vid]);
                        done++;
                    } catch (e) {
                        errors++;
                        done++;
                        handles?.appendLog(`❌ vid ${vid}: ${e.message}`);
                    }
                    if (done < total) {
                        await new Promise((r) => setTimeout(r, RENAME_DELAY_MS));
                    }
                }
    
                // Remove the aliases we installed
                for (const vid of vids) {
                    api.removeAlias(vid);
                }
    
                setActive(false);
                saveRealNames({});
                handles?.setProgress(total, total);
                handles?.setStatus(
                    `Battle Mode OFF — ${total - errors} restored${errors ? `, ${errors} failed` : ""}!`
                );
                handles?.updateToggle(false);
                handles?.appendLog(`✅ Deactivated — ${total - errors}/${total} restored`);
                setTimeout(() => location.reload(), 1200);
            }
    
            // ── Auto-rename newly-founded settlements ──────────────────
            function checkForNewVillages() {
                if (!modules.isEnabled("battleMode")) return;
                if (!isBattleActive()) return;
    
                const decoy = getDecoy();
                if (!decoy) return;
    
                const api = getAliasAPI();
                if (!api) return;
    
                const handles = adapter.getActiveHandles();
                const realNames = loadRealNames();
                const knownVids = new Set(Object.keys(realNames));
    
                for (const v of adapter.discoverVillages()) {
                    if (knownVids.has(v.vid) || v.name === decoy) continue;
    
                    realNames[v.vid] = v.name;
                    saveRealNames(realNames);
                    api.setAlias(v.vid, v.name);
                    handles?.appendLog(`🆕 New "${v.name}" → "${decoy}"…`);
                    renameVillage(v.vid, decoy)
                        .then(() => handles?.appendLog(`✅ Renamed`))
                        .catch((e) => handles?.appendLog(`❌ ${e.message}`));
                }
            }
    
            // ── Panel lifecycle ────────────────────────────────────────
            let panelHandles = null;
    
            function ensurePanel() {
                if (panelHandles) return;
    
                panelHandles = adapter.mountPanel({
                    isActive: isBattleActive,
                    decoy: getDecoy(),
    
                    onActivate: (decoyName) => activate(decoyName),
                    onDeactivate: () => deactivate(),
                    onClose: () => { /* UI hides itself */ },
    
                    // ── Position persistence ───────────────────────────────
                    loadPosition: () => {
                        const pos = modules.getModuleData(MOD_ID, "panelPos", null);
                        return pos && typeof pos === "object" ? pos : null;
                    },
                    savePosition: (left, top) => {
                        modules.setModuleData(MOD_ID, "panelPos", { left, top });
                    },
                });
    
                adapter.setActiveHandles(panelHandles);
            }
    
            function togglePanel() {
                ensurePanel();
                if (!panelHandles) return;
                if (panelHandles.isVisible()) panelHandles.hide();
                else panelHandles.show();
            }
    
            // ── Tick ───────────────────────────────────────────────────
            let started = false;
    
            function tick(ctx) {
                if (!started) {
                    started = true;
                    ensurePanel();
    
                    autoCheckTimer = setInterval(
                        checkForNewVillages,
                        AUTO_CHECK_INTERVAL_MS,
                    );
                }
    
                panelHandles?.updateToggle(isBattleActive());
            }
    
            // ── Destroy ────────────────────────────────────────────────
            function destroy() {
                if (autoCheckTimer) {
                    clearInterval(autoCheckTimer);
                    autoCheckTimer = null;
                }
                adapter.cleanup();
                panelHandles = null;
                started = false;
            }
    
            return { tick, destroy, togglePanel };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createBattleModeFeature = createBattleModeFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/auto-rename-attacks/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/auto-rename-attacks/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const MOD_ID = "autoRenameAttacks";
        const BANNER_MEMORY_KEY = "attacks_banner_memory";
        const CHECK_INTERVAL_MS = 30_000;
        const PAGE_FETCH_DELAY_MS = 300;
        const CONCURRENCY = 6;
    
        // ── Unit display names ─────────────────────────────────────────
        const UNIT_DISPLAY = {
            spy: "Spy",
            light: "Crusader",
            heavy: "Black Knight",
            axe: "Berserker",
            farmer: "Farmer",
            sword: "Templar",
            ram: "Ram",
            kata: "Trebuchet",
            snob: "Count",
            spear: "Squire",
            bow: "Long-bow",
        };
    
        // Labels that indicate "not yet custom-renamed"
        const DEFAULT_LABELS = new Set([
            "attack", "Attack", "ATTACK", "ram", "Ram", "RAM",
            "spy", "Spy", "SPY", "spear", "Spear", "support", "Support",
            "Angriff", "Ataque", "Attacco", "Saldiri", "Atak",
            "Útok", "útok", "ÚTOK",
            "Špionáž", "špionáž", "ŠPIONÁŽ",
            "Podpora", "podpora", "PODPORA",
            "Zpět", "zpět", "ZPĚT",
            "Beranidlo", "beranidlo",
            "Špeh", "špeh",
            "Oštěp", "oštěp",
        ]);
    
        // ── i18n table ─────────────────────────────────────────────────
        const STRINGS = {
            panelTitle: { cs: "🏷️ Auto-Rename Attacks", en: "🏷️ Auto-Rename Attacks" },
            infoText: {
                cs: 'Přejmenuje: "jednotka - HH:MM:SS - souřadnice - původ". Přesný čas příjezdu získá z detailu rozkazu. Jednotku detekuje pomocí Banneru. Kontroluje každých 30 s.',
                en: 'Renames: "unit - HH:MM:SS - coords - origin". Fetches exact arrival time from each command\'s detail page. Uses Flag Banner for unit detection. Runs every 30s.',
            },
            ready: { cs: "Připraven.", en: "Ready." },
            checking: { cs: "Kontroluji…", en: "Checking…" },
            noAttacks: { cs: " – žádné příchozí útoky.", en: " — no incoming attacks." },
            allRenamed: { cs: " útoků, všechny již přejmenovány.", en: " attacks, all already renamed." },
            renamed: { cs: " – přejmenováno ", en: " — renamed " },
            failed: { cs: ", selhalo ", en: ", failed " },
            total: { cs: " (celkem: ", en: " (total: " },
            error: { cs: " – chyba: ", en: " — error: " },
            stopped: { cs: "Zastaveno.", en: "Stopped." },
            memoryCleared: { cs: "Paměť smazána.", en: "Memory cleared." },
            startedLog: { cs: "Spuštěno", en: "Started" },
            stoppedLog: { cs: "Zastaveno", en: "Stopped" },
            start: { cs: "▶ Spustit", en: "▶ Start" },
            stop: { cs: "⏸ Zastavit", en: "⏸ Stop" },
            runNow: { cs: "🔄 Spustit nyní", en: "🔄 Run Now" },
            clearMemory: { cs: "🗑 Smazat paměť", en: "🗑 Clear Memory" },
            logLabel: { cs: "Nedávná přejmenování:", en: "Recent renames:" },
            noRenames: { cs: "Zatím žádná přejmenování.", en: "No renames yet." },
            clearConfirm: { cs: "Smazat paměť přejmenování?", en: "Clear rename memory?" },
            noArrival: { cs: " (nelze získat čas příjezdu)", en: " (couldn't fetch arrival time)" },
            httpError: { cs: " (HTTP chyba)", en: " (HTTP error)" },
        };
    
        /**
         * Auto-Rename Attacks — single-adapter feature.
         *
         * Watches incoming attacks, fetches each command's detail page for the
         * exact arrival time, cross-references a banner-memory table for the
         * unit type, and renames the command.
         */
        function createAutoRenameAttacksFeature({ adapter, storage, modules, fetchImpl, semaphoreCls }) {
            const LANG = adapter.detectLang();
            const t = (key) => STRINGS[key]?.[LANG] || STRINGS[key]?.en || key;
    
            let timer = null;
            let checking = false;
            let started = false;
            let panelHandles = null;
            let lastMsg = t("ready");
    
            const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
            const hms = () => new Date().toLocaleTimeString();
    
            // ── Done-set ───────────────────────────────────────────────
            function loadDone() {
                return new Set(modules.getModuleData(MOD_ID, "done", []));
            }
            function saveDone(s) {
                let arr = [...s];
                if (arr.length > 2000) arr = arr.slice(arr.length - 2000);
                modules.setModuleData(MOD_ID, "done", arr);
            }
            function markDone(id) {
                const s = loadDone();
                s.add(String(id));
                saveDone(s);
            }
            function isDone(id) {
                return loadDone().has(String(id));
            }
    
            // ── Log ────────────────────────────────────────────────────
            function getLog() {
                const log = modules.getModuleData(MOD_ID, "log", []);
                return Array.isArray(log) ? log : [];
            }
            function addLog(msg) {
                let log = modules.getModuleData(MOD_ID, "log", []);
                if (!Array.isArray(log)) log = [];
                log.push({ t: Date.now(), m: msg });
                while (log.length > 60) log.shift();
                modules.setModuleData(MOD_ID, "log", log);
                panelHandles?.renderLog();
            }
    
            // ── Banner memory cross-reference ──────────────────────────
            function loadBannerMemory() {
                return storage.get(BANNER_MEMORY_KEY, {});
            }
    
            /**
             * Look up the unit type from a shared "banner memory" table.
             * Matches on (source, target) coords, and either:
             *  - approx arrival within ±30s (if approxArrival given), or
             *  - soonest future arrival (fallback).
             */
            function getBannerUnit(srcCoords, tgtCoords, approxArrival) {
                const memory = loadBannerMemory();
                const TOLERANCE = 30;
                let best = null;
                let bestDelta = Infinity;
    
                for (const entry of Object.values(memory)) {
                    if (entry.source !== srcCoords || entry.target !== tgtCoords) continue;
    
                    if (approxArrival) {
                        const delta = Math.abs(entry.arrivalTimestamp - approxArrival);
                        if (delta <= TOLERANCE && delta < bestDelta) {
                            best = entry;
                            bestDelta = delta;
                        }
                    } else {
                        const now = Math.floor(Date.now() / 1000);
                        if (entry.arrivalTimestamp > now) {
                            if (!best || entry.arrivalTimestamp < best.arrivalTimestamp) {
                                best = entry;
                            }
                        }
                    }
                }
                return best ? best.unit : null;
            }
    
            // ── Fetch helpers ──────────────────────────────────────────
            async function fetchExactArrival(commandId) {
                try {
                    const resp = await fetchImpl(
                        adapter.commandDetailUrl(commandId),
                        { credentials: "same-origin" },
                    );
                    if (!resp.ok) return null;
                    const html = await resp.text();
                    return adapter.parseExactArrival(html);
                } catch {
                    return null;
                }
            }
    
            async function renameAttack(commandId, newName) {
                try {
                    const resp = await fetchImpl(adapter.renameCommandUrl(commandId), {
                        method: "POST",
                        credentials: "same-origin",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body: "text=" + encodeURIComponent(newName),
                    });
                    return resp.ok;
                } catch {
                    return false;
                }
            }
    
            // ── The main loop ──────────────────────────────────────────
            async function runCheck() {
                if (checking) return;
                checking = true;
                setStatus(t("checking"));
    
                try {
                    const base = adapter.attacksListUrl();
                    const html1 = await fetchImpl(base, { credentials: "same-origin" })
                        .then((r) => r.text());
    
                    const serverTime1 = adapter.extractServerTime(html1);
                    let attacks = adapter.parseAttacksPage(html1, serverTime1);
    
                    const maxStart = adapter.extractMaxStart(html1);
                    if (maxStart > 0) {
                        const pages = Math.ceil((maxStart + 50) / 50);
                        for (let p = 1; p < pages; p++) {
                            await sleep(PAGE_FETCH_DELAY_MS);
                            const html = await fetchImpl(
                                base + "&start=" + p * 50,
                                { credentials: "same-origin" },
                            ).then((r) => r.text());
                            const st = adapter.extractServerTime(html);
                            attacks = attacks.concat(adapter.parseAttacksPage(html, st));
                        }
                    }
    
                    if (!attacks.length) {
                        setStatus(hms() + t("noAttacks"));
                        return;
                    }
    
                    const toRename = attacks.filter(
                        (a) => !isDone(a.commandId) && DEFAULT_LABELS.has(a.currentLabel),
                    );
    
                    if (!toRename.length) {
                        setStatus(hms() + " — " + attacks.length + t("allRenamed"));
                        return;
                    }
    
                    let ok = 0, fail = 0;
                    const semaphore = new semaphoreCls(CONCURRENCY);
    
                    const tasks = toRename.map((atk) => (async () => {
                        await semaphore.acquire();
                        try {
                            const exactArrival = await fetchExactArrival(atk.commandId);
                            if (!exactArrival) {
                                return { atk, ok: false, reason: "noArrival" };
                            }
    
                            const bannerUnit = getBannerUnit(
                                atk.srcCoords, atk.tgtCoords, atk.arrivalTimestamp,
                            );
                            const unitLabel = bannerUnit
                                ? (UNIT_DISPLAY[bannerUnit] || bannerUnit)
                                : atk.currentLabel;
    
                            const newName = adapter.sanitise(
                                unitLabel + " - " + exactArrival + " - " +
                                atk.srcCoords + " - " + atk.originName
                            );
    
                            const success = await renameAttack(atk.commandId, newName);
                            return {
                                atk,
                                ok: success,
                                newName,
                                reason: success ? null : "httpError",
                            };
                        } finally {
                            semaphore.release();
                        }
                    })());
    
                    const results = await Promise.all(tasks);
    
                    for (const res of results) {
                        if (res.ok) {
                            markDone(res.atk.commandId);
                            addLog("✓ " + res.newName);
                            ok++;
                        } else {
                            fail++;
                            addLog(
                                "✗ id=" + res.atk.commandId +
                                (res.reason === "noArrival" ? t("noArrival") : t("httpError"))
                            );
                        }
                    }
    
                    setStatus(
                        hms() + t("renamed") + ok +
                        (fail ? t("failed") + fail : "") +
                        t("total") + attacks.length + ")"
                    );
                } catch (e) {
                    Core.SEED.error("[ARA] runCheck error:", e);
                    setStatus(hms() + t("error") + e.message);
                } finally {
                    checking = false;
                }
            }
    
            // ── Status + lifecycle ─────────────────────────────────────
            function setStatus(text) {
                lastMsg = text;
                panelHandles?.setStatus(text);
            }
    
            function startLoop() {
                if (timer) return;
                runCheck();
                timer = setInterval(runCheck, CHECK_INTERVAL_MS);
                modules.setModuleData(MOD_ID, "enabled", "1");
                panelHandles?.setButtonState(true);
                addLog(t("startedLog"));
            }
    
            function stopLoop() {
                clearInterval(timer);
                timer = null;
                modules.setModuleData(MOD_ID, "enabled", "0");
                setStatus(t("stopped"));
                panelHandles?.setButtonState(false);
                addLog(t("stoppedLog"));
            }
    
            function isRunning() { return !!timer; }
    
            function clearMemory() {
                modules.setModuleData(MOD_ID, "done", []);
                modules.setModuleData(MOD_ID, "log", []);
                panelHandles?.renderLog();
                setStatus(t("memoryCleared"));
                addLog(t("memoryCleared"));
            }
    
            // ── Panel ──────────────────────────────────────────────────
            function ensurePanel() {
                if (panelHandles) return;
    
                panelHandles = adapter.mountPanel({
                    strings: {
                        panelTitle: t("panelTitle"),
                        infoText: t("infoText"),
                        status: lastMsg,
                        start: t("start"),
                        stop: t("stop"),
                        runNow: t("runNow"),
                        clearMemory: t("clearMemory"),
                        logLabel: t("logLabel"),
                        noRenames: t("noRenames"),
                    },
                    isRunning,
                    onStart: startLoop,
                    onStop: stopLoop,
                    onRunNow: () => runCheck(),
                    onClearMemory: () => {
                        if (confirm(t("clearConfirm"))) clearMemory();
                    },
                    onClose: () => {
                        panelHandles?.hide();
                    },
                    loadPosition: () => ({
                        left: modules.getModuleData(MOD_ID, "panelX", ""),
                        top: modules.getModuleData(MOD_ID, "panelY", ""),
                    }),
                    savePosition: (left, top) => {
                        modules.setModuleData(MOD_ID, "panelX", left);
                        modules.setModuleData(MOD_ID, "panelY", top);
                    },
                    getLog,
                });
    
                adapter.setActiveHandles(panelHandles);
            }
    
            function togglePanel() {
                ensurePanel();
                if (!panelHandles) return;
                if (panelHandles.isVisible()) panelHandles.hide();
                else {
                    panelHandles.show();
                    panelHandles.renderLog();
                }
            }
    
            // ── Tick ───────────────────────────────────────────────────
            function tick() {
                if (!started) {
                    started = true;
                    ensurePanel();
    
                    // Restore running state from storage
                    if (modules.getModuleData(MOD_ID, "enabled", "0") === "1" && !timer) {
                        startLoop();
                    }
                } else {
                    ensurePanel();
                }
            }
    
            // ── Destroy ────────────────────────────────────────────────
            function destroy() {
                clearInterval(timer);
                timer = null;
                adapter.cleanup();
                panelHandles = null;
                started = false;
                checking = false;
                lastMsg = t("ready");
            }
    
            return { tick, togglePanel, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createAutoRenameAttacksFeature = createAutoRenameAttacksFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/full-army-calc/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/full-army-calc/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const MOD_ID = "fullArmyCalc";
        const SAVE_DEBOUNCE_MS = 250;
    
        /**
         * Full Army Calculator — single-adapter feature.
         *
         * Owns: unit data tables (points/cargo/attack), storage keys, debounced
         * save, panel open/close state. Adapter owns DOM.
         */
        function createFullArmyCalcFeature({ adapter, storage }) {
            // ── Data tables (feature-owned — these are the *business* numbers) ──
            const unitData = {
                "Templář": 0.22, "Zbrojnoš": 0.22, "Berserkr": 0.22, "Lučištník": 0.22, "Špión": 0.44,
                "Křižák": 0.90, "Černý rytíř": 1.33, "Beranidlo": 1.11, "Katapult": 1.76, "Hrabě": 22.00,
            };
            const cargoUnits = {
                "Berserkr": 10, "Křižák": 80, "Černý rytíř": 50,
            };
            const attackUnits = {
                "Farmářská domobrana": 20, "Templář": 100, "Zbrojnoš": 50, "Berserkr": 350,
                "Lučištník": 150, "Špión": 1, "Křižák": 900, "Černý rytíř": 600,
                "Beranidlo": 100, "Katapult": 500, "Hrabě": 100,
            };
    
            // ── Storage keys ───────────────────────────────────────────
            const K = (suffix) => `ka_full_${suffix}`;
            const KEYS = {
                COUNTS: K("army_counts"),
                CARGO: K("cargo_counts"),
                ATTACK: K("attack_counts"),
                DYN: K("dyn_counts"),
                UI_OPEN: K("ui_open"),
                WALL: K("wall_level"),
                MONUMENT: K("monument"),
                ACC_STATES: K("acc_states"),
            };
    
            let saveTimer = null;
            let panelHandles = null;
    
            // ── Save ───────────────────────────────────────────────────
            function collectCurrentState() {
                return adapter.recomputeAll({
                    wallBonuses: adapter.WALL_BONUSES,
                    dynamicUnits: adapter.DYNAMIC_UNITS,
                });
            }
    
            function persistState(state) {
                if (!state) return;
                storage.set(KEYS.COUNTS, state.bodyCounts);
                storage.set(KEYS.CARGO, state.cargoCounts);
                storage.set(KEYS.ATTACK, state.attackCounts);
                storage.set(KEYS.DYN, state.dynCounts);
                storage.set(KEYS.WALL, state.wall);
                storage.set(KEYS.MONUMENT, state.monument);
            }
    
            function handleInput() {
                const state = collectCurrentState();
                if (saveTimer) clearTimeout(saveTimer);
                saveTimer = setTimeout(() => {
                    saveTimer = null;
                    persistState(state);
                }, SAVE_DEBOUNCE_MS);
            }
    
            function handleReset() {
                [KEYS.COUNTS, KEYS.CARGO, KEYS.ATTACK, KEYS.DYN].forEach((k) => storage.del(k));
                handleInput();
            }
    
            function handleCopy() {
                const filled = adapter.scrapeAndFillDynCounts();
                if (!filled) {
                    alert("Nebylo nalezeno vojsko ke zkopírování.");
                    return;
                }
                handleInput();
            }
    
            function handleAccordionToggle() {
                // accordion state lives in the object we passed in
                storage.set(KEYS.ACC_STATES, accordionStates);
            }
    
            function handleClose() {
                storage.set(KEYS.UI_OPEN, "0");
            }
    
            // ── Panel ──────────────────────────────────────────────────
            let accordionStates = null;
    
            function ensurePanel() {
                if (panelHandles) return;
    
                accordionStates = storage.get(KEYS.ACC_STATES, {}) || {};
                const wasOpen = storage.get(KEYS.UI_OPEN, "0") === "1";
    
                panelHandles = adapter.mountPanel({
                    unitData,
                    cargoUnits,
                    attackUnits,
                    wallBonuses: adapter.WALL_BONUSES,
                    dynamicUnits: adapter.DYNAMIC_UNITS,
    
                    savedState: {
                        bodyCounts: storage.get(KEYS.COUNTS, {}),
                        cargoCounts: storage.get(KEYS.CARGO, {}),
                        attackCounts: storage.get(KEYS.ATTACK, {}),
                        dynCounts: storage.get(KEYS.DYN, {}),
                        wall: storage.get(KEYS.WALL, 0),
                        monument: storage.get(KEYS.MONUMENT, false),
                        accordionStates,
                    },
    
                    isOpenInitially: wasOpen,
                    onAccordionToggle: handleAccordionToggle,
                    onInput: handleInput,
                    onReset: handleReset,
                    onClose: handleClose,
                    onCopy: handleCopy,
                });
    
                adapter.setActiveHandles(panelHandles);
    
                // Initial pass so totals render from saved state.
                adapter.recomputeAll({
                    wallBonuses: adapter.WALL_BONUSES,
                    dynamicUnits: adapter.DYNAMIC_UNITS,
                });
            }
    
            function toggle() {
                ensurePanel();
                if (!panelHandles) return;
                if (panelHandles.isVisible()) {
                    panelHandles.hide();
                    storage.set(KEYS.UI_OPEN, "0");
                } else {
                    panelHandles.show();
                    storage.set(KEYS.UI_OPEN, "1");
                    // Recompute in case counts changed elsewhere.
                    adapter.recomputeAll({
                        wallBonuses: adapter.WALL_BONUSES,
                        dynamicUnits: adapter.DYNAMIC_UNITS,
                    });
                }
            }
    
            // ── Tick ───────────────────────────────────────────────────
            function tick() {
                const wasOpen = storage.get(KEYS.UI_OPEN, "0") === "1";
                if (wasOpen && !panelHandles) {
                    ensurePanel();
                    panelHandles.show();
                }
            }
    
            // ── Destroy ────────────────────────────────────────────────
            function destroy() {
                if (saveTimer) {
                    clearTimeout(saveTimer);
                    saveTimer = null;
                }
                adapter.cleanup();
                panelHandles = null;
                accordionStates = null;
            }
    
            return { tick, toggle, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createFullArmyCalcFeature = createFullArmyCalcFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/attacks-flag-banner/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/attack-flag-banner/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const MOD_ID = "attacksFlagBanner";
        const RAW_KEY_WORLD_SPEED = "attacks_banner_world_speed";
        const RAW_KEY_ATTACK_MEMORY = "attacks_banner_memory";
        const SS_CACHE_KEY = "attacks_banner_ss_cache";
        const SS_CACHE_TTL = 5 * 60 * 1000;
    
        // ── Runtime & speed tables (business facts) ────────────────────
        const unit_runtime = {
            farmer: 20, sword: 22, spear: 18, axe: 18, bow: 18,
            spy: 9, light: 10, heavy: 11, ram: 30, kata: 30, snob: 35,
        };
    
        const units_speed_sorted = {
            0: "spy", 1: "light", 2: "heavy", 3: "axe",
            4: "farmer", 5: "sword", 6: "ram", 7: "snob",
        };
    
        /**
         * Alliance Attacks Flag Banner — single-adapter feature.
         *
         * Pages: ally&m=attacks, tools&m=runtime_calculator
         */
        function createAttacksFlagBannerFeature({ adapter, storage, modules, fetchImpl, semaphoreCls }) {
            const LANG = (() => {
                const h1 = document.querySelector("h1");
                if (h1 && /\bAttacks\b/i.test(h1.textContent)) return "en";
                return "cs";
            })();
    
            const DEFAULT_ORDER_LABELS = (() => {
                const base = ["Attack", "Spy", "Support", "r"];
                if (LANG === "cs") base.push("Útok", "Špionáž", "Podpora", "Zpět");
                return new Set(base);
            })();
    
            function isDefaultOrderText(s) {
                const t = String(s || "").trim();
                if (!t) return true;
                return DEFAULT_ORDER_LABELS.has(t);
            }
    
            // ── State ──────────────────────────────────────────────────
            let started = false;
            let intervalId = null;
            let worldSpeed = null;
            let lastSnobAlertAt = 0;
            let allAttacksLoaded = false;
            let loadingInProgress = false;
            let allParsedAttacks = [];
    
            let _processedAttacks = [];
            let _filteredIndices = [];
            let _lastRenderedRange = null;
    
            let detachScroll = null;
            let detachTbody = null;
            let detachScrollHandler = null;
    
            // ── Batch mode (attack memory) ─────────────────────────────
            let _batchMode = false;
            let _batchMemory = null;
            let _batchMemoryDirty = false;
            let _batchIgnoredOrigins = null;
            let _batchIgnoredAttacks = null;
    
            function batchStart() {
                _batchMode = true;
                _batchMemory = getStoredAttackMemory();
                _batchMemoryDirty = false;
                _batchIgnoredOrigins = null;
                _batchIgnoredAttacks = null;
            }
    
            function batchFlush() {
                if (_batchMemoryDirty && _batchMemory) {
                    storage.set(RAW_KEY_ATTACK_MEMORY, _batchMemory);
                }
                _batchMode = false;
                _batchMemory = null;
                _batchMemoryDirty = false;
                _batchIgnoredOrigins = null;
                _batchIgnoredAttacks = null;
            }
    
            // ── Session cache ──────────────────────────────────────────
            function ssCacheGet() {
                try {
                    const raw = sessionStorage.getItem(SS_CACHE_KEY);
                    if (!raw) return null;
                    const d = JSON.parse(raw);
                    if (!d || !d.ts || !Array.isArray(d.attacks)) return null;
                    if (Date.now() - d.ts > SS_CACHE_TTL) {
                        sessionStorage.removeItem(SS_CACHE_KEY);
                        return null;
                    }
                    return d.attacks;
                } catch { return null; }
            }
    
            function ssCacheSave(attacks) {
                try {
                    sessionStorage.setItem(
                        SS_CACHE_KEY,
                        JSON.stringify({ ts: Date.now(), attacks }),
                    );
                } catch { }
            }
    
            function ssCacheClear() {
                try { sessionStorage.removeItem(SS_CACHE_KEY); } catch { }
            }
    
            // ── Server time ────────────────────────────────────────────
            let _srvBase = null;
            let _srvLocalMs = 0;
            let _srvAttrLast = null;
            let _serverUtcOffsetSeconds = null;
    
            function initServerUtcOffset() {
                const el = document.getElementById("servertime");
                if (!el) return;
                const attr = parseInt(el.getAttribute("time"), 10);
                const txt = (el.textContent || "").trim();
                const m = txt.match(/^(\d{1,2}):(\d{2}):(\d{2})$/);
                if (!m || !Number.isFinite(attr)) return;
                const displayedSod =
                    Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
                const attrSod = ((attr % 86400) + 86400) % 86400;
                _serverUtcOffsetSeconds = displayedSod - attrSod;
            }
    
            function getServerNowSeconds() {
                const el = document.getElementById("servertime");
                const tAttr = el?.getAttribute("time");
                const attr = tAttr ? Number(tAttr) : NaN;
                const nowMs = Date.now();
                if (Number.isFinite(attr)) {
                    if (_srvAttrLast == null || attr !== _srvAttrLast) {
                        _srvAttrLast = attr;
                        _srvBase = attr;
                        _srvLocalMs = nowMs;
                    }
                    const delta = (nowMs - (_srvLocalMs || nowMs)) / 1000;
                    return (_srvBase || attr) + delta;
                }
                return nowMs / 1000;
            }
    
            function formatServerTimeOfDayFromUnix(unixTs) {
                const off = _serverUtcOffsetSeconds;
                if (off == null) return "";
                const sod = (((Math.round(unixTs) + off) % 86400) + 86400) % 86400;
                return adapter.formatHHMMSSFromSecondsOfDay(sod);
            }
    
            // ── World speed ────────────────────────────────────────────
            async function fetchWorldUnitSpeed() {
                try {
                    const res = await fetchImpl("/help.php?m=worldinfo", {
                        method: "GET",
                        credentials: "include",
                    });
                    if (!res.ok) return null;
                    const html = await res.text();
                    const doc = new DOMParser().parseFromString(html, "text/html");
                    const tables = doc.querySelectorAll("table.borderlist");
    
                    for (const table of tables) {
                        for (const row of table.querySelectorAll("tr")) {
                            const cells = row.querySelectorAll("td");
                            if (cells.length < 2) continue;
                            const label = (cells[0].textContent || "").trim().toLowerCase();
                            if (label.includes("speed") || label.includes("rychlost")) {
                                const value = parseFloat(
                                    (cells[1].textContent || "").trim().replace(",", "."),
                                );
                                if (Number.isFinite(value) && value > 0) {
                                    modules.setModuleData(MOD_ID, "worldSpeed", value);
                                    storage.set(RAW_KEY_WORLD_SPEED, value);
                                    return value;
                                }
                            }
                        }
                    }
                } catch (e) {
                    Core.SEED.warn("[Banner] Failed to fetch world speed:", e);
                }
                return null;
            }
    
            async function ensureWorldSpeed() {
                if (worldSpeed) return true;
    
                worldSpeed = modules.getModuleData(MOD_ID, "worldSpeed", null);
                if (worldSpeed) return true;
    
                worldSpeed = storage.get(RAW_KEY_WORLD_SPEED, null);
                if (worldSpeed) {
                    modules.setModuleData(MOD_ID, "worldSpeed", worldSpeed);
                    return true;
                }
    
                worldSpeed = await fetchWorldUnitSpeed();
                if (!worldSpeed) {
                    worldSpeed = 1;
                    Core.SEED.warn("[Banner] Could not fetch world speed, assuming speed=1");
                }
                return true;
            }
    
            // ── Travel time ────────────────────────────────────────────
            function calculateTravelTimeInSeconds(source, target, unit) {
                if (!worldSpeed || !unit_runtime[unit]) return null;
                const dist = adapter.calculateDistance(source, target);
                return Math.round(dist * (unit_runtime[unit] / worldSpeed) * 60);
            }
    
            function getTravelingUnit(source, target, timeRemainingSeconds) {
                const max = Object.keys(units_speed_sorted).length - 1;
                for (let i = 0; i <= max; i++) {
                    const u = units_speed_sorted[i];
                    const t = calculateTravelTimeInSeconds(source, target, u);
                    if (t != null && t >= timeRemainingSeconds) return u;
                }
                return units_speed_sorted[max] || "snob";
            }
    
            // ── Attack memory ──────────────────────────────────────────
            function getAttackMemoryKey(source, target, arrivalTimestamp) {
                return `${source}->${target}@${arrivalTimestamp}`;
            }
    
            function getStoredAttackMemory() {
                if (_batchMode && _batchMemory) return _batchMemory;
                return storage.get(RAW_KEY_ATTACK_MEMORY, {});
            }
    
            function saveAttackMemory(memory) {
                if (_batchMode) {
                    _batchMemory = memory;
                    _batchMemoryDirty = true;
                    return;
                }
                storage.set(RAW_KEY_ATTACK_MEMORY, memory);
            }
    
            function getOrCreateAttackEntry(
                source, target, arrivalTimestamp, currentTimeRemaining, currentOrderText,
            ) {
                const memory = getStoredAttackMemory();
                const key = getAttackMemoryKey(source, target, arrivalTimestamp);
                const serverNow = Math.floor(getServerNowSeconds());
                const orderText = String(currentOrderText || "").trim();
    
                if (memory[key]) {
                    const cached = memory[key];
                    let updated = { ...cached };
                    let dirty = false;
    
                    if (cached.orderText !== orderText) {
                        updated.orderText = orderText;
                        dirty = true;
                    }
    
                    if (cached.unit === "snob") {
                        const lastWasRenamed =
                            cached.lastRenameText && !isDefaultOrderText(cached.lastRenameText);
                        const currentIsDefault = isDefaultOrderText(orderText);
    
                        if (lastWasRenamed && currentIsDefault) {
                            updated.swapped = true;
                            updated.lastSwappedAt = serverNow;
                            updated.previousRenameText = cached.lastRenameText;
                            updated.lastRenameText = "";
                            dirty = true;
                        } else if (!currentIsDefault) {
                            if (cached.lastRenameText !== orderText) {
                                updated.lastRenameText = orderText;
                                dirty = true;
                            }
                        }
                    }
    
                    if (dirty) {
                        memory[key] = updated;
                        saveAttackMemory(memory);
                    }
                    return { ...updated, key, isNew: false };
                }
    
                const unit = getTravelingUnit(source, target, currentTimeRemaining);
                const travel = calculateTravelTimeInSeconds(source, target, unit) || 0;
                const sentAt = arrivalTimestamp - travel;
    
                const entry = {
                    source,
                    target,
                    unit,
                    arrivalTimestamp,
                    sentAt,
                    firstSeenAt: serverNow,
                    firstSeenTimeRemaining: currentTimeRemaining,
                    orderText,
                    lastRenameText:
                        unit === "snob" && !isDefaultOrderText(orderText) ? orderText : "",
                    swapped: false,
                };
                memory[key] = entry;
                saveAttackMemory(memory);
                return { ...entry, key, isNew: true };
            }
    
            function cleanExpiredAttackMemory() {
                const memory = getStoredAttackMemory();
                const serverNow = Math.floor(getServerNowSeconds());
                let changed = false;
                for (const key of Object.keys(memory)) {
                    if (memory[key].arrivalTimestamp < serverNow - 300) {
                        delete memory[key];
                        changed = true;
                    }
                }
                if (changed) saveAttackMemory(memory);
            }
    
            // ── Ignored origins / attacks ──────────────────────────────
            function getIgnoredOrigins() {
                let data = modules.getModuleData(MOD_ID, "ignoredOrigins", []);
                if (typeof data === "string") {
                    try { data = JSON.parse(data); } catch { data = []; }
                }
                if (!Array.isArray(data)) data = [];
    
                const normalized = [
                    ...new Set(
                        data
                            .map((v) => {
                                const m = String(v || "").match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
                                if (!m) return null;
                                return `${m[1].padStart(3, "0")}|${m[2].padStart(3, "0")}`;
                            })
                            .filter(Boolean),
                    ),
                ];
    
                if (JSON.stringify(normalized) !== JSON.stringify(data)) {
                    modules.setModuleData(MOD_ID, "ignoredOrigins", normalized);
                }
                return normalized;
            }
    
            function setIgnoredOrigins(origins) {
                if (typeof origins === "string") {
                    try { origins = JSON.parse(origins); } catch { origins = []; }
                }
                if (!Array.isArray(origins)) origins = [];
                const normalized = [
                    ...new Set(
                        origins
                            .map((v) => {
                                const m = String(v || "").match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
                                if (!m) return null;
                                return `${m[1].padStart(3, "0")}|${m[2].padStart(3, "0")}`;
                            })
                            .filter(Boolean),
                    ),
                ];
                modules.setModuleData(MOD_ID, "ignoredOrigins", normalized);
            }
    
            function isOriginIgnored(sourceCoords) {
                if (_batchMode) {
                    if (!_batchIgnoredOrigins) _batchIgnoredOrigins = getIgnoredOrigins();
                    return _batchIgnoredOrigins.includes(sourceCoords);
                }
                return getIgnoredOrigins().includes(sourceCoords);
            }
    
            function getIgnoredAttacks() {
                return modules.getModuleData(MOD_ID, "ignoredAttacks", {});
            }
    
            function setAttackIgnored(key, ignored) {
                const map = modules.getModuleData(MOD_ID, "ignoredAttacks", {});
                if (ignored) map[key] = true;
                else delete map[key];
                modules.setModuleData(MOD_ID, "ignoredAttacks", map);
            }
    
            function isAttackIgnored(key, sourceCoords) {
                if (isOriginIgnored(sourceCoords)) return true;
                if (_batchMode) {
                    if (!_batchIgnoredAttacks) _batchIgnoredAttacks = getIgnoredAttacks();
                    return !!_batchIgnoredAttacks[key];
                }
                return !!getIgnoredAttacks()[key];
            }
    
            // ── Audio alert ────────────────────────────────────────────
            function playSnobAlert() {
                const now = Date.now();
                if (now - lastSnobAlertAt < 15000) return;
                lastSnobAlertAt = now;
                try {
                    const ctx = new (window.AudioContext || window.webkitAudioContext)();
                    const gain = ctx.createGain();
                    gain.gain.value = 0.15;
                    gain.connect(ctx.destination);
    
                    [900, 1100, 1400].forEach((freq, i) => {
                        const osc = ctx.createOscillator();
                        osc.type = "sine";
                        osc.frequency.setValueAtTime(freq, ctx.currentTime);
                        osc.frequency.exponentialRampToValueAtTime(
                            freq * 0.85,
                            ctx.currentTime + 2 + i,
                        );
                        osc.connect(gain);
                        osc.start(ctx.currentTime + i * 0.4);
                        osc.stop(ctx.currentTime + 4.6);
                    });
    
                    setTimeout(() => { try { ctx.close(); } catch { } }, 5200);
                } catch { }
            }
    
            // ── Settings persistence ───────────────────────────────────
            function loadSettings() {
                return {
                    filterText: modules.getModuleData(MOD_ID, "filterText", ""),
                    filterType: modules.getModuleData(MOD_ID, "filterType", "attacker"),
                    alarmEnabled: !!modules.getModuleData(MOD_ID, "alarmEnabled", false),
                    countsOnly: !!modules.getModuleData(MOD_ID, "countsOnly", false),
                    showNames: !!modules.getModuleData(MOD_ID, "showNames", false),
                };
            }
    
            // ── Row parsing helpers (delegate to adapter) ──────────────
            function parseCurrentPageAttacks(serverNow) {
                const currentTable = adapter.findAttacksTable();
                if (!currentTable) return [];
                const attacks = [];
                Array.from(currentTable.querySelectorAll("tr"))
                    .slice(1)
                    .forEach((tr) => {
                        const parsed = adapter.parseAttackRow(tr, serverNow);
                        if (parsed) attacks.push(parsed);
                    });
                return attacks;
            }
    
            // ── Attack page loading ────────────────────────────────────
            async function loadAllAttackPages() {
                if (loadingInProgress) return;
    
                const cached = ssCacheGet();
                if (cached && cached.length > 0) {
                    allParsedAttacks = cached;
                    allAttacksLoaded = true;
                    cleanExpiredAttackMemory();
                    buildAttackDisplay();
                    return;
                }
    
                loadingInProgress = true;
                allParsedAttacks = [];
    
                const pageCount = adapter.getAttackPagesCount();
                const serverNow = Math.floor(getServerNowSeconds());
                const villageId =
                    new URLSearchParams(window.location.search).get("village") || "";
    
                adapter.showLoadingIndicator(`Loading attacks... (0/${pageCount} pages)`);
    
                const currentPageAttacks = parseCurrentPageAttacks(serverNow);
                const semaphore = new semaphoreCls(6);
                let pagesLoaded = 1;
                allParsedAttacks = [...currentPageAttacks];
                buildAttackDisplay();
    
                const fetchPage = async (pageIndex) => {
                    try {
                        const res = await fetchImpl(
                            `/game.php?village=${villageId}&s=ally&m=attacks&start=${pageIndex * 50}`,
                            { credentials: "include" },
                        );
                        const html = await res.text();
                        return adapter.parseAttackRowsFromHtml(html, serverNow);
                    } catch {
                        return [];
                    }
                };
    
                const tasks = [];
                for (let i = 1; i < pageCount; i++) {
                    tasks.push(
                        (async () => {
                            await semaphore.acquire();
                            try {
                                const pageAttacks = await fetchPage(i);
                                pagesLoaded++;
                                adapter.updateLoadingIndicator(
                                    `Loading attacks... (${pagesLoaded}/${pageCount} pages)`,
                                );
                                return pageAttacks;
                            } finally {
                                semaphore.release();
                            }
                        })(),
                    );
                }
    
                for (const taskPromise of tasks) {
                    const pageAttacks = await taskPromise;
                    if (pageAttacks.length > 0) {
                        allParsedAttacks.push(...pageAttacks);
                        buildAttackDisplay();
                    }
                }
    
                adapter.removeLoadingIndicator();
                allAttacksLoaded = true;
                loadingInProgress = false;
                ssCacheSave(allParsedAttacks);
                cleanExpiredAttackMemory();
                buildAttackDisplay();
            }
    
            // ── Attack display + filter ────────────────────────────────
            function buildAttackDisplay() {
                const tbody = document.getElementById("kes_attacks_tbody");
                if (!tbody) return;
    
                batchStart();
    
                const serverNow = Math.floor(getServerNowSeconds());
                const showNames = !!modules.getModuleData(MOD_ID, "showNames", false);
    
                allParsedAttacks.sort((a, b) => a.arrivalTimestamp - b.arrivalTimestamp);
    
                _processedAttacks = [];
                for (const attack of allParsedAttacks) {
                    if (attack.arrivalTimestamp < serverNow) continue;
    
                    const entry = getOrCreateAttackEntry(
                        attack.source,
                        attack.target,
                        attack.arrivalTimestamp,
                        attack.timeRemaining,
                        attack.orderText,
                    );
    
                    if (isAttackIgnored(entry.key, attack.source)) continue;
    
                    _processedAttacks.push({
                        attack,
                        entry,
                        key: entry.key,
                        unit: entry.unit,
                        isSnob: entry.unit === "snob",
                        isSwapped: !!entry.swapped,
                        showNames,
                    });
                }
    
                batchFlush();
    
                _lastRenderedRange = null;
                applyFilterAndRender();
            }
    
            function applyFilterAndRender() {
                const { filterText, filterType, countsOnly, alarmEnabled } =
                    adapter.getFilterValues();
                const serverNow = Math.floor(getServerNowSeconds());
    
                _filteredIndices = [];
                let snobCount = 0;
    
                for (let i = 0; i < _processedAttacks.length; i++) {
                    const item = _processedAttacks[i];
                    if (item.attack.arrivalTimestamp < serverNow) continue;
                    if (countsOnly && !item.isSnob) continue;
    
                    if (filterText) {
                        const coord =
                            filterType === "defender"
                                ? item.attack.target
                                : item.attack.source;
    
                        if (!coord.includes(filterText)) {
                            const fullText =
                                `${item.attack.defender} ${item.attack.attacker} ` +
                                `${item.attack.defenderVillage || ""} ` +
                                `${item.attack.attackerVillage || ""} ` +
                                `${item.attack.attackingAlliance || ""} ` +
                                `${item.attack.orderText || ""}`.toLowerCase();
                            if (!fullText.includes(filterText)) continue;
                        }
                    }
    
                    _filteredIndices.push(i);
                    if (item.isSnob) snobCount++;
                }
    
                adapter.setCountDisplay(_filteredIndices.length);
                adapter.setSpacerHeight(_filteredIndices.length);
    
                _lastRenderedRange = null;
                renderNow();
    
                if (snobCount > 0 && alarmEnabled) playSnobAlert();
            }
    
            function renderNow() {
                const result = adapter.renderVisibleRows({
                    items: _processedAttacks,
                    filteredIndices: _filteredIndices,
                    serverNow: Math.floor(getServerNowSeconds()),
                    lastRange: _lastRenderedRange,
                    formatServerTimeOfDayFromUnix,
                });
                _lastRenderedRange = result.lastRange;
            }
    
            // ── Update loop ────────────────────────────────────────────
            function updateDisplay() {
                const serverNow = Math.floor(getServerNowSeconds());
    
                let pruned = false;
                while (_filteredIndices.length > 0) {
                    const firstIdx = _filteredIndices[0];
                    const item = _processedAttacks[firstIdx];
                    if (item && item.attack.arrivalTimestamp < serverNow) {
                        _filteredIndices.shift();
                        pruned = true;
                    } else break;
                }
    
                if (pruned) {
                    adapter.setSpacerHeight(_filteredIndices.length);
                    adapter.setCountDisplay(_filteredIndices.length);
                    _lastRenderedRange = null;
                }
    
                const result = adapter.renderVisibleRows({
                    items: _processedAttacks,
                    filteredIndices: _filteredIndices,
                    serverNow,
                    lastRange: _lastRenderedRange,
                    formatServerTimeOfDayFromUnix,
                });
    
                if (result.skip) {
                    adapter.updateRenderedCountdowns(serverNow);
                } else {
                    _lastRenderedRange = result.lastRange;
                }
    
                const { alarmEnabled } = adapter.getFilterValues();
                if (alarmEnabled) {
                    let hasSnob = false;
                    for (const idx of _filteredIndices) {
                        if (_processedAttacks[idx]?.isSnob) { hasSnob = true; break; }
                    }
                    if (hasSnob) playSnobAlert();
                }
            }
    
            function startLoop() {
                if (intervalId) return;
                intervalId = setInterval(() => updateDisplay(), 1000);
            }
    
            function stopLoop(clearData = false) {
                adapter.hideHover();
                if (intervalId) {
                    clearInterval(intervalId);
                    intervalId = null;
                }
                if (clearData) {
                    allAttacksLoaded = false;
                    loadingInProgress = false;
                    allParsedAttacks = [];
                    _processedAttacks = [];
                    _filteredIndices = [];
                    _lastRenderedRange = null;
                    started = false;
                    ssCacheClear();
                }
            }
    
            // ── Row interaction handlers ───────────────────────────────
            let _currentHoverRow = null;
    
            function onRowMouseOver(e) {
                const tr = e.target.closest("tr[data-pidx]");
                if (!tr || tr === _currentHoverRow) return;
                _currentHoverRow = tr;
    
                const pidx = parseInt(tr.dataset.pidx, 10);
                const item = _processedAttacks[pidx];
                if (!item) return;
    
                const { attack } = item;
                const currentEntry = getOrCreateAttackEntry(
                    attack.source,
                    attack.target,
                    attack.arrivalTimestamp,
                    attack.timeRemaining,
                    attack.orderText,
                );
    
                adapter.showHover(
                    adapter.buildHoverHtml(currentEntry, {
                        getServerNowSeconds,
                        calculateTravelTimeInSeconds,
                        formatServerTimeOfDayFromUnix,
                    }),
                );
            }
    
            function onRowMouseOut(e) {
                const tr = e.target.closest("tr[data-pidx]");
                if (!tr) return;
                const related = e.relatedTarget;
                if (related && tr.contains(related)) return;
                if (_currentHoverRow === tr) _currentHoverRow = null;
                adapter.hideHover();
            }
    
            function onRowClick(e) {
                const link = e.target.closest(".kes-attack-action");
                if (!link) return;
                e.preventDefault();
                const source = link.dataset.source;
                const target = link.dataset.target;
                if (source && target) goToRuntimeCalculator(source, target);
            }
    
            // ── Runtime calculator ─────────────────────────────────────
            function goToRuntimeCalculator(source, target) {
                const prefillData = { source, target, ts: Date.now() };
                modules.setModuleData(MOD_ID, "runtimePrefill", prefillData);
    
                const u = new URL(location.href);
                u.searchParams.set("s", "tools");
                u.searchParams.set("m", "runtime_calculator");
                location.href = u.toString();
            }
    
            function prefillRuntimeCalculator() {
                const data = modules.getModuleData(MOD_ID, "runtimePrefill", null);
                if (!data?.source || !data?.target) return;
                if (Date.now() - (data.ts || 0) > 120000) {
                    modules.setModuleData(MOD_ID, "runtimePrefill", null);
                    return;
                }
    
                adapter.prefillRuntimeCalculator(data);
                modules.setModuleData(MOD_ID, "runtimePrefill", null);
            }
    
            // ── Modals ─────────────────────────────────────────────────
            function showIgnoreOriginsModal() {
                adapter.showIgnoreOriginsModal(getIgnoredOrigins(), {
                    onSave: (origins) => {
                        setIgnoredOrigins(origins);
                        buildAttackDisplay();
                    },
                    onClearAll: () => {
                        modules.setModuleData(MOD_ID, "ignoredAttacks", {});
                        modules.setModuleData(MOD_ID, "ignoredOrigins", []);
                        buildAttackDisplay();
                    },
                });
            }
    
            function showExtractOriginsModal() {
                const origins = [...new Set(allParsedAttacks.map((a) => a.source))].sort();
                adapter.showExtractOriginsModal(origins);
            }
    
            // ── Ignore selected ────────────────────────────────────────
            function ignoreSelectedAttacks() {
                const keys = adapter.getCheckedRowKeys();
                for (const key of keys) setAttackIgnored(key, true);
                buildAttackDisplay();
            }
    
            // ── UI construction ────────────────────────────────────────
            function attachListeners() {
                detachScrollHandler = () => {
                    if (_scrollRafHandler) {
                        cancelAnimationFrame(_scrollRafHandler);
                        _scrollRafHandler = null;
                    }
                };
    
                detachScroll = adapter.attachScrollListener(onScroll);
                detachTbody = adapter.attachTbodyListeners({
                    onMouseOver: onRowMouseOver,
                    onMouseOut: onRowMouseOut,
                    onClick: onRowClick,
                });
            }
    
            let _scrollRafHandler = null;
    
            function onScroll() {
                if (_scrollRafHandler) return;
                _scrollRafHandler = requestAnimationFrame(() => {
                    _scrollRafHandler = null;
                    renderNow();
                });
            }
    
            // ── Module init ────────────────────────────────────────────
            async function initModule() {
                initServerUtcOffset();
                adapter.ensureHoverBox();
    
                const originalTable = adapter.findAttacksTable();
                if (!originalTable) return;
    
                if (!document.getElementById("kes_attacks_wrapper")) {
                    adapter.mountCustomUI(originalTable, {
                        onFilterInput: (v) => {
                            modules.setModuleData(MOD_ID, "filterText", v);
                            applyFilterAndRender();
                        },
                        onFilterTypeChange: (v) => {
                            modules.setModuleData(MOD_ID, "filterType", v);
                            applyFilterAndRender();
                        },
                        onAlarmChange: (v) => {
                            modules.setModuleData(MOD_ID, "alarmEnabled", v);
                        },
                        onCountsOnlyChange: (v) => {
                            modules.setModuleData(MOD_ID, "countsOnly", v);
                            applyFilterAndRender();
                        },
                        onShowNamesChange: (v) => {
                            modules.setModuleData(MOD_ID, "showNames", v);
                            buildAttackDisplay();
                        },
                        onIgnoreSelected: ignoreSelectedAttacks,
                        onManageOrigins: showIgnoreOriginsModal,
                        onExtractOrigins: showExtractOriginsModal,
                        onRefresh: () => {
                            ssCacheClear();
                            allAttacksLoaded = false;
                            loadingInProgress = false;
                            allParsedAttacks = [];
                            _processedAttacks = [];
                            _filteredIndices = [];
                            loadAllAttackPages();
                        },
                    });
    
                    adapter.applySettings(loadSettings());
                    attachListeners();
                }
    
                await ensureWorldSpeed();
                if (!allAttacksLoaded && !loadingInProgress) {
                    await loadAllAttackPages();
                }
    
                startLoop();
            }
    
            // ── Tick ───────────────────────────────────────────────────
            function tick(ctx) {
                const isAllyAttacks = ctx.s === "ally" && ctx.m === "attacks";
                const isRuntimeCalc = ctx.s === "tools" && ctx.m === "runtime_calculator";
    
                if (!isAllyAttacks && !isRuntimeCalc) return;
    
                if (isRuntimeCalc) {
                    stopLoop(false);
                    setTimeout(prefillRuntimeCalculator, 400);
                    return;
                }
    
                if (!started) {
                    started = true;
                    initModule();
                } else {
                    startLoop();
                }
            }
    
            // ── Destroy ────────────────────────────────────────────────
            function destroy() {
                stopLoop(true);
    
                if (detachScroll) { try { detachScroll(); } catch { } detachScroll = null; }
                if (detachTbody) { try { detachTbody(); } catch { } detachTbody = null; }
                if (detachScrollHandler) { try { detachScrollHandler(); } catch { } detachScrollHandler = null; }
    
                adapter.cleanup();
    
                allAttacksLoaded = false;
                loadingInProgress = false;
                allParsedAttacks = [];
                _processedAttacks = [];
                _filteredIndices = [];
                _lastRenderedRange = null;
                _currentHoverRow = null;
                started = false;
                worldSpeed = null;
            }
    
            return { tick, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createAttacksFlagBannerFeature = createAttacksFlagBannerFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/attack-planner/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/attack-planner/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const MOD_ID = "attackPlanner";
        const MIN_ATTACK_DELAY_MS = 700;
        const SCHED_WINDOW = 10;
    
        /**
         * Attack Planner — single-adapter feature.
         *
         * Owns: server time offset, Web Worker timers, prefetch cache, burst
         * groups, scheduled/fired sets, send-mode map, panel open/close,
         * planner-run + cleaner-run loops.
         */
        function createAttackPlannerFeature({ adapter, storage, modules }) {
            // ── Storage helpers ────────────────────────────────────────
            const storageSetTimers = {};
    
            function debouncedStorageSet(key, value, delay = 200) {
                if (storageSetTimers[key]) clearTimeout(storageSetTimers[key]);
                storageSetTimers[key] = setTimeout(() => storageSet(key, value), delay);
            }
    
            function storageGet(key, fb = "") {
                return modules.getModuleData(MOD_ID, key, fb);
            }
            function storageSet(key, value) {
                modules.setModuleData(MOD_ID, key, value);
            }
            function getJson(key, fb) {
                const raw = modules.getModuleData(MOD_ID, key, null);
                if (raw === null) return fb;
                try {
                    return typeof raw === "string" ? JSON.parse(raw) : raw;
                } catch {
                    return fb;
                }
            }
            function setJson(key, value) {
                modules.setModuleData(MOD_ID, key, JSON.stringify(value));
            }
    
            function isDebug() {
                return storageGet("debug", "0") === "1";
            }
    
            // ── Server time ────────────────────────────────────────────
            let _serverOff = 0;
            let lastOffsetCheck = 0;
    
            function recalcServerOffset() {
                try {
                    const t = document.getElementById("servertime")?.textContent?.trim();
                    const m = t?.match(/(\d{1,2}):(\d{2}):(\d{2})/);
                    if (!m) return false;
                    const now = Date.now();
                    const sv = new Date(now);
                    sv.setHours(+m[1], +m[2], +m[3], 0);
                    let d = sv - now;
                    if (d > 43200000) d -= 86400000;
                    if (d < -43200000) d += 86400000;
                    _serverOff = d;
                    debugLog("TIME", `Server offset updated: ${d}ms`);
                    return true;
                } catch (e) {
                    addLog("Server time parse error", true, e);
                    return false;
                }
            }
    
            function recalcServerOffsetIfNeeded() {
                if (Date.now() - lastOffsetCheck > 1000) {
                    recalcServerOffset();
                    lastOffsetCheck = Date.now();
                }
            }
    
            function serverNow() {
                return Date.now() + _serverOff;
            }
    
            // ── Final send delay (rate limiting) ───────────────────────
            let lastFinalSendTime = 0;
            async function enforceFinalSendDelay() {
                const now = Date.now();
                const elapsed = now - lastFinalSendTime;
                if (elapsed < MIN_ATTACK_DELAY_MS) {
                    await new Promise((resolve) =>
                        setTimeout(resolve, MIN_ATTACK_DELAY_MS - elapsed),
                    );
                }
                lastFinalSendTime = Date.now();
            }
    
            // ── Fired set ──────────────────────────────────────────────
            let firedSetCache = null;
            function getFiredIds() {
                if (!firedSetCache) {
                    const raw = modules.getModuleData(MOD_ID, "fired", []);
                    firedSetCache = new Set(Array.isArray(raw) ? raw : []);
                }
                return firedSetCache;
            }
            function markFired(uid) {
                firedSetCache.add(String(uid));
                modules.setModuleData(MOD_ID, "fired", [...firedSetCache].slice(-100));
            }
            function hasFired(uid) {
                return getFiredIds().has(String(uid));
            }
    
            // ── Web Worker precise timers ──────────────────────────────
            let timerWorker = null;
            const workerCallbacks = new Map();
            let workerIdCounter = 0;
            const activeTimers = new Set();
    
            function initWorker() {
                if (timerWorker) return;
                const blob = new Blob(
                    [`const timers={};
                    self.onmessage=function(e){
                        if(e.data.cmd==='start'){
                            timers[e.data.id]=setTimeout(()=>{self.postMessage(e.data.id);delete timers[e.data.id];},e.data.ms);
                        }else if(e.data.cmd==='clear'){
                            clearTimeout(timers[e.data.id]);delete timers[e.data.id];
                        }
                    };`],
                    { type: "application/javascript" },
                );
                timerWorker = new Worker(URL.createObjectURL(blob));
                timerWorker.onmessage = (e) => {
                    const id = e.data;
                    if (workerCallbacks.has(id)) {
                        workerCallbacks.get(id)();
                        workerCallbacks.delete(id);
                        activeTimers.delete(id);
                    }
                };
            }
    
            function preciseTimeout(cb, ms) {
                if (destroyed) return 0;
                initWorker();
                if (!timerWorker) return 0;
                const id = ++workerIdCounter;
                workerCallbacks.set(id, cb);
                activeTimers.add(id);
                timerWorker.postMessage({ cmd: "start", id, ms });
                return id;
            }
    
            function clearPreciseTimeout(id) {
                if (!timerWorker) return;
                timerWorker.postMessage({ cmd: "clear", id });
                workerCallbacks.delete(id);
                activeTimers.delete(id);
            }
    
            // ── Send-mode map ──────────────────────────────────────────
            function loadSendModeMap() {
                const map = modules.getModuleData(MOD_ID, "sendModeMap", {});
                return map && typeof map === "object" && !Array.isArray(map) ? map : {};
            }
            function saveSendModeMap(map) {
                const keys = Object.keys(map);
                if (keys.length > 500) {
                    for (const k of keys.slice(0, keys.length - 500)) delete map[k];
                }
                modules.setModuleData(MOD_ID, "sendModeMap", map);
            }
    
            function serializeTroops(troopsObj) {
                return adapter.TROOP_KEYS
                    .filter((k) => troopsObj[k] && String(troopsObj[k]) !== "0")
                    .map((k) => k + "=" + troopsObj[k])
                    .join("&");
            }
            function serializeTroopsFromUrl(urlParams) {
                return adapter.TROOP_KEYS
                    .filter((k) => urlParams.get(k) && urlParams.get(k) !== "0")
                    .map((k) => k + "=" + urlParams.get(k))
                    .join("&");
            }
    
            function addToSendModeMap(sx, sy, tx, ty, h, m, s, mode, kata, troopsObj) {
                const ts = serializeTroops(troopsObj);
                const key = `${sx}|${sy}|${tx}|${ty}|${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}|${ts}`;
                const map = loadSendModeMap();
                map[key] = mode + "|" + (kata || "main");
                saveSendModeMap(map);
            }
    
            function lookupSendMode(sx, sy, tx, ty, arrivalText, urlParams) {
                const map = loadSendModeMap();
                const am = (arrivalText || "").match(/(\d{1,2}):(\d{2}):(\d{2})/);
                if (am) {
                    const ts = serializeTroopsFromUrl(urlParams);
                    const k = `${sx}|${sy}|${tx}|${ty}|${am[1].padStart(2, "0")}:${am[2]}:${am[3]}|${ts}`;
                    if (map[k]) {
                        const parts = map[k].split("|");
                        return { mode: parts[0], kata: parts[1] || "main" };
                    }
                }
                return { mode: "attack", kata: "main" };
            }
    
            // ── Executor thresholds ────────────────────────────────────
            function getEarlyMs() {
                return Math.max(0, Math.min(2000, parseInt(storageGet("earlyMs", "300"), 10) || 300));
            }
            function getArThreshMs() {
                return Math.max(5000, Math.min(300000, parseInt(storageGet("arThresh", "20000"), 10) || 20000));
            }
            function getPrefetchMs() {
                return Math.max(1000, Math.min(10000, parseInt(storageGet("prefetchMs", "3000"), 10) || 3000));
            }
            function getStaggerMs() {
                return Math.max(0, Math.min(200, parseInt(storageGet("staggerMs", "30"), 10) || 30));
            }
    
            // ── Runtime collections ────────────────────────────────────
            let started = false;
            let plannerRunning = false;
            let plannerStop = false;
            let autoRefreshOn = false;
            let autoRefTimer = null;
    
            const scheduledIds = new Set();
            const prefetchCache = (() => {
                const map = new Map();
                const MAX = 50;
                const origSet = map.set.bind(map);
                map.set = (key, value) => {
                    if (map.size >= MAX && !map.has(key)) {
                        const firstKey = map.keys().next().value;
                        map.delete(firstKey);
                    }
                    return origSet(key, value);
                };
                return map;
            })();
            const prefetchInFlight = new Set();
            const burstGroups = new Map();
            const pendingBursts = new Set();
    
            let lastParsedRows = [];
            let lastParsedTime = 0;
    
            function getCachedPlannerRows() {
                if (Date.now() - lastParsedTime > 100) {
                    lastParsedRows = adapter.parsePlannerRows(serverNow, lookupSendMode);
                    lastParsedTime = Date.now();
                }
                return lastParsedRows;
            }
    
            // ── Panel state ────────────────────────────────────────────
            let panelHandles = null;
            let panelOpen = false;
            let destroyPending = false;
    
            function loadSavedState() {
                return {
                    panelPos: getJson("panelPos", {}),
                    fontSize: storageGet("fontSize", "12"),
                    activeTab: storageGet("activeTab", "planner"),
                    targets: storageGet("targets", ""),
                    delay: storageGet("delay", "80"),
                    sendMode: storageGet("sendMode", "attack"),
                    kataTarget: storageGet("kataTarget", "main"),
                    useKata: storageGet("useKata", "0"),
                    startMode: storageGet("startMode", "dropdown"),
                    multi: storageGet("multi", "0"),
                    multiSel: storageGet("multiSel", ""),
                    autoref: storageGet("autoref", "0"),
                    earlyMs: storageGet("earlyMs", "300"),
                    prefetchMs: storageGet("prefetchMs", "3000"),
                    staggerMs: storageGet("staggerMs", "30"),
                    arThresh: storageGet("arThresh", "20000"),
                    hlMode: storageGet("hlMode", "target"),
                    hlRules: getJson("hlRules", []),
                };
            }
    
            function ensurePanel() {
                if (panelHandles) return;
                const defaults = adapter.readFormDefaults();
                if (!defaults) return;
    
                const savedState = loadSavedState();
    
                panelHandles = adapter.mountPanel({
                    defaults,
                    savedState,
    
                    onClose: () => { panelOpen = false; },
                    onSavePanelPos: (left, top, w, h) => {
                        setJson("panelPos", { left, top, w, h });
                    },
                    onSaveSetting: (k, v) => debouncedStorageSet(k, v),
                    onSaveHlRules: (rules) => setJson("hlRules", rules),
    
                    onPlan1: () => runPlan(true),
                    onPlanAll: () => runPlan(false),
                    onStop: () => { plannerStop = true; },
                    onCopyPage: () => copyPageToPanel(),
    
                    onStartSelChanged: (x, y) => {
                        const sx = adapter.el("ap2_sx");
                        const sy = adapter.el("ap2_sy");
                        if (sx) sx.value = String(x);
                        if (sy) sy.value = String(y);
                    },
    
                    onAutoRefToggle: () => setAutoRefresh(!autoRefreshOn),
    
                    onCleanerStart: () => startCleaner(),
    
                    onAddHlRule: () => addHlRule(),
                    onClearHlRules: () => {
                        setJson("hlRules", []);
                        adapter.renderHlRows([]);
                        adapter.clearHighlights();
                    },
                    onHighlightChanged: () => scheduleHighlight(),
    
                    getAlias: (coordStr) => {
                        const api = window.__SEED_LocalAliases;
                        return api?.resolveByCoords ? api.resolveByCoords(coordStr) : null;
                    },
    
                    getOwnlistOptions: () => {
                        const opts = [...defaults.ownlist.querySelectorAll("option")];
                        const api = window.__SEED_LocalAliases;
                        return opts.map((o) => {
                            const coordMatch = (o.value || "").match(/^(\d+)\|(\d+)$/);
                            let label = o.textContent;
                            if (coordMatch && api?.resolveByCoords) {
                                const coordKey = `${coordMatch[1]}|${coordMatch[2]}`;
                                const alias = api.resolveByCoords(coordKey);
                                if (alias) label = alias + " (" + coordKey + ")";
                            }
                            return { value: o.value, label };
                        });
                    },
                });
    
                // Set panel open state from storage
                panelOpen = true;
    
                // Restore log lines from storage
                const restoredLogs = getJson("logLines", []);
                if (restoredLogs.length) {
                    adapter.appendLog(restoredLogs.map((l) => ({
                        msg: l.msg,
                        isErr: l.isErr,
                        ts: new Date(l.ts),
                    })));
                }
    
                // Restore autoref state if saved on
                if (savedState.autoref === "1") setAutoRefresh(true);
            }
    
            function togglePanel() {
                if (!panelHandles) {
                    ensurePanel();
                    return;
                }
                panelHandles.toggleVisibility();
                panelOpen = panelHandles._panel.classList.contains("seed-ap-visible");
            }
    
            // ── Copy page → panel ──────────────────────────────────────
            function copyPageToPanel() {
                const f = adapter.getPlannerForm();
                if (!f) return;
                const sx = adapter.el("ap2_sx");
                const sy = adapter.el("ap2_sy");
                if (sx) sx.value = f.querySelector('input[name="start_x"]')?.value || "";
                if (sy) sy.value = f.querySelector('input[name="start_y"]')?.value || "";
    
                for (const [field, name] of [
                    ["ap2_day", "day"], ["ap2_month", "month"], ["ap2_year", "year"],
                    ["ap2_hour", "hour"], ["ap2_min", "minute"], ["ap2_sec", "second"],
                ]) {
                    const e = adapter.el(field);
                    if (e) e.value = f.querySelector(`input[name="${name}"]`)?.value || "";
                }
    
                for (const k of adapter.TROOP_KEYS) {
                    const e = adapter.el("ap2_t_" + k);
                    if (e) e.value = f.querySelector(`input[name="${k}"]`)?.value || "0";
                }
            }
    
            // ── Planner run loop ───────────────────────────────────────
            async function runPlan(onlyOne) {
                if (plannerRunning) return;
    
                const defaults = adapter.readFormDefaults();
                if (!defaults?.action) {
                    panelHandles?.setPlannerStatus("Form not found.", true);
                    return;
                }
    
                const arrival = {
                    day: adapter.el("ap2_day")?.value,
                    month: adapter.el("ap2_month")?.value,
                    year: adapter.el("ap2_year")?.value,
                    hour: adapter.el("ap2_hour")?.value,
                    minute: adapter.el("ap2_min")?.value,
                    second: adapter.el("ap2_sec")?.value,
                };
                if (!arrival.day || !arrival.month || !arrival.year ||
                    !arrival.hour || !arrival.minute || !arrival.second) {
                    panelHandles?.setPlannerStatus("Arrival incomplete.", true);
                    return;
                }
    
                const troops = {};
                for (const k of adapter.TROOP_KEYS) {
                    troops[k] = parseInt(adapter.el("ap2_t_" + k)?.value || "0", 10) || 0;
                }
    
                const { targets, bad } = parseTargets(adapter.el("ap2_targets")?.value);
                if (!targets.length) {
                    panelHandles?.setPlannerStatus("No targets.", true);
                    return;
                }
    
                const starts = getStarts();
                if (!starts.length) {
                    panelHandles?.setPlannerStatus("No start.", true);
                    return;
                }
    
                const sendMode = adapter.el("ap2_sendmode")?.value || "attack";
                const kataTarget = adapter.el("ap2_use_kata")?.checked
                    ? adapter.el("ap2_katatarget")?.value || "main"
                    : "main";
    
                const tgts = onlyOne ? targets.slice(0, 1) : targets;
                const delayMs = Math.max(
                    MIN_ATTACK_DELAY_MS,
                    parseInt(adapter.el("ap2_delay")?.value || "0", 10) || 0,
                );
                const total = starts.length * tgts.length;
    
                plannerRunning = true;
                plannerStop = false;
                panelHandles?.setPlannerButtons({
                    planAllDisabled: true,
                    test1Disabled: true,
                    stopDisabled: false,
                });
                panelHandles?.setPlannerProgress(0, total);
                panelHandles?.setPlannerStatus(
                    `Working… ${sendMode === "silentspy" ? "👁" : sendMode === "support" ? "🛡" : "⚔"}`,
                );
    
                let done = 0;
                let ok = 0;
    
                try {
                    for (const s of starts) {
                        for (const t of tgts) {
                            if (plannerStop) throw new Error("Stopped");
    
                            const fd = new FormData();
                            fd.set("start_x", String(s.x));
                            fd.set("start_y", String(s.y));
                            fd.set("target_x", String(t.x));
                            fd.set("target_y", String(t.y));
                            fd.set("day", arrival.day);
                            fd.set("month", arrival.month);
                            fd.set("year", arrival.year);
                            fd.set("hour", arrival.hour);
                            fd.set("minute", arrival.minute);
                            fd.set("second", arrival.second);
                            for (const k of adapter.TROOP_KEYS) fd.set(k, String(troops[k] ?? 0));
                            if (sendMode === "silentspy") fd.set("ram", "1");
    
                            const r = await fetch(defaults.action, {
                                method: "POST",
                                body: fd,
                                credentials: "include",
                            });
                            done++;
                            if (r.ok) {
                                ok++;
                                const mapTroops =
                                    sendMode === "silentspy" ? { ...troops, ram: 1 } : troops;
                                addToSendModeMap(
                                    s.x, s.y, t.x, t.y,
                                    arrival.hour, arrival.minute, arrival.second,
                                    sendMode, kataTarget, mapTroops,
                                );
                            }
                            panelHandles?.setPlannerProgress(done, total);
                            panelHandles?.setPlannerStatus(
                                `${done}/${total} ${sendMode === "silentspy" ? "👁" : sendMode === "support" ? "🛡" : "⚔"}`,
                            );
                            if (delayMs && done < total) {
                                await new Promise((r) => setTimeout(r, delayMs));
                            }
                        }
                    }
                    saveSendModeMap(loadSendModeMap());
                    panelHandles?.setPlannerStatus(
                        `Done: ${ok}/${total} as ${sendMode === "silentspy" ? "👁 Silent Spy" : sendMode === "support" ? "🛡 Support" : "⚔ Attack"}`,
                    );
                    if (!onlyOne) setTimeout(() => location.reload(), 600);
                } catch (e) {
                    panelHandles?.setPlannerStatus(
                        e.message === "Stopped" ? "Stopped." : `Error: ${e.message}`,
                        e.message !== "Stopped",
                    );
                } finally {
                    plannerRunning = false;
                    plannerStop = false;
                    panelHandles?.setPlannerButtons({
                        planAllDisabled: false,
                        test1Disabled: false,
                        stopDisabled: true,
                    });
                }
            }
    
            function getStarts() {
                if (adapter.el("ap2_multi")?.checked) {
                    return [
                        ...(adapter.el("ap2_multibox")?.querySelectorAll(
                            'input[data-coords="1"]:checked',
                        ) || []),
                    ]
                        .map((c) => {
                            const m = (c.value || "").match(/^(\d+)\|(\d+)$/);
                            return m ? { x: +m[1], y: +m[2] } : null;
                        })
                        .filter(Boolean);
                }
                const sx = +adapter.el("ap2_sx")?.value;
                const sy = +adapter.el("ap2_sy")?.value;
                return Number.isFinite(sx) && Number.isFinite(sy) ? [{ x: sx, y: sy }] : [];
            }
    
            function parseTargets(raw) {
                const out = [];
                const bad = [];
                for (const line of String(raw || "")
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean)) {
                    const m = line.match(/^(\d+)\s*[|,\s]\s*(\d+)$/);
                    if (m) out.push({ x: +m[1], y: +m[2] });
                    else bad.push(line);
                }
                return { targets: out, bad };
            }
    
            // ── Auto-refresh ───────────────────────────────────────────
            function setAutoRefresh(on) {
                autoRefreshOn = on;
                debouncedStorageSet("autoref", on ? "1" : "0");
                panelHandles?.setAutoRefLabel(on);
                debugLog("AUTOREF", on ? "Enabled" : "Disabled");
    
                if (on && !autoRefTimer) {
                    autoRefTimer = setInterval(() => {
                        if (!autoRefreshOn) return;
                        const next = getNextAttackMs();
                        const th = getArThreshMs();
                        if (next > th) {
                            addLog(`🔄 Auto-refresh (next in ${Math.round(next / 1000)}s)`);
                            setTimeout(() => location.reload(), 300);
                        }
                    }, 5000);
                }
                if (!on && autoRefTimer) {
                    clearInterval(autoRefTimer);
                    autoRefTimer = null;
                }
            }
    
            function getNextAttackMs() {
                let soonest = Infinity;
                for (const tr of document.querySelectorAll("table.borderlist tr")) {
                    const cells = tr.querySelectorAll("td");
                    if (cells.length < 5) continue;
                    if (!tr.querySelector('a[href*="build_barracks"][href*="send_x"]')) continue;
                    if ((cells[5]?.textContent || "").toLowerCase().includes("overdue")) continue;
                    const m = (cells[3]?.textContent || "").match(/(\d{1,2}):(\d{2}):(\d{2})/);
                    if (!m) continue;
                    const t = new Date(serverNow());
                    t.setHours(+m[1], +m[2], +m[3], 0);
                    const d = t - serverNow();
                    if (d < -5000) continue;
                    if (d < soonest) soonest = d;
                }
                return soonest === Infinity ? Infinity : Math.max(0, soonest);
            }
    
            // ── Log ────────────────────────────────────────────────────
            const logBuffer = [];
            let logFlushScheduled = false;
    
            function addLog(msg, isErr = false, extra = null) {
                logBuffer.push({ msg: String(msg), isErr, ts: new Date() });
                if (!logFlushScheduled) {
                    logFlushScheduled = true;
                    requestAnimationFrame(flushLog);
                }
                if (isDebug()) {
                    const prefix = isErr ? "❌" : "ℹ️";
                    console.groupCollapsed(`${prefix} ${msg}`);
                    if (extra) console.log("Extra:", extra);
                    if (isErr && extra instanceof Error) console.error(extra);
                    console.groupEnd();
                }
            }
    
            function flushLog() {
                panelHandles?._panel && adapter.appendLog(logBuffer.slice());
                // Persist a rolling window of last 40 lines
                try {
                    const existing = getJson("logLines", []);
                    const merged = [...logBuffer, ...existing].slice(0, 40);
                    setJson("logLines", merged.map((l) => ({
                        msg: l.msg,
                        isErr: l.isErr,
                        ts: l.ts.getTime?.() ?? l.ts,
                    })));
                } catch { }
                logBuffer.length = 0;
                logFlushScheduled = false;
            }
    
            function debugLog(tag, msg, data = null) {
                if (!isDebug()) return;
                addLog(`[DEBUG-${tag}] ${msg}`, false, data);
            }
    
            // ── Prefetch ───────────────────────────────────────────────
            function buildSubSendUrl(hrefUrl) {
                const v = hrefUrl.searchParams.get("village") || "";
                const av = hrefUrl.searchParams.get("av") || "";
                return (
                    `${location.origin}/?village=${v}&s=build_barracks&m=command&sub=send` +
                    (av ? `&av=${av}` : "")
                );
            }
    
            async function prefetchToken(row) {
                if (prefetchCache.has(row.uid) || prefetchInFlight.has(row.uid)) {
                    debugLog("PREFETCH", `Skip uid=${row.uid} (already cached/in flight)`);
                    return;
                }
                prefetchInFlight.add(row.uid);
    
                const u = new URL(row.href.startsWith("http") ? row.href : location.origin + row.href);
                const sx = u.searchParams.get("send_x") || "0";
                const sy = u.searchParams.get("send_y") || "0";
    
                const fd1 = new URLSearchParams();
                for (const k of adapter.TROOP_KEYS) fd1.set(k, u.searchParams.get(k) || "0");
                fd1.set("send_x", sx);
                fd1.set("send_y", sy);
    
                if (row.sendMode === "silentspy") {
                    fd1.set("espy", "Spy");
                    fd1.set("ram", "0");
                } else if (row.sendMode === "support") {
                    fd1.set("support", "Support");
                    fd1.set("espy", "");
                } else {
                    fd1.set("attack", "Attack");
                    fd1.set("espy", "");
                }
                fd1.set("transport", "none");
    
                addLog(`🔍 Prefetching uid=${row.uid} [${row.sendMode}]`);
                debugLog("PREFETCH", `Start uid=${row.uid}`, { coords: `(${sx}|${sy})`, sendMode: row.sendMode });
    
                try {
                    const pStart = performance.now();
                    const r = await fetch(buildSubSendUrl(u), {
                        method: "POST",
                        credentials: "include",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body: fd1.toString(),
                    });
                    const pEnd = performance.now();
                    const ping = Math.round((pEnd - pStart) / 2);
                    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    
                    const html = await r.text();
                    const am = html.match(/action="([^"]*a=sendTroop[^"]*)"/);
                    if (!am) {
                        addLog(`❌ No sendTroop uid=${row.uid}`, true);
                        prefetchInFlight.delete(row.uid);
                        debugLog("PREFETCH", `Fail – no form action`, { htmlSnippet: html.substring(0, 200) });
                        return;
                    }
    
                    const fullUrl = ((x) => (x.startsWith("http") ? x : location.origin + x))(
                        am[1].replace(/&amp;/g, "&"),
                    );
                    const doc = new DOMParser().parseFromString(html, "text/html");
                    const cf = doc.querySelector('form[action*="a=sendTroop"]');
                    const fd2 = new URLSearchParams();
    
                    if (cf) {
                        for (const i of cf.querySelectorAll("input")) {
                            const n = i.getAttribute("name");
                            const vl = i.getAttribute("value") || "";
                            if (n) fd2.set(n, vl);
                        }
                        fd2.set("kata_target", row.kataTarget || "main");
                        for (const k of adapter.TROOP_KEYS) {
                            const vv = u.searchParams.get(k);
                            if (vv && vv !== "0") fd2.set(k, vv);
                        }
                        fd2.set("send_x", sx);
                        fd2.set("send_y", sy);
                        if (row.sendMode === "silentspy") {
                            fd2.set("espy", "Spy");
                            fd2.delete("attack");
                            fd2.delete("support");
                            fd2.set("ram", "0");
                        }
                    } else {
                        for (const k of adapter.TROOP_KEYS) fd2.set(k, u.searchParams.get(k) || "0");
                        fd2.set("send_x", sx);
                        fd2.set("send_y", sy);
                        fd2.set("kata_target", row.kataTarget || "main");
                        if (row.sendMode === "silentspy") {
                            fd2.set("espy", "Spy");
                            fd2.delete("attack");
                            fd2.delete("support");
                            fd2.set("ram", "0");
                        } else if (row.sendMode === "support") {
                            fd2.delete("attack");
                            fd2.set("support", "1");
                            fd2.set("espy", "");
                        } else {
                            fd2.delete("support");
                            fd2.set("attack", "1");
                            fd2.set("espy", "");
                        }
                        fd2.set("transport", "none");
                    }
    
                    prefetchCache.set(row.uid, {
                        fullUrl,
                        formData: fd2,
                        uid: row.uid,
                        sendMode: row.sendMode,
                        coords: `(${sx}|${sy})`,
                        ping,
                    });
                    addLog(`✅ Cached uid=${row.uid} [${row.sendMode} | 🎯 ${adapter.KATA_TARGETS[row.kataTarget] || row.kataTarget}] (Ping: ${ping}ms)`);
                    debugLog("PREFETCH", `Success uid=${row.uid}`, { ping, coords: `(${sx}|${sy})` });
                } catch (e) {
                    addLog(`❌ Pre-fetch fail uid=${row.uid}: ${e.message}`, true);
                    debugLog("PREFETCH", `Error uid=${row.uid}`, e);
                }
                prefetchInFlight.delete(row.uid);
            }
    
            // ── Fire from cache ────────────────────────────────────────
            async function fireFromCache(uid) {
                const c = prefetchCache.get(uid);
                if (!c) {
                    addLog(`⚠️ fireFromCache: no cache for uid=${uid}`, true);
                    debugLog("FIRE-CACHE", `Miss uid=${uid}`);
                    return false;
                }
                debugLog("FIRE-CACHE", `Attempt uid=${uid}`, { fullUrl: c.fullUrl, coords: c.coords });
                try {
                    await enforceFinalSendDelay();
                    const r = await fetch(c.fullUrl, {
                        method: "POST",
                        credentials: "include",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body: c.formData.toString(),
                    });
                    const icon = c.sendMode === "silentspy" ? "👁" : c.sendMode === "support" ? "🛡" : "⚔";
                    addLog(
                        r.ok || r.redirected
                            ? `✅ Sent! uid=${uid} → ${c.coords} [${icon} ${c.sendMode}]`
                            : `⚠️ HTTP ${r.status} uid=${uid}`,
                    );
                    prefetchCache.delete(uid);
                    scheduledIds.delete(uid);
                    debugLog("FIRE-CACHE", `Done uid=${uid} status=${r.status}`, { redirected: r.redirected });
                    return r.ok || r.redirected;
                } catch (e) {
                    addLog(`❌ Fire cache fail uid=${uid}: ${e.message}`, true);
                    debugLog("FIRE-CACHE", `Exception uid=${uid}`, e);
                    prefetchCache.delete(uid);
                    scheduledIds.delete(uid);
                    return false;
                }
            }
    
            // ── Fallback fire (full two-step) ──────────────────────────
            async function fallbackFire(href, uid, mode = "attack", kataTarget = "main") {
                const u = new URL(href.startsWith("http") ? href : location.origin + href);
                const sx = u.searchParams.get("send_x") || "0";
                const sy = u.searchParams.get("send_y") || "0";
                const modeIcon = mode === "silentspy" ? "👁" : mode === "support" ? "🛡" : "⚔";
                addLog(`⏳ Fallback uid=${uid} [${modeIcon} ${mode}${mode !== "silentspy" ? " | 🎯 " + (adapter.KATA_TARGETS[kataTarget] || kataTarget) : ""}]`);
                debugLog("FALLBACK", `Start uid=${uid}`, { coords: `(${sx}|${sy})`, mode, kataTarget });
    
                const fd1 = new URLSearchParams();
                for (const k of adapter.TROOP_KEYS) fd1.set(k, u.searchParams.get(k) || "0");
                fd1.set("send_x", sx);
                fd1.set("send_y", sy);
                if (mode === "silentspy") {
                    fd1.set("espy", "Spy");
                    fd1.delete("attack");
                    fd1.delete("support");
                    fd1.set("ram", "0");
                } else if (mode === "support") {
                    fd1.delete("attack");
                    fd1.set("support", "1");
                } else {
                    fd1.delete("support");
                    fd1.set("attack", "1");
                }
                fd1.set("transport", "none");
    
                try {
                    await enforceFinalSendDelay();
                    const r1 = await fetch(buildSubSendUrl(u), {
                        method: "POST",
                        credentials: "include",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body: fd1.toString(),
                    });
                    if (!r1.ok) {
                        addLog(`❌ Fallback step1 HTTP ${r1.status} uid=${uid}`, true);
                        debugLog("FALLBACK", `Step1 error uid=${uid}`, { status: r1.status });
                        return;
                    }
                    const html = await r1.text();
                    const am = html.match(/action="([^"]*a=sendTroop[^"]*)"/);
                    if (!am) {
                        addLog(`❌ No sendTroop form in fallback uid=${uid}`, true);
                        debugLog("FALLBACK", `No form action`, { htmlSnippet: html.substring(0, 200) });
                        return;
                    }
    
                    const fullUrl = ((x) => (x.startsWith("http") ? x : location.origin + x))(
                        am[1].replace(/&amp;/g, "&"),
                    );
                    const doc = new DOMParser().parseFromString(html, "text/html");
                    const cf = doc.querySelector('form[action*="a=sendTroop"]');
                    const fd2 = new URLSearchParams();
    
                    if (cf) {
                        for (const i of cf.querySelectorAll("input")) {
                            const n = i.getAttribute("name");
                            const vl = i.getAttribute("value") || "";
                            if (n) fd2.set(n, vl);
                        }
                        fd2.set("kata_target", kataTarget || "main");
                        for (const k of adapter.TROOP_KEYS) {
                            const vv = u.searchParams.get(k);
                            if (vv && vv !== "0") fd2.set(k, vv);
                        }
                        fd2.set("send_x", sx);
                        fd2.set("send_y", sy);
                        if (mode === "silentspy") {
                            fd2.set("espy", "Spy");
                            fd2.delete("attack");
                            fd2.delete("support");
                            fd2.set("ram", "0");
                        }
                    } else {
                        for (const k of adapter.TROOP_KEYS) fd2.set(k, u.searchParams.get(k) || "0");
                        fd2.set("send_x", sx);
                        fd2.set("send_y", sy);
                        fd2.set("kata_target", kataTarget || "main");
                        if (mode === "silentspy") {
                            fd2.set("espy", "Spy");
                            fd2.set("ram", "0");
                        } else if (mode === "support") {
                            fd2.set("support", "Support");
                            fd2.set("espy", "");
                        } else {
                            fd2.set("attack", "Attack");
                            fd2.set("espy", "");
                        }
                        fd2.set("transport", "none");
                    }
    
                    addLog(`🚀 Sending final request uid=${uid}`);
                    await enforceFinalSendDelay();
                    const r2 = await fetch(fullUrl, {
                        method: "POST",
                        credentials: "include",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body: fd2.toString(),
                    });
                    scheduledIds.delete(uid);
                    prefetchCache.delete(uid);
                    const success = r2.ok || r2.redirected;
                    addLog(
                        success
                            ? `✅ Sent! uid=${uid} → (${sx}|${sy})`
                            : `⚠️ HTTP ${r2.status} uid=${uid}`,
                    );
                    debugLog("FALLBACK", `Finished uid=${uid} status=${r2.status}`, { redirected: r2.redirected });
                } catch (e) {
                    addLog(`❌ Fallback exception uid=${uid}: ${e.message}`, true);
                    debugLog("FALLBACK", `Exception uid=${uid}`, e);
                }
                scheduledIds.delete(uid);
                prefetchCache.delete(uid);
            }
    
            // ── Schedule an attack ─────────────────────────────────────
            function scheduleAttack(row) {
                if (scheduledIds.has(row.uid) || hasFired(row.uid)) return;
                scheduledIds.add(row.uid);
    
                const msUntilTarget = row.targetDate - serverNow();
                if (msUntilTarget < -5000) {
                    addLog(`⏰ uid=${row.uid} expired (${Math.round(msUntilTarget / 1000)}s ago)`, true);
                    debugLog("SCHED", `Expired uid=${row.uid}`, { msUntilTarget });
                    return;
                }
    
                const icon = row.sendMode === "silentspy" ? "👁" : row.sendMode === "support" ? "🛡" : "⚔";
                addLog(`📅 Queued uid=${row.uid} ${icon} in ${Math.max(0, Math.round(msUntilTarget / 1000))}s`);
                debugLog("SCHED", `Queue uid=${row.uid}`, {
                    msUntilTarget,
                    sendMode: row.sendMode,
                    targetDate: row.targetDate.toISOString(),
                });
    
                const PF = getPrefetchMs();
    
                if (msUntilTarget <= PF + 500) {
                    const baseLead = getEarlyMs();
                    const msUntilFire = Math.max(0, msUntilTarget - baseLead);
                    debugLog("SCHED", `Urgent uid=${row.uid} – direct fire in ${msUntilFire}ms`);
                    preciseTimeout(async () => {
                        if (hasFired(row.uid)) return;
                        markFired(row.uid);
                        await fallbackFire(row.href, row.uid, row.sendMode, row.kataTarget);
                    }, msUntilFire);
                    return;
                }
    
                preciseTimeout(async () => {
                    if (hasFired(row.uid)) {
                        debugLog("SCHED", `Prefetch timeout but already fired uid=${row.uid}`);
                        return;
                    }
                    await prefetchToken(row);
                    const bucket = row.targetDate.getTime();
                    if (!burstGroups.has(bucket)) burstGroups.set(bucket, []);
                    burstGroups.get(bucket).push(row);
                    pendingBursts.add(bucket);
                    debugLog("BURST", `Added uid=${row.uid} to bucket ${new Date(bucket).toLocaleTimeString()} (size=${burstGroups.get(bucket).length})`);
                }, Math.max(0, msUntilTarget - PF));
            }
    
            // ── Burst arm ──────────────────────────────────────────────
            function armBurstTimers() {
                if (destroyed) return;
                for (const bucket of pendingBursts) {
                    pendingBursts.delete(bucket);
                    const attacks = burstGroups.get(bucket);
                    if (!attacks || attacks.length === 0) continue;
    
                    const ST = Math.max(getStaggerMs(), MIN_ATTACK_DELAY_MS);
                    const firstCache = prefetchCache.get(attacks[0]?.uid);
                    const baseLead = firstCache && firstCache.ping ? firstCache.ping : getEarlyMs();
                    const totalStagger = (attacks.length - 1) * ST;
                    const safetyBuffer = 200;
                    const totalLead = baseLead + totalStagger + safetyBuffer;
                    const msUntilFirstTarget = attacks[0].targetDate - serverNow();
                    const msUntilBurstArm = Math.max(0, msUntilFirstTarget - totalLead);
    
                    debugLog("BURST", `Arming ${attacks.length} attacks for ${new Date(bucket).toLocaleTimeString()} (lead=${totalLead}ms, arm in ${msUntilBurstArm}ms)`);
    
                    preciseTimeout(() => {
                        if (destroyed) return;
                        const currentAttacks = burstGroups.get(bucket) || [];
                        burstGroups.delete(bucket);
                        if (currentAttacks.length === 0) return;
    
                        if (currentAttacks.length > 1) {
                            addLog(`💥 BURST: ${currentAttacks.length} attacks queued for ${new Date(bucket).toLocaleTimeString()}`);
                        }
    
                        currentAttacks.forEach((atk, index) => {
                            const cache = prefetchCache.get(atk.uid);
                            const indLead = cache && cache.ping ? cache.ping : getEarlyMs();
                            const msUntilFire = atk.targetDate - serverNow() - (indLead + ST * index);
                            debugLog("BURST-FIRE", `Scheduling uid=${atk.uid} in ${Math.max(0, msUntilFire)}ms (index ${index})`);
                            preciseTimeout(async () => {
                                if (hasFired(atk.uid)) return;
                                markFired(atk.uid);
                                if (prefetchCache.has(atk.uid)) await fireFromCache(atk.uid);
                                else await fallbackFire(atk.href, atk.uid, atk.sendMode, atk.kataTarget);
                            }, Math.max(0, msUntilFire));
                        });
                    }, msUntilBurstArm);
                }
            }
    
            // ── Highlighter ────────────────────────────────────────────
            function loadHlRules() {
                try {
                    let v = JSON.parse(storageGet("hlRules", "[]"));
                    if (typeof v === "string") v = JSON.parse(v);
                    return Array.isArray(v) ? v : [];
                } catch {
                    return [];
                }
            }
            function saveHlRules(r) {
                storageSet("hlRules", JSON.stringify(r));
            }
    
            function addHlRule() {
                const inp = adapter.el("ap2_hlnew");
                const m = (inp.value || "").trim().match(/(\d{2,3})\s*[|]\s*(\d{2,3})/);
                if (!m) {
                    inp.style.borderColor = "#c04040";
                    return;
                }
                inp.style.borderColor = "#3a2a15";
                const coord = m[1] + "|" + m[2];
                const colour = adapter.getSelectedHlColour();
                const rules = loadHlRules();
                const idx = rules.findIndex((r) => r.coord === coord);
                if (idx >= 0) rules[idx].colour = colour;
                else rules.push({ coord, colour });
                saveHlRules(rules);
                inp.value = "";
                adapter.renderHlRows(rules);
                scheduleHighlight();
            }
    
            let highlightPending = false;
            function scheduleHighlight() {
                if (highlightPending) return;
                highlightPending = true;
                requestAnimationFrame(() => {
                    applyHighlights();
                    highlightPending = false;
                });
            }
    
            function applyHighlights() {
                const rules = loadHlRules();
                const mode = storageGet("hlMode", "target");
                adapter.applyHighlights(rules, mode);
            }
    
            // ── Cleaner ────────────────────────────────────────────────
            let cleanerRunning = false;
    
            function updateCleanerCount() {
                const links = adapter.collectDeleteLinks();
                const c = links.length;
                panelHandles?.setCleanerCount(
                    c > 0
                        ? `${c} planned attack${c !== 1 ? "s" : ""}`
                        : "No attacks in planner",
                );
            }
    
            async function startCleaner() {
                if (cleanerRunning) return;
    
                const links = adapter.collectDeleteLinks();
                if (!links.length) {
                    panelHandles?.setCleanerStatus("No attacks to delete.");
                    return;
                }
                if (!confirm(
                    `Delete all ${links.length} attack(s) from the planner?\n\n(Will also check additional pages.)`,
                )) return;
    
                cleanerRunning = true;
                panelHandles?.setCleanerButton("🗑 Clear All Attacks", true);
    
                let totalDeleted = 0;
                let pageNum = 0;
    
                try {
                    while (pageNum < 50) {
                        let deleteLinks;
    
                        if (pageNum === 0) {
                            deleteLinks = links;
                        } else {
                            const html = await fetch(adapter.getAttackPlanerUrl(), {
                                credentials: "include",
                            }).then((r) => r.text());
                            deleteLinks = adapter.parseDeleteLinksFromHtml(html);
                        }
    
                        if (!deleteLinks.length) break;
    
                        for (const link of deleteLinks) {
                            totalDeleted++;
                            panelHandles?.setCleanerStatus(`Deleting… (${totalDeleted})`);
                            try {
                                await fetch(link, { credentials: "include" });
                            } catch (e) {
                                Core.SEED.warn("[AP] Delete failed:", e);
                            }
                            await new Promise((r) => setTimeout(r, 100));
                        }
                        pageNum++;
                    }
    
                    panelHandles?.setCleanerStatus(
                        `✅ Cleared ${totalDeleted} attack${totalDeleted !== 1 ? "s" : ""}!`,
                        false,
                    );
                    panelHandles?.setCleanerButton("✅ Done!", true);
                    setTimeout(() => {
                        location.href = adapter.getAttackPlanerUrl();
                    }, 1200);
                } catch (e) {
                    panelHandles?.setCleanerStatus(`❌ Error: ${e.message}`, true);
                    panelHandles?.setCleanerButton("🗑 Clear All Attacks", false);
                    cleanerRunning = false;
                }
            }
    
            // ── Destroy ────────────────────────────────────────────────
            let destroyed = false;
    
            function destroy() {
                destroyed = true;
                destroyPending = true;
    
                adapter.clearHighlights();
                if (autoRefTimer) {
                    clearInterval(autoRefTimer);
                    autoRefTimer = null;
                }
    
                pendingBursts.clear();
                burstGroups.clear();
                prefetchCache.clear();
                prefetchInFlight.clear();
                scheduledIds.clear();
    
                for (const id of activeTimers) clearPreciseTimeout(id);
                activeTimers.clear();
    
                if (timerWorker) {
                    timerWorker.terminate();
                    timerWorker = null;
                    workerCallbacks.clear();
                }
    
                for (const k of Object.keys(storageSetTimers)) {
                    clearTimeout(storageSetTimers[k]);
                    delete storageSetTimers[k];
                }
    
                if (panelHandles?._detach) {
                    try { panelHandles._detach(); } catch { }
                }
    
                adapter.cleanup();
    
                panelHandles = null;
                panelOpen = false;
                started = false;
                plannerRunning = false;
                plannerStop = false;
                autoRefreshOn = false;
                firedSetCache = null;
                lastParsedRows = [];
                lastParsedTime = 0;
                logBuffer.length = 0;
            }
    
            // ── Tick ───────────────────────────────────────────────────
            function tick() {
                if (destroyed) return;
    
                recalcServerOffsetIfNeeded();
    
                if (!started) {
                    started = true;
                    ensurePanel();
                    addLog("🚀 Attack Planner started");
                    debugLog("INIT", "Module started");
                }
    
                // Dropdown refresh
                adapter.refreshDropdowns(
                    (coordStr) => {
                        const api = window.__SEED_LocalAliases;
                        return api?.resolveByCoords ? api.resolveByCoords(coordStr) : null;
                    },
                    () => {
                        let order = storage.get("settlementOrder", []);
                        if (typeof order === "string") {
                            try { order = JSON.parse(order); } catch { order = []; }
                        }
                        return Array.isArray(order) ? order : [];
                    },
                    () => storage.get("coordToVid", {}) || {},
                );
    
                // Scheduler
                const rows = getCachedPlannerRows().sort((a, b) => a.targetDate - b.targetDate);
    
                const pending = rows.filter(
                    (r) => !scheduledIds.has(r.uid) && !hasFired(r.uid),
                ).length;
                const atk = rows.filter((r) => r.sendMode === "attack").length;
                const sup = rows.filter((r) => r.sendMode === "support").length;
                const spy = rows.filter((r) => r.sendMode === "silentspy").length;
                panelHandles?.setCount(
                    `${rows.length} total · ⚔${atk} 🛡${sup} 👁${spy} · ${pending} queued`,
                );
    
                const active = rows.filter(
                    (r) => scheduledIds.has(r.uid) && !hasFired(r.uid),
                ).length;
                let slots = Math.max(0, SCHED_WINDOW - active);
                let filled = 0;
                for (const row of rows) {
                    if (filled >= slots) break;
                    if (scheduledIds.has(row.uid) || hasFired(row.uid)) continue;
                    scheduleAttack(row);
                    filled++;
                }
                if (slots > 0 && filled === 0 && rows.length > 0) {
                    debugLog("TICK", `No new attacks scheduled. Active: ${active}, rows: ${rows.length}`);
                }
    
                armBurstTimers();
                scheduleHighlight();
                updateCleanerCount();
            }
    
            return { tick, destroy, togglePanel };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createAttackPlannerFeature = createAttackPlannerFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/bob-the-builder/structure.js
// ═══════════════════════════════════════════════════════════

    // packages/features/bob-the-builder/structure.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const B = {
            castle: "main",
            quarry: "stone",
            sawmill: "wood",
            oreMine: "iron",
            warehouse: "storage",
            miller: "farm",
            hideout: "hide",
            barracks: "barracks",
            townWall: "wall",
            market: "market",
            donkeyStable: "stable",
            alchemist: "garage",
            residence: "snob",
            goldsmith: "smith",
            memorial: "statue",
        };
    
        const STRUCTURE = {
            [B.castle]: {
                name: "Castle",
                maxLevel: 50,
                buildParam: B.castle,
                indexToTexty: "buildingName.castle",
                littleImg: "/img/buildings/main.png",
                smallImg: "/img/buildings_small/main3.png",
                limit: {
                    stone: [
                        85, 99, 116, 136, 159, 186, 218, 255, 298, 349,
                        409, 478, 559, 654, 766, 896, 1048, 1226, 1435, 1679,
                        1964, 2298, 2688, 3146, 3680, 4306, 5038, 5894, 6896, 8069,
                        9440, 11045, 12923, 15120, 17690, 20698, 24216, 28333, 33150, 38785,
                        45379, 53093, 62119, 72679, 85035, 99491, 116404, 136193, 159346, 186434,
                    ],
                    wood: [
                        70, 82, 95, 111, 129, 150, 175, 204, 238, 277,
                        322, 376, 438, 510, 594, 692, 806, 939, 1094, 1274,
                        1485, 1730, 2015, 2347, 2735, 3186, 3712, 4324, 5038, 5869,
                        6837, 7965, 9280, 10811, 12594, 14673, 17094, 19914, 23200, 27028,
                        31487, 36683, 42735, 49787, 58001, 67572, 78721, 91710, 106842, 124471,
                    ],
                    iron: [
                        65, 76, 88, 103, 120, 139, 163, 189, 221, 257,
                        299, 349, 406, 473, 551, 642, 748, 872, 1016, 1183,
                        1379, 1606, 1871, 2180, 2539, 2958, 3447, 4015, 4678, 5450,
                        6349, 7396, 8617, 10039, 11695, 13625, 15873, 18492, 21543, 25097,
                        29238, 34062, 39683, 46230, 53858, 62745, 73098, 85159, 99211, 115580,
                    ],
                    workers: [
                        2, 0, 1, 0, 0, 1, 0, 0, 1, 1,
                        0, 1, 1, 1, 1, 1, 1, 2, 1, 2,
                        2, 3, 2, 3, 3, 4, 4, 5, 5, 5,
                        7, 7, 8, 9, 10, 12, 12, 14, 16, 18,
                        20, 22, 25, 28, 32, 35, 39, 44, 50, 55,
                    ],
                },
                buildTime: [
                    "0:00:00", "0:00:06", "0:00:13", "0:00:20", "0:00:29",
                    "0:00:40", "0:00:52", "0:01:06", "0:01:22", "0:01:41",
                    "0:02:03", "0:02:28", "0:02:58", "0:03:32", "0:04:12",
                    "0:04:58", "0:05:51", "0:06:53", "0:08:05", "0:09:28",
                    "0:11:05", "0:12:57", "0:15:07", "0:17:38", "0:20:33",
                    "0:23:56", "0:27:51", "0:32:24", "0:37:41", "0:43:49",
                    "0:50:55", "0:59:09", "1:08:43", "1:19:48", "1:32:40",
                    "1:47:35", "2:04:54", "2:24:59", "2:48:16", "3:15:17",
                    "3:46:38", "4:22:59", "5:05:10", "5:54:05", "6:50:51",
                    "7:56:40", "9:13:02", "10:41:36", "12:24:22", "14:23:33",
                ],
                special: {
                    name: "Time factor",
                    value: [
                        100.0, 96.2023, 92.5489, 89.0341, 85.6529, 82.4001, 79.2708, 76.2603, 73.3642, 70.5781,
                        67.8977, 65.3192, 62.8386, 60.4522, 58.1564, 55.9478, 53.8231, 51.7791, 49.8126, 47.9209,
                        46.101, 44.3503, 42.666, 41.0457, 39.4869, 37.9873, 36.5447, 35.1568, 33.8217, 32.5372,
                        31.3016, 30.1128, 28.9692, 27.8691, 26.8107, 25.7925, 24.813, 23.8707, 22.9641, 22.092,
                        21.2531, 20.4459, 19.6695, 18.9225, 18.2039, 17.5125, 16.8475, 16.2077, 15.5921, 15.0,
                    ],
                },
            },
            [B.quarry]: {
                name: "Quarry",
                maxLevel: 50,
                buildParam: B.quarry,
                indexToTexty: "buildingName.quarry",
                littleImg: "/img/buildings/stone.png",
                smallImg: "/img/buildings_small/stone3.png",
                limit: {
                    stone: [
                        40, 47, 55, 64, 75, 88, 103, 120, 140, 164, 192, 225, 263, 308, 360,
                        422, 493, 577, 675, 790, 924, 1081, 1265, 1480, 1732, 2026, 2371,
                        2774, 3245, 3797, 4443, 5198, 6081, 7115, 8325, 9740, 11396, 13333,
                        15600, 18252, 21355, 24985, 29233, 34202, 40016, 46819, 54778, 64091,
                        74986, 87734,
                    ],
                    wood: [
                        30, 35, 41, 47, 55, 64, 75, 87, 102, 119, 138, 161, 188, 218, 254,
                        296, 345, 402, 469, 546, 636, 741, 864, 1006, 1172, 1365, 1591, 1853,
                        2159, 2515, 2930, 3414, 3977, 4633, 5398, 6288, 7326, 8535, 9943,
                        11583, 13495, 15721, 18315, 21337, 24858, 28959, 33738, 39304, 45789,
                        53345,
                    ],
                    iron: [
                        55, 64, 75, 87, 101, 118, 138, 160, 187, 217, 253, 295, 344, 400, 467,
                        544, 633, 738, 859, 1001, 1166, 1359, 1583, 1844, 2149, 2503, 2916,
                        3398, 3958, 4611, 5372, 6258, 7291, 8494, 9896, 11528, 13431, 15647,
                        18228, 21236, 24740, 28822, 33578, 39118, 45573, 53092, 61852, 72058,
                        83947, 97799,
                    ],
                    workers: [
                        5, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 2, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4,
                        4, 4, 5, 6, 6, 6, 7, 8, 9, 10, 10, 12, 13, 14, 15, 17, 19, 20, 23, 25,
                        27, 30, 33, 37, 40, 44, 49,
                    ],
                },
                buildTime: [
                    "0:00:09",
                    "0:00:16",
                    "0:00:24",
                    "0:00:32",
                    "0:00:43",
                    "0:00:55",
                    "0:01:08",
                    "0:01:24",
                    "0:01:42",
                    "0:02:02",
                    "0:02:26",
                    "0:02:53",
                    "0:03:25",
                    "0:04:01",
                    "0:04:42",
                    "0:05:30",
                    "0:06:25",
                    "0:07:28",
                    "0:08:41",
                    "0:10:04",
                    "0:11:40",
                    "0:13:31",
                    "0:15:38",
                    "0:18:04",
                    "0:20:52",
                    "0:24:05",
                    "0:27:48",
                    "0:32:03",
                    "0:36:57",
                    "0:42:35",
                    "0:49:04",
                    "0:56:30",
                    "1:05:04",
                    "1:14:55",
                    "1:26:15",
                    "1:39:17",
                    "1:54:16",
                    "2:11:30",
                    "2:31:18",
                    "2:54:06",
                    "3:20:18",
                    "3:50:26",
                    "4:25:05",
                    "5:04:56",
                    "5:50:46",
                    "6:43:29",
                    "7:44:05",
                    "8:53:48",
                    "10:13:57",
                    "11:46:08",
                ],
                special: {
                    name: "Production per hour",
                    value: [
                        30, 33, 37, 42, 46, 52, 58, 64, 72, 80, 89, 99, 111, 123, 138, 153,
                        171, 191, 213, 237, 264, 295, 329, 366, 408, 455, 508, 566, 631, 704,
                        785, 875, 975, 1087, 1212, 1352, 1507, 1680, 1873, 2089, 2329, 2597,
                        2895, 3228, 3599, 4012, 4473, 4988, 5561, 6200,
                    ],
                },
            },
            [B.sawmill]: {
                name: "Sawmill",
                maxLevel: 50,
                buildParam: B.sawmill,
                indexToTexty: "buildingName.sawmill",
                littleImg: "/img/buildings/wood.png",
                smallImg: "/img/buildings_small/wood3.png",
                limit: {
                    stone: [
                        55, 64, 75, 88, 103, 121, 141, 165, 193, 226, 264, 309, 362, 423, 495,
                        580, 678, 793, 928, 1086, 1271, 1487, 1740, 2035, 2381, 2786, 3260,
                        3814, 4462, 5221, 6109, 7147, 8362, 9784, 11447, 13393, 15669, 18333,
                        21450, 25096, 29363, 34354, 40195, 47028, 55023, 64376, 75320, 88125,
                        103106, 120634,
                    ],
                    wood: [
                        30, 35, 41, 47, 55, 64, 75, 87, 102, 119, 138, 161, 188, 218, 254,
                        296, 345, 402, 469, 546, 636, 741, 864, 1006, 1172, 1365, 1591, 1853,
                        2159, 2515, 2930, 3414, 3977, 4633, 5398, 6288, 7326, 8535, 9943,
                        11583, 13495, 15721, 18315, 21337, 24858, 28959, 33738, 39304, 45789,
                        53345,
                    ],
                    iron: [
                        40, 47, 54, 63, 74, 86, 100, 117, 136, 158, 184, 215, 250, 291, 339,
                        395, 461, 537, 625, 728, 848, 988, 1151, 1341, 1563, 1821, 2121, 2471,
                        2879, 3354, 3907, 4552, 5303, 6178, 7197, 8384, 9768, 11379, 13257,
                        15444, 17993, 20962, 24420, 28450, 33144, 38612, 44983, 52406, 61053,
                        71126,
                    ],
                    workers: [
                        5, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 2, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4,
                        4, 4, 5, 6, 6, 6, 7, 8, 9, 10, 10, 12, 13, 14, 15, 17, 19, 20, 23, 25,
                        27, 30, 33, 37, 40, 44, 49,
                    ],
                },
                buildTime: [
                    "0:00:09",
                    "0:00:16",
                    "0:00:24",
                    "0:00:32",
                    "0:00:43",
                    "0:00:55",
                    "0:01:08",
                    "0:01:24",
                    "0:01:42",
                    "0:02:02",
                    "0:02:26",
                    "0:02:53",
                    "0:03:25",
                    "0:04:01",
                    "0:04:42",
                    "0:05:30",
                    "0:06:25",
                    "0:07:28",
                    "0:08:41",
                    "0:10:04",
                    "0:11:40",
                    "0:13:31",
                    "0:15:38",
                    "0:18:04",
                    "0:20:52",
                    "0:24:05",
                    "0:27:48",
                    "0:32:03",
                    "0:36:57",
                    "0:42:35",
                    "0:49:04",
                    "0:56:30",
                    "1:05:04",
                    "1:14:55",
                    "1:26:15",
                    "1:39:17",
                    "1:54:16",
                    "2:11:30",
                    "2:31:18",
                    "2:54:06",
                    "3:20:18",
                    "3:50:26",
                    "4:25:05",
                    "5:04:56",
                    "5:50:46",
                    "6:43:29",
                    "7:44:05",
                    "8:53:48",
                    "10:13:57",
                    "11:46:08",
                ],
                special: {
                    name: "Production per hour",
                    value: [
                        30, 33, 37, 42, 46, 52, 58, 64, 72, 80, 89, 99, 111, 123, 138, 153,
                        171, 191, 213, 237, 264, 295, 329, 366, 408, 455, 508, 566, 631, 704,
                        785, 875, 975, 1087, 1212, 1352, 1507, 1680, 1873, 2089, 2329, 2597,
                        2895, 3228, 3599, 4012, 4473, 4988, 5561, 6200,
                    ],
                },
            },
            [B.oreMine]: {
                name: "Ore Mine",
                maxLevel: 50,
                buildParam: B.oreMine,
                indexToTexty: "buildingName.oreMine",
                littleImg: "/img/buildings/iron.png",
                smallImg: "/img/buildings_small/iron3.png",
                limit: {
                    stone: [
                        55, 64, 75, 88, 103, 121, 141, 165, 193, 226, 264, 309, 362, 423, 495,
                        580, 678, 793, 928, 1086, 1271, 1487, 1740, 2035, 2381, 2786, 3260,
                        3814, 4462, 5221, 6109, 7147, 8362, 9784, 11447, 13393, 15669, 18333,
                        21450, 25096, 29363, 34354, 40195, 47028, 55023, 64376, 75320, 88125,
                        103106, 120634,
                    ],
                    wood: [
                        40, 47, 54, 63, 74, 86, 100, 117, 136, 158, 184, 215, 250, 291, 339,
                        395, 461, 537, 625, 728, 848, 988, 1151, 1341, 1563, 1821, 2121, 2471,
                        2879, 3354, 3907, 4552, 5303, 6178, 7197, 8384, 9768, 11379, 13257,
                        15444, 17993, 20962, 24420, 28450, 33144, 38612, 44983, 52406, 61053,
                        71126,
                    ],
                    iron: [
                        30, 35, 41, 47, 55, 64, 75, 87, 102, 119, 138, 161, 188, 218, 254,
                        296, 345, 402, 469, 546, 636, 741, 864, 1006, 1172, 1365, 1591, 1853,
                        2159, 2515, 2930, 3414, 3977, 4633, 5398, 6288, 7326, 8535, 9943,
                        11583, 13495, 15721, 18315, 21337, 24858, 28959, 33738, 39304, 45789,
                        53345,
                    ],
                    workers: [
                        5, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 2, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4,
                        4, 4, 5, 6, 6, 6, 7, 8, 9, 10, 10, 12, 13, 14, 15, 17, 19, 20, 23, 25,
                        27, 30, 33, 37, 40, 44, 49,
                    ],
                },
                buildTime: [
                    "0:00:09",
                    "0:00:16",
                    "0:00:24",
                    "0:00:32",
                    "0:00:43",
                    "0:00:55",
                    "0:01:08",
                    "0:01:24",
                    "0:01:42",
                    "0:02:02",
                    "0:02:26",
                    "0:02:53",
                    "0:03:25",
                    "0:04:01",
                    "0:04:42",
                    "0:05:30",
                    "0:06:25",
                    "0:07:28",
                    "0:08:41",
                    "0:10:04",
                    "0:11:40",
                    "0:13:31",
                    "0:15:38",
                    "0:18:04",
                    "0:20:52",
                    "0:24:05",
                    "0:27:48",
                    "0:32:03",
                    "0:36:57",
                    "0:42:35",
                    "0:49:04",
                    "0:56:30",
                    "1:05:04",
                    "1:14:55",
                    "1:26:15",
                    "1:39:17",
                    "1:54:16",
                    "2:11:30",
                    "2:31:18",
                    "2:54:06",
                    "3:20:18",
                    "3:50:26",
                    "4:25:05",
                    "5:04:56",
                    "5:50:46",
                    "6:43:29",
                    "7:44:05",
                    "8:53:48",
                    "10:13:57",
                    "11:46:08",
                ],
                special: {
                    name: "Production per hour",
                    value: [
                        30, 33, 37, 42, 46, 52, 58, 64, 72, 80, 89, 99, 111, 123, 138, 153,
                        171, 191, 213, 237, 264, 295, 329, 366, 408, 455, 508, 566, 631, 704,
                        785, 875, 975, 1087, 1212, 1352, 1507, 1680, 1873, 2089, 2329, 2597,
                        2895, 3228, 3599, 4012, 4473, 4988, 5561, 6200,
                    ],
                },
            },
            [B.warehouse]: {
                name: "Warehouse",
                maxLevel: 50,
                buildParam: B.warehouse,
                indexToTexty: "buildingName.warehouse",
                littleImg: "/img/buildings/storage.png",
                smallImg: "/img/buildings_small/storage3.png",
                limit: {
                    stone: [
                        43, 50, 59, 69, 81, 94, 110, 129, 151, 177, 207, 242, 283, 331, 387,
                        453, 530, 620, 726, 849, 994, 1162, 1360, 1591, 1862, 2178, 2549,
                        2982, 3489, 4082, 4776, 5588, 6538, 7649, 8949, 10471, 12251, 14333,
                        16770, 19621, 22956, 26859, 31425, 36767, 43018, 50331, 58887, 68898,
                        80610, 94314,
                    ],
                    wood: [
                        40, 47, 54, 63, 74, 86, 100, 117, 136, 158, 184, 215, 250, 291, 339,
                        395, 461, 537, 625, 728, 848, 988, 1151, 1341, 1563, 1821, 2121, 2471,
                        2879, 3354, 3907, 4552, 5303, 6178, 7197, 8384, 9768, 11379, 13257,
                        15444, 17993, 20962, 24420, 28450, 33144, 38612, 44983, 52406, 61053,
                        71126,
                    ],
                    iron: [
                        35, 41, 48, 55, 64, 75, 88, 102, 119, 138, 161, 188, 219, 255, 297,
                        346, 403, 469, 547, 637, 742, 865, 1007, 1174, 1367, 1593, 1856, 2162,
                        2519, 2934, 3419, 3983, 4640, 5405, 6297, 7336, 8547, 9957, 11600,
                        13514, 15744, 18341, 21368, 24893, 29001, 33786, 39361, 45855, 53421,
                        62236,
                    ],
                    workers: [
                        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
                        0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1,
                        0, 1, 1, 1, 1,
                    ],
                },
                buildTime: [
                    "0:01:10",
                    "0:01:22",
                    "0:01:36",
                    "0:01:51",
                    "0:02:09",
                    "0:02:29",
                    "0:02:51",
                    "0:03:16",
                    "0:03:44",
                    "0:04:15",
                    "0:04:50",
                    "0:05:29",
                    "0:06:13",
                    "0:07:02",
                    "0:07:57",
                    "0:08:59",
                    "0:10:08",
                    "0:11:25",
                    "0:12:52",
                    "0:14:28",
                    "0:16:17",
                    "0:18:18",
                    "0:20:34",
                    "0:23:07",
                    "0:25:58",
                    "0:29:09",
                    "0:32:43",
                    "0:36:43",
                    "0:41:12",
                    "0:46:13",
                    "0:51:50",
                    "0:58:07",
                    "1:05:10",
                    "1:13:04",
                    "1:21:54",
                    "1:31:48",
                    "1:42:54",
                    "1:55:18",
                    "2:09:13",
                    "2:24:48",
                    "2:42:14",
                    "3:01:47",
                    "3:23:40",
                    "3:48:11",
                    "4:15:38",
                    "4:46:23",
                    "5:20:49",
                    "5:59:23",
                    "6:42:35",
                    "7:30:58",
                ],
                special: {
                    name: "Capacity",
                    value: [
                        1000, 1150, 1323, 1522, 1750, 2013, 2315, 2663, 3063, 3523, 4052,
                        4661, 5361, 6166, 7092, 8157, 9382, 10792, 12412, 14277, 16421, 18887,
                        21724, 24987, 28739, 33056, 38020, 43731, 50299, 57853, 66542, 76536,
                        88031, 101252, 116460, 133951, 154069, 177209, 203824, 234436, 269646,
                        310145, 356726, 410303, 471926, 542805, 624330, 718098, 825950,
                        950000,
                    ],
                },
            },
            [B.miller]: {
                name: "Miller",
                maxLevel: 50,
                buildParam: B.miller,
                indexToTexty: "buildingName.miller",
                littleImg: "/img/buildings/farm.png",
                smallImg: "/img/buildings_small/farm3.png",
                startsAtZero: true,
                limit: {
                    stone: [
                        65, 76, 89, 104, 122, 143, 167, 195, 228, 267, 312, 366, 428, 500,
                        585, 685, 801, 938, 1097, 1284, 1502, 1757, 2056, 2405, 2814, 3293,
                        3853, 4507, 5274, 6170, 7219, 8446, 9882, 11562, 13528, 15828, 18518,
                        21667, 25350, 29659, 34701, 40601, 47503, 55578, 65027, 76081, 89015,
                        104148, 121853, 142568,
                    ],
                    wood: [
                        50, 58, 68, 79, 92, 107, 125, 146, 170, 198, 230, 268, 313, 364, 424,
                        494, 576, 671, 781, 910, 1060, 1235, 1439, 1677, 1953, 2276, 2651,
                        3089, 3598, 4192, 4884, 5689, 6628, 7722, 8996, 10480, 12210, 14224,
                        16571, 19306, 22491, 26202, 30525, 35562, 41430, 48265, 56229, 65507,
                        76316, 88908,
                    ],
                    iron: [
                        50, 58, 67, 78, 91, 105, 122, 141, 164, 190, 221, 256, 297, 344, 399,
                        463, 537, 623, 723, 839, 973, 1129, 1309, 1519, 1762, 2044, 2371,
                        2750, 3190, 3700, 4292, 4979, 5776, 6700, 7772, 9016, 10458, 12132,
                        14073, 16324, 18936, 21966, 25480, 29557, 34286, 39772, 46136, 53517,
                        62080, 72013,
                    ],
                    workers: [
                        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                        0, 0, 0, 0,
                    ],
                },
                buildTime: [
                    "0:00:44",
                    "0:00:53",
                    "0:01:05",
                    "0:01:20",
                    "0:01:36",
                    "0:01:54",
                    "0:02:15",
                    "0:02:39",
                    "0:03:07",
                    "0:03:38",
                    "0:04:13",
                    "0:04:54",
                    "0:05:40",
                    "0:06:32",
                    "0:07:32",
                    "0:08:41",
                    "0:09:59",
                    "0:11:28",
                    "0:13:09",
                    "0:15:04",
                    "0:17:16",
                    "0:19:46",
                    "0:22:37",
                    "0:25:52",
                    "0:29:35",
                    "0:33:48",
                    "0:38:37",
                    "0:44:06",
                    "0:50:22",
                    "0:57:30",
                    "1:05:38",
                    "1:14:54",
                    "1:25:29",
                    "1:37:32",
                    "1:51:16",
                    "2:06:56",
                    "2:24:47",
                    "2:45:08",
                    "3:08:20",
                    "3:34:48",
                    "4:04:57",
                    "4:39:20",
                    "5:18:31",
                    "6:03:11",
                    "6:54:07",
                    "7:52:11",
                    "8:58:22",
                    "10:13:50",
                    "11:39:51",
                    "13:17:55",
                ],
                special: {
                    name: "Maximum settlers",
                    value: [
                        250, 279, 310, 346, 385, 429, 478, 533, 594, 662, 737, 821, 915, 1020,
                        1136, 1266, 1410, 1571, 1751, 1951, 2173, 2422, 2698, 3006, 3349,
                        3732, 4158, 4633, 5162, 5751, 6408, 7140, 7955, 8864, 9876, 11004,
                        12260, 13660, 15220, 16958, 18894, 21052, 23456, 26134, 29119, 32444,
                        36149, 40276, 44876, 50000,
                    ],
                },
            },
            [B.hideout]: {
                name: "Hideout",
                maxLevel: 30,
                buildParam: B.hideout,
                indexToTexty: "buildingName.hideout",
                littleImg: "/img/buildings/hide.png",
                smallImg: "/img/buildings_small/hide1.png",
                requirements: [0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                limit: {
                    stone: [
                        50, 59, 68, 80, 94, 110, 128, 150, 176, 205, 240, 281, 329, 385, 450,
                        527, 617, 721, 844, 987, 1155, 1352, 1581, 1850, 2165, 2533, 2963,
                        3467, 4057, 4746,
                    ],
                    wood: [
                        40, 47, 54, 63, 74, 86, 100, 117, 136, 158, 184, 215, 250, 291, 339,
                        395, 461, 537, 625, 728, 848, 988, 1151, 1341, 1563, 1821, 2121, 2471,
                        2879, 3354,
                    ],
                    iron: [
                        40, 47, 54, 63, 74, 86, 100, 117, 136, 158, 184, 215, 250, 291, 339,
                        395, 461, 537, 625, 728, 848, 988, 1151, 1341, 1563, 1821, 2121, 2471,
                        2879, 3354,
                    ],
                    workers: [
                        1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, -1, -2, -1, -2, -2,
                        -3, -3, -3, -4, -4, -5, 6, 6, 8,
                    ],
                },
                buildTime: [
                    "0:00:05",
                    "0:00:11",
                    "0:00:20",
                    "0:00:31",
                    "0:00:45",
                    "0:01:01",
                    "0:01:20",
                    "0:01:44",
                    "0:02:12",
                    "0:02:45",
                    "0:03:25",
                    "0:04:14",
                    "0:05:12",
                    "0:06:21",
                    "0:07:45",
                    "0:09:25",
                    "0:11:25",
                    "0:13:49",
                    "0:16:42",
                    "0:20:10",
                    "0:24:19",
                    "0:29:18",
                    "0:35:17",
                    "0:42:28",
                    "0:51:04",
                    "1:01:24",
                    "1:13:49",
                    "1:28:41",
                    "1:46:33",
                    "2:07:59",
                ],
                special: {
                    name: "Capacity",
                    value: [
                        150, 179, 212, 253, 301, 358, 426, 507, 603, 718, 854, 1017, 1210,
                        1439, 1713, 2038, 2426, 2887, 3435, 4088, 4864, 5789, 6888, 8197,
                        9755, 11608, 13814, 16438, 19562, 23278,
                    ],
                },
            },
            [B.barracks]: {
                name: "Barracks",
                maxLevel: 30,
                buildParam: B.barracks,
                indexToTexty: "buildingName.barracks",
                littleImg: "/img/buildings/barracks.png",
                smallImg: "/img/buildings_small/barracks3.png",
                requirements: [0, 0, 0, 0, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                limit: {
                    stone: [
                        180, 221, 272, 335, 412, 507, 623, 767, 943, 1160, 1427, 1755, 2158,
                        2655, 3265, 4017, 4940, 6077, 7474, 9193, 11308, 13908, 17107, 21042,
                        25882, 31835, 39157, 48163, 59240, 72865,
                    ],
                    wood: [
                        180, 218, 264, 319, 386, 467, 565, 684, 827, 1001, 1211, 1465, 1773,
                        2145, 2596, 3141, 3800, 4599, 5564, 6733, 8147, 9857, 11928, 14432,
                        17463, 21130, 25568, 30937, 37434, 45295,
                    ],
                    iron: [
                        120, 146, 179, 218, 266, 324, 396, 483, 589, 718, 877, 1069, 1305,
                        1592, 1942, 2369, 2890, 3526, 4302, 5248, 6403, 7812, 9530, 11627,
                        14185, 17305, 21112, 25757, 31424, 38337,
                    ],
                    workers: [
                        6, 1, 1, 2, 1, 2, 2, 3, 3, 4, 4, 5, 5, 7, 8, 9, 11, 13, 14, 17, 21,
                        23, 28, 32, 38, 44, 52, 60, 71, 83,
                    ],
                },
                buildTime: [
                    "0:01:39",
                    "0:02:06",
                    "0:02:38",
                    "0:03:17",
                    "0:04:04",
                    "0:05:00",
                    "0:06:07",
                    "0:07:28",
                    "0:09:04",
                    "0:11:01",
                    "0:13:20",
                    "0:16:07",
                    "0:19:28",
                    "0:23:28",
                    "0:28:17",
                    "0:34:04",
                    "0:41:00",
                    "0:49:19",
                    "0:59:18",
                    "1:11:17",
                    "1:25:40",
                    "1:42:55",
                    "2:03:37",
                    "2:28:27",
                    "2:58:16",
                    "3:34:02",
                    "4:16:58",
                    "5:08:29",
                    "6:10:18",
                    "7:24:29",
                ],
                special: {
                    name: "Time factor",
                    value: [
                        80.0, 74.4644, 69.3119, 64.5159, 60.0518, 55.8965, 52.0288, 48.4287,
                        45.0777, 41.9586, 39.0553, 36.3529, 33.8374, 31.4961, 29.3167,
                        27.2882, 25.4, 23.6424, 22.0065, 20.4838, 19.0664, 17.7471, 16.5191,
                        15.3761, 14.3122, 13.3218, 12.4, 11.542, 10.7434, 10.0,
                    ],
                },
            },
            [B.townWall]: {
                name: "Town Wall",
                maxLevel: 20,
                buildParam: B.townWall,
                indexToTexty: "buildingName.townWall",
                littleImg: "/img/buildings/wall.png",
                smallImg: "/img/buildings_small/wall3.png",
                requirements: [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
                limit: {
                    stone: [
                        60, 70, 82, 96, 112, 132, 154, 180, 211, 247, 288, 337, 395, 462, 540,
                        632, 740, 866, 1013, 1185,
                    ],
                    wood: [
                        40, 47, 54, 63, 74, 86, 100, 117, 136, 158, 184, 215, 250, 291, 339,
                        395, 461, 537, 625, 728,
                    ],
                    iron: [
                        30, 35, 40, 47, 54, 63, 73, 85, 98, 114, 132, 154, 178, 207, 240, 278,
                        322, 374, 434, 503,
                    ],
                    workers: [
                        4, 1, 1, 1, 1, 2, 2, 2, 3, 4, 4, 5, 6, 7, 8, 11, 12, 15, 17, 22,
                    ],
                },
                buildTime: [
                    "0:03:47",
                    "0:04:44",
                    "0:05:55",
                    "0:07:21",
                    "0:09:06",
                    "0:11:13",
                    "0:13:50",
                    "0:17:00",
                    "0:20:52",
                    "0:25:36",
                    "0:31:21",
                    "0:38:23",
                    "0:46:58",
                    "0:57:26",
                    "1:10:12",
                    "1:25:46",
                    "1:44:46",
                    "2:07:57",
                    "2:36:14",
                    "3:10:45",
                ],
                special: {
                    name: "Reinforcement",
                    value: [
                        1.05, 1.09, 1.14, 1.18, 1.23, 1.28, 1.33, 1.38, 1.43, 1.49, 1.55,
                        1.61, 1.68, 1.74, 1.81, 1.88, 1.96, 2.04, 2.12, 2.2,
                    ],
                },
            },
            [B.market]: {
                name: "Market",
                maxLevel: 30,
                buildParam: B.market,
                indexToTexty: "buildingName.market",
                littleImg: "/img/buildings/market.png",
                smallImg: "/img/buildings_small/market3.png",
                requirements: [0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                limit: {
                    stone: [
                        100, 117, 137, 160, 187, 219, 257, 300, 351, 411, 481, 562, 658, 770,
                        901, 1054, 1233, 1443, 1688, 1975, 2311, 2703, 3163, 3701, 4330, 5066,
                        5927, 6935, 8113, 9493,
                    ],
                    wood: [
                        80, 93, 109, 126, 147, 172, 200, 233, 271, 316, 368, 429, 500, 583,
                        679, 791, 921, 1073, 1250, 1456, 1697, 1977, 2303, 2683, 3125, 3641,
                        4242, 4942, 5757, 6707,
                    ],
                    iron: [
                        70, 81, 94, 109, 127, 147, 171, 198, 229, 266, 309, 358, 416, 482,
                        559, 649, 752, 873, 1012, 1174, 1362, 1580, 1833, 2126, 2467, 2861,
                        3319, 3850, 4466, 5181,
                    ],
                    workers: [
                        10, 2, 2, 2, 3, 3, 4, 4, 5, 6, 7, 8, 10, 11, 13, 15, 18, 21, 25, 28,
                        34, 39, 46, 54, 63, 74, 86, 100, 118, 138,
                    ],
                },
                buildTime: [
                    "0:03:09",
                    "0:03:43",
                    "0:04:22",
                    "0:05:06",
                    "0:05:58",
                    "0:06:57",
                    "0:08:04",
                    "0:09:23",
                    "0:10:52",
                    "0:12:36",
                    "0:14:34",
                    "0:16:51",
                    "0:19:28",
                    "0:22:28",
                    "0:25:56",
                    "0:29:55",
                    "0:34:29",
                    "0:39:45",
                    "0:45:48",
                    "0:52:46",
                    "1:00:46",
                    "1:09:59",
                    "1:20:34",
                    "1:32:45",
                    "1:46:45",
                    "2:02:51",
                    "2:21:22",
                    "2:42:39",
                    "3:07:09",
                    "3:35:18",
                ],
                special: {
                    name: "Amount of donkeys",
                    value: [
                        1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 18, 23, 28, 34, 42, 51, 63, 77,
                        95, 117, 143, 176, 216, 265, 325, 398, 489, 600,
                    ],
                },
            },
            [B.donkeyStable]: {
                name: "Donkey Stable",
                maxLevel: 30,
                buildParam: B.donkeyStable,
                indexToTexty: "buildingName.donkeyStable",
                littleImg: "/img/buildings/stable.png",
                smallImg: "/img/buildings_small/stable3.png",
                requirements: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
                limit: {
                    stone: [
                        240, 281, 329, 384, 450, 526, 616, 720, 843, 986, 1154, 1350, 1579,
                        1848, 2162, 2529, 2959, 3462, 4051, 4740, 5545, 6488, 7591, 8881,
                        10391, 12158, 14225, 16643, 19472, 22782,
                    ],
                    wood: [
                        200, 233, 271, 316, 368, 429, 500, 583, 679, 791, 921, 1073, 1250,
                        1456, 1697, 1977, 2303, 2683, 3125, 3641, 4242, 4942, 5757, 6707,
                        7814, 9103, 10605, 12355, 14393, 16768,
                    ],
                    iron: [
                        220, 255, 296, 343, 398, 462, 536, 622, 721, 837, 971, 1126, 1306,
                        1515, 1757, 2038, 2365, 2743, 3182, 3691, 4281, 4966, 5761, 6683,
                        7752, 8992, 10431, 12100, 14036, 16282,
                    ],
                    workers: [
                        10, 1, 1, 1, 2, 1, 2, 1, 2, 3, 2, 3, 2, 4, 3, 4, 4, 5, 5, 5, 6, 7, 7,
                        9, 8, 10, 11, 12, 13, 15,
                    ],
                },
                buildTime: [
                    "0:04:54",
                    "0:05:44",
                    "0:06:40",
                    "0:07:46",
                    "0:09:01",
                    "0:10:28",
                    "0:12:07",
                    "0:14:02",
                    "0:16:13",
                    "0:18:45",
                    "0:21:39",
                    "0:24:59",
                    "0:28:50",
                    "0:33:14",
                    "0:38:19",
                    "0:44:09",
                    "0:50:52",
                    "0:58:35",
                    "1:07:28",
                    "1:17:40",
                    "1:29:25",
                    "1:42:55",
                    "1:58:27",
                    "2:16:18",
                    "2:36:50",
                    "3:00:27",
                    "3:27:37",
                    "3:58:51",
                    "4:34:46",
                    "5:16:04",
                ],
                special: {
                    name: "Production per hour",
                    value: [
                        4, 5, 6, 7, 8, 9, 11, 13, 15, 18, 21, 25, 29, 35, 41, 49, 57, 68, 80,
                        95, 112, 132, 156, 184, 217, 257, 303, 358, 423, 500,
                    ],
                },
            },
            [B.alchemist]: {
                name: "Alchemist",
                maxLevel: 5,
                buildParam: B.alchemist,
                indexToTexty: "buildingName.alchemist",
                littleImg: "/img/buildings/garage.png",
                smallImg: "/img/buildings_small/garage3.png",
                requirements: [0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0],
                limit: {
                    stone: [400, 468, 548, 641, 750],
                    wood: [600, 699, 814, 949, 1105],
                    iron: [500, 580, 673, 780, 905],
                    workers: [50, 20, 28, 39, 55],
                },
                buildTime: ["0:09:24", "0:19:24", "0:39:24", "1:19:24", "2:39:24"],
            },
            [B.residence]: {
                name: "Residence",
                maxLevel: 10,
                buildParam: B.residence,
                indexToTexty: "buildingName.residence",
                littleImg: "/img/buildings/snob.png",
                smallImg: "/img/buildings_small/snob2.png",
                requirements: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0],
                limit: {
                    stone: [
                        30000, 39000, 50700, 65910, 85683, 111388, 144804, 188246, 244719,
                        318135,
                    ],
                    wood: [
                        25000, 32500, 42250, 54925, 71403, 92823, 120670, 156871, 203933,
                        265112,
                    ],
                    iron: [
                        25000, 32500, 42250, 54925, 71403, 92823, 120670, 156871, 203933,
                        265112,
                    ],
                    workers: [100, 20, 24, 29, 34, 42, 50, 59, 72, 86],
                },
                buildTime: [
                    "1:51:54",
                    "2:14:24",
                    "2:41:24",
                    "3:13:48",
                    "3:52:41",
                    "4:39:20",
                    "5:35:19",
                    "6:42:30",
                    "8:03:08",
                    "9:39:53",
                ],
                special: {
                    name: "Time factor",
                    value: [0.8, 0.72, 0.64, 0.58, 0.52, 0.46, 0.42, 0.37, 0.33, 0.3],
                },
            },
            [B.goldsmith]: {
                name: "Goldsmith",
                maxLevel: 5,
                buildParam: B.goldsmith,
                indexToTexty: "buildingName.goldsmith",
                littleImg: "/img/buildings/smith.png",
                smallImg: "/img/buildings_small/smith1.png",
                requirements: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
                limit: {
                    stone: [4000, 5600, 7840, 10976, 15366],
                    wood: [3000, 4200, 5880, 8232, 11525],
                    iron: [2500, 3500, 4900, 6860, 9604],
                    workers: [25, 5, 6, 7, 9],
                },
                buildTime: ["0:08:47", "0:10:39", "0:12:54", "0:15:36", "0:18:50"],
            },
            [B.memorial]: {
                name: "Memorial",
                maxLevel: 1,
                buildParam: B.memorial,
                indexToTexty: "buildingName.memorial",
                littleImg: "/img/buildings/statue.png",
                smallImg: "/img/buildings_small/statue1.png",
                requirements: [50, 50, 50, 50, 50, 50, 30, 30, 20, 30, 30, 5, 10, 5, 0],
                limit: { stone: [400000], wood: [400000], iron: [400000], workers: [0] },
                buildTime: ["35:59:24"],
            },
        };
    
        Core.Features = Core.Features || {};
        Core.Features.BobBuilderStructure = STRUCTURE;
        Core.Features.BobBuilderBuildingKeys = B;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/bob-the-builder/translations.js
// ═══════════════════════════════════════════════════════════

    // packages/features/bob-the-builder/translations.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const TRANSLATIONS = {
            en: {
                languageName: "English",
                constructionTable: {
                    buildingContract: "Building contract",
                    buildingProgress: "Building progress",
                    duration: "Duration",
                    completion: "Completion",
                    abort: "Abort",
                    timeColumn: {
                        toDelete: {
                            today: "today ",
                            at: "at ",
                            clock: " Clock",
                            oClock: " O'Clock",
                            onThe: "on the ",
                        },
                        tomorrow: "tomorrow",
                    },
                    forgetAboutPremium:
                        "Forget about Premium account's free building queue. ",
                    additionalCosts:
                        "Additional costs caused by the KA Mason building queue:",
                    willBeRefunded:
                        "If aborted, the additional costs of the KA Mason building list will be refunded ;)",
                    requirementsNotMet: "Conditions have not been fulfilled",
                },
                buildingName: {
                    castle: "Castle", quarry: "Quarry", sawmill: "Sawmill",
                    oreMine: "Ore Mine", warehouse: "Warehouse", hideout: "Hideout",
                    miller: "Miller", barracks: "Barracks", townWall: "Town Wall",
                    donkeyStable: "Donkey Stable", market: "Market",
                    alchemist: "Alchemist", residence: "Residence",
                    goldsmith: "Goldsmith", memorial: "Memorial",
                },
                listOfBuildings: {
                    buildingTime: "Building time:",
                    requires: "Requires:",
                },
                titleText: { level: "Level", duration: "duration" },
                buildTab: "Build",
                masonSettingsTab: "KA Mason settings",
                buildAll: "Build all",
                buildAllTitle: "Add all buildings to KA Mason building queue",
                cancelAll: "Cancel all",
                cancelAllTitle: "Remove all buildings from KA Mason building queue",
                showAll: "Show all",
                showAllTitle: "Show all buildings in the list of buidings",
                doNotShowAll: "Don't show all",
                doNotShowAllTitle:
                    "Show only buildings which requirements are almost fulfilled in the list of buidings",
                acknowledgeChanges: "Acknowledge changes",
                acknowledgeChangesTitle:
                    "Exclamation mark'll be removed from page's title",
                turnOnUCSBrowsingTitle:
                    "Turn on browsing through currently constructed settlements",
                turnOffUCSBrowsingTitle:
                    "Turn off browsing through currently constructed settlements",
                options: {
                    legend: "KA Mason options",
                    numberOfDays:
                        'Display number of days in "Completion" column instead of exact date',
                    numberButNotTomorrow:
                        "Display '+1' in \"Completion\" column instead of 'tomorrow'",
                    summarizeMissingResources: "Summarize missing resources",
                    showAllBuildings: "Show all buildings in list of buildings",
                    showAllLinksInPA:
                        "Allow to add every building to the KA Mason queue under Premium account",
                    removePremiumButtons: 'Remove "awesome" Premium buttons',
                    automaticallyAddMiller:
                        "Automatically add Miller to queue if settlers are needed",
                    delayForRefresh: "Page refresh interval (in minutes)",
                    language: "Language",
                    automaticLanguage: "set automatically",
                    apply: "Apply options",
                    checkForUpdate: "Check for update",
                    limitPremiumQueue: "Limit of Premium building queue",
                    noLimitPremiumQueue: "no limit",
                    highlightRow: "Highlight row under cursor in KA Mason queue",
                    replaceTime: "Use computer time instead of server time",
                    changeNotification:
                        "Notify of changes in KA Mason queue (exclamation mark in page's title)",
                    hideMaxLevelBuilding: "Hide buildings of maximum level",
                    dontRefresh: "Don't refresh the page if building queue is full",
                    shiftWindow: "Shift browser window up to hide header of page",
                },
            },
            cz: {
                languageName: "Čeština",
                constructionTable: {
                    buildingContract: "Stavební úkol",
                    buildingProgress: "Průběh výstavby",
                    duration: "Doba trvání",
                    completion: "Dokončení",
                    abort: "Přerušit",
                    timeColumn: {
                        toDelete: {
                            today: "dnes ",
                            at: "v ",
                            clock: " hodin",
                            onThe: "dny ",
                        },
                        tomorrow: "zítra",
                    },
                    forgetAboutPremium:
                        "Zabudni na neobmedzenú stavebnú frontu Prémiového účtu. ",
                    additionalCosts:
                        "Dodatočné platby spôsobené čakaním v stavebnej fronte KA Stavbára:",
                    willBeRefunded:
                        "Ak sa stavba zruší, dodatočné suroviny KA Stavbára budú uhradené ;)",
                    requirementsNotMet: "Podmienky neboli splnené",
                },
                buildingName: {
                    castle: "Hrad",
                    quarry: "Kamenolom",
                    sawmill: "Pila",
                    oreMine: "Rudný důl",
                    warehouse: "Skladiště",
                    hideout: "Skrýš",
                    miller: "Mlynýř",
                    barracks: "Kasárna",
                    townWall: "Hradby",
                    donkeyStable: "Oslí stáje",
                    market: "Tržiště",
                    alchemist: "Alchymista",
                    residence: "Rezidence",
                    goldsmith: "Zlatnictví",
                    memorial: "Památník",
                },
                listOfBuildings: { buildingTime: "Doba stavby:", requires: "Vyžaduje:" },
                titleText: { level: "Úroveň", duration: "výstavba" },
                buildTab: "Budovať",
                masonSettingsTab: "Nastavenia KA Stavbára",
                buildAll: "Budovať všetko",
                buildAllTitle: "Pridať všetky budovy do stavebnej fronty KA Stavbára",
                cancelAll: "Zrušiť všetko",
                cancelAllTitle: "Odstrániť všetky budovy zo stavebnej fronty KA Stavbára",
                showAll: "Zobraziť všetko",
                showAllTitle: "V zozname budov zobraz všetky budovy",
                doNotShowAll: "Nezobraziť všetko",
                doNotShowAllTitle:
                    "V zozname budov zobraz len budovy s takmer splnenými podmienkami",
                acknowledgeChanges: "Potvrdiť zmeny",
                acknowledgeChangesTitle: "Odstráni výkričník z titulu stránky",
                turnOnUCSBrowsingTitle: "Zapnúť listovanie cez práve budované osady",
                turnOffUCSBrowsingTitle: "Vypnúť listovanie cez práve budované osady",
                options: {
                    legend: "Nastavenia KA Stavbára",
                    numberOfDays: 'Namiesto dátumu zobraziť v stĺpci "Ukončenie" počet dní',
                    numberButNotTomorrow:
                        "Namiesto 'zajtra' zobraziť v stĺpci \"Ukončenie\" '+1'",
                    summarizeMissingResources: "Spočítavať chýbajúce suroviny",
                    showAllBuildings: "V zozname budov zobraziť všetky budovy",
                    showAllLinksInPA:
                        "Povoliť pridanie všetkých budov do stavebnej fronty KA Stavbára pod prémiovým účtom",
                    removePremiumButtons: 'Odstrániť "úžasné" Prémium tlačidlá',
                    automaticallyAddMiller:
                        "Automaticky pridať Mlyn do stavebnej fronty, keď sú potrební osadníci",
                    delayForRefresh: "Interval obnovovania stránky (v minútach)",
                    language: "Jazyk",
                    automaticLanguage: "nastaviť automaticky",
                    apply: "Použiť nastavenia",
                    checkForUpdate: "Skontrolovať aktualizácie",
                    limitPremiumQueue: "Obmedzenie stavebnej fronty prémiového účtu",
                    noLimitPremiumQueue: "bez obmedzenia",
                    highlightRow:
                        "Zvýrazniť riadok pod kurzorom v stavebnej fronte KA Stavbára",
                    replaceTime: "Použiť čas počítača namiesto času servera",
                    changeNotification:
                        "Upozorniť na zmeny v stavebnej fronte KA Stavbára (výkričník v titule stránky)",
                    hideMaxLevelBuilding: "Skryť budovy maximálnej úrovne",
                    dontRefresh: "Neobnovovať stránku, ak je stavebná fronta plná",
                    shiftWindow:
                        "Posuň stránku prehliadača nahor, aby sa skryla hlavička stránky",
                },
            },
        };
    
        Core.Features = Core.Features || {};
        Core.Features.BobBuilderTranslations = TRANSLATIONS;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/bob-the-builder/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/bob-the-builder/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
        const SPEED_KEY = "bobTheBuilder.worldSpeed";
        const SPEED_FETCHED_KEY = "bobTheBuilder.speedFetched";
        const OPTS_KEY = "bobTheBuilder.opts";
        const UCS_KEY = "bobTheBuilder.ucs";
        const QUEUES_KEY = "bobTheBuilder.queues";
    
        const DEFAULT_OPTS = {
            showAllLinksInPA: true,
            showAllBuildings: false,
            showNumberOfDays: true,
            showMissingResourcesIncrementaly: true,
            showNumberInsteadOfTomorrow: false,
            removeAwesomePremiumButtons: false,
            highlightRow: true,
            automaticallyAddMiller: false,
            selectUCS: false,
            changeNotification: false,
            hideMaxLevelBuilding: false,
            dontRefreshOnFullQueue: false,
            shiftWindow: true,
            delayForRefresh: 5,
            forcedLanguage: "-",
            limitPremiumQueue: 0,
        };
    
        /**
         * Bob the Builder — single-adapter feature.
         *
         * Owns: queue model classes, options, world-speed cache, tick.
         * Adapter owns: all DOM reading/writing and the STRUCTURE constants.
         */
        function createBobTheBuilderFeature({ adapter, storage, modules, translations }) {
            const { B, BUILDING_ORDER, SPRTR, ITEM_SPRTR, SETT_SPRTR,
                EXCL, NO_EXCL, AT_END, NO_SETT, MS_OF_DAY,
                ICON_LOCK, ICON_UNLOCK,
                RESOURCES } = adapter;
    
            const TRANSLATIONS = translations || {};
            // STRUCTURE is injected by the module at registration time.
            let STRUCTURE = adapter.getStructure();
    
            // ── Options ────────────────────────────────────────────────
            function loadOptions() {
                const saved = storage.get(OPTS_KEY, null);
                return Object.assign({}, DEFAULT_OPTS, saved || {});
            }
            function saveOptions(opts) {
                storage.set(OPTS_KEY, opts);
            }
    
            function getDelayForRefreshMs(opts) {
                return opts.delayForRefresh * 60 * 1000 +
                    Math.round(30 * 1000 * (2 * Math.random() - 1));
            }
    
            // ── World speed cache ──────────────────────────────────────
            function getCachedWorldSpeed() {
                const cache = storage.get(SPEED_KEY, {}) || {};
                const host = window.location.hostname;
                return typeof cache[host] === "number" && cache[host] > 0 ? cache[host] : 1;
            }
            function setCachedWorldSpeed(speed) {
                const cache = storage.get(SPEED_KEY, {}) || {};
                cache[window.location.hostname] = speed;
                storage.set(SPEED_KEY, cache);
            }
    
            let _speedFetchInFlight = null;
            function fetchWorldSpeedAsync() {
                if (_speedFetchInFlight) return _speedFetchInFlight;
                _speedFetchInFlight = fetch("/help.php?m=worldinfo", { credentials: "same-origin" })
                    .then((r) => (r.ok ? r.text() : null))
                    .then((html) => {
                        if (!html) return 0;
                        const doc = new DOMParser().parseFromString(html, "text/html");
                        const rows = doc.querySelectorAll("table tr");
                        let speed = 0;
                        for (const row of rows) {
                            const cells = row.querySelectorAll("td");
                            if (cells.length < 2) continue;
                            const k = (cells[0].textContent || "").trim().toLowerCase();
                            const v = parseFloat((cells[1].textContent || "").trim());
                            if (!isNaN(v) && v > 0 && v < 100 &&
                                (k === "speed" || k === "geschwindigkeit" ||
                                    k === "rychlost" || k === "prędkość" ||
                                    k === "velocidad" || k === "viteza" ||
                                    k === "snelheid" || k === "sebesség" ||
                                    k === "vitesse" || k === "velocità" ||
                                    k === "скорость")) {
                                speed = v;
                                break;
                            }
                        }
                        if (!speed) {
                            for (const row of rows) {
                                const cells = row.querySelectorAll("td");
                                if (cells.length < 2) continue;
                                const v = parseFloat((cells[1].textContent || "").trim());
                                if (!isNaN(v) && v > 0 && v <= 50 && Number.isInteger(v)) {
                                    speed = v;
                                    break;
                                }
                            }
                        }
                        if (speed > 0) setCachedWorldSpeed(speed);
                        return speed;
                    })
                    .catch(() => 0)
                    .finally(() => { _speedFetchInFlight = null; });
                return _speedFetchInFlight;
            }
    
            // ── getRealTime (uses castle bonus + world speed) ──────────
            function getRealTime(_B, _L, _C, state) {
                if (_L < 1 || _L - 1 >= STRUCTURE[_B].maxLevel) return 0;
                _L--;
                const castle = STRUCTURE[B.castle];
                const curLevel = (state ? state.curLevels[B.castle] : -1) - 1;
                const maxLevel = castle.maxLevel - 1;
                let cIdx = _C - 1;
                if (cIdx < curLevel || cIdx > maxLevel) cIdx = curLevel;
                if (cIdx < 0) cIdx = 0;
                const ms = (adapter.getMilliseconds(STRUCTURE[_B].buildTime[_L]) *
                    castle.special.value[cIdx]) /
                    castle.special.value[maxLevel];
                const speed = state && state.worldSpeed > 0 ? state.worldSpeed : 1;
                return ms / speed;
            }
    
            // ── Centralised UCS & Queue storage ────────────────────────
            function loadUCSMap() { return storage.get(UCS_KEY, {}) || {}; }
            function saveUCSMap(map) { storage.set(UCS_KEY, map); }
            function loadQueueMap() { return storage.get(QUEUES_KEY, {}) || {}; }
            function saveQueueMap(map) { storage.set(QUEUES_KEY, map); }
    
            // ── Settlement class ───────────────────────────────────────
            class Settlement {
                constructor(id, name, x, y, changed, wLevel) {
                    this.ID = parseInt(id);
                    this.name = (name || "").trim();
                    this.x = parseInt(x) || 0;
                    this.y = parseInt(y) || 0;
                    this.changed = changed === true;
                    this.wLevel = parseInt(wLevel) || 0;
                }
                getRec(IS) {
                    return [
                        this.ID, this.name, this.x, this.y,
                        this.changed ? EXCL : NO_EXCL,
                        this.wLevel,
                    ].join(IS);
                }
                setName(name) { this.name = (name || "").trim(); }
                readFromPage() {
                    const div = document.getElementById("settlement");
                    if (div) {
                        const parts = div.innerHTML.split(SETT_SPRTR);
                        this.x = parseInt(parts[0]) || this.x;
                        this.y = parseInt(parts[1]) || this.y;
                        this.name = (parts[2] || "").trim() || this.name;
                    }
                }
            }
    
            // ── UCSList ────────────────────────────────────────────────
            class UCSList {
                constructor(label, map) {
                    this.Queue = [];
                    this.label = label;
                    this._map = map || loadUCSMap();
                }
                _sortByName(a, b) {
                    return a.name > b.name ? 1 : a.name < b.name ? -1 : 0;
                }
                putSett(id, name, x, y, ch, wl) {
                    const ix = this.getSettIndex(id);
                    if (ix !== NO_SETT) {
                        this.Queue[ix].setName(name);
                        if (this.Queue[ix].wLevel != wl) {
                            if (this.Queue[ix].wLevel != 0) this.Queue[ix].changed = true;
                            this.Queue[ix].wLevel = parseInt(wl) || 0;
                        }
                    } else {
                        this.Queue.push(new Settlement(id, name, x, y, ch, wl));
                        this.Queue.sort(this._sortByName);
                    }
                }
                putSettStr(str) {
                    const a = str.split(ITEM_SPRTR);
                    this.putSett(
                        a[0], a[1], a[2], a[3],
                        a.length > 4 ? a[4] === EXCL : false,
                        a.length > 5 ? a[5] : 0,
                    );
                }
                removeSett(id) {
                    const ix = this.getSettIndex(id);
                    if (ix !== NO_SETT) this.Queue.splice(ix, 1);
                }
                readQueue() {
                    this.Queue.length = 0;
                    const raw = (this._map[this.label] || "").trim();
                    if (!raw) return;
                    const parts = raw.split(SPRTR);
                    for (const p of parts) if (p) this.putSettStr(p);
                }
                saveQueue() {
                    if (this.isFilled()) {
                        this._map[this.label] = this.Queue
                            .map((s) => s.getRec(ITEM_SPRTR))
                            .join(SPRTR);
                    } else {
                        delete this._map[this.label];
                    }
                    saveUCSMap(this._map);
                }
                isFilled() { return this.Queue.length > 0; }
                getSettIndex(id) {
                    const idN = parseInt(id);
                    for (let i = 0; i < this.Queue.length; i++) {
                        if (this.Queue[i].ID === idN) return i;
                    }
                    return NO_SETT;
                }
                getPreviousSett(id) {
                    const ix = this.getSettIndex(id);
                    return ix !== NO_SETT && ix > 0 ? ix - 1 : NO_SETT;
                }
                getNextSett(id) {
                    const ix = this.getSettIndex(id);
                    return ix !== NO_SETT && ix < this.Queue.length - 1 ? ix + 1 : NO_SETT;
                }
                setChange(id) {
                    const ix = this.getSettIndex(id);
                    if (ix !== NO_SETT) {
                        this.readQueue();
                        const ix2 = this.getSettIndex(id);
                        if (ix2 !== NO_SETT) this.Queue[ix2].changed = true;
                    }
                }
                clearChange(id) {
                    const ix = this.getSettIndex(id);
                    if (ix !== NO_SETT) {
                        this.readQueue();
                        const ix2 = this.getSettIndex(id);
                        if (ix2 !== NO_SETT) this.Queue[ix2].changed = false;
                    }
                }
                isChanged(id) {
                    const ix = this.getSettIndex(id);
                    return ix !== NO_SETT && this.Queue[ix].changed === true;
                }
            }
    
            // ── WaitingBuilding ────────────────────────────────────────
            class WaitingBuilding {
                constructor(build, doNotOvertake, autoBuild) {
                    this.build = build;
                    this.level = 0;
                    this.doNotOvertake = !!doNotOvertake;
                    this.autoBuild = !!autoBuild;
                }
                getRec(IS) {
                    return [
                        this.build,
                        this.isOvertakeble() ? "O" : "N",
                        this.buildAutomatically() ? "B" : "N",
                    ].join(IS);
                }
                fromRec(rec, IS) {
                    const a = rec.split(IS);
                    this.build = a[0];
                    if (a.length > 1) this.doNotOvertake = a[1] === "N";
                    if (a.length > 2) this.autoBuild = a[2] === "B";
                }
                legal() { return STRUCTURE[this.build] !== undefined; }
                getLevel() { return 1 * this.level; }
                isOvertakeble() { return this.doNotOvertake === false; }
                changeOvertaking() { this.doNotOvertake = !this.doNotOvertake; }
                buildAutomatically() { return this.autoBuild === true; }
                changeAutobuilding() { this.autoBuild = !this.autoBuild; }
                getName() { return STRUCTURE[this.build].name; }
                getType() { return this.build; }
                getImg() { return STRUCTURE[this.build].littleImg; }
                getDuration(_C, state) {
                    let lvl = this.getLevel();
                    const s = STRUCTURE[this.build];
                    if (this.buildAutomatically()) {
                        let ms = 0;
                        let castle = _C;
                        const inc = this.build !== B.castle ? 0 : 1;
                        while (lvl <= s.maxLevel) {
                            ms += getRealTime(this.build, lvl++, castle, state);
                            castle += inc;
                        }
                        return ms;
                    }
                    return getRealTime(this.build, lvl, _C, state);
                }
                getDurationTxt(_C, state) {
                    return adapter.millisecondsToString(this.getDuration(_C, state), true);
                }
                getAmount(resource) {
                    let lvl = this.getLevel() - 1;
                    const s = STRUCTURE[this.build];
                    if (this.buildAutomatically()) {
                        let x = 0;
                        while (lvl < s.maxLevel) x += s.limit[resource][lvl++];
                        return x;
                    }
                    return s.limit[resource][lvl];
                }
                setMinLevel(state) {
                    if (this.getLevel() <= state.curLevels[this.build]) {
                        this.level = state.curLevels[this.build] + 1;
                    }
                }
                settlersNeeded(state) {
                    const lvl = this.getLevel() - 1;
                    return STRUCTURE[this.build].limit.workers[lvl] > state.resources.workers.amount;
                }
                resourcesNeeded(state) {
                    const lvl = this.getLevel() - 1;
                    const s = STRUCTURE[this.build];
                    return s.limit.stone[lvl] > state.resources.stone.amount ||
                        s.limit.wood[lvl] > state.resources.wood.amount ||
                        s.limit.iron[lvl] > state.resources.iron.amount;
                }
                readyForBuilding(state) {
                    return !this.resourcesNeeded(state) && this.requirementsMet(state);
                }
                requirementsMet(state) {
                    const s = STRUCTURE[this.build];
                    if (!s.requirements) return true;
                    for (let i = 0; i < BUILDING_ORDER.length; i++) {
                        const req = s.requirements[i];
                        if (req > 0 && state.curLevels[BUILDING_ORDER[i]] < req) return false;
                    }
                    return true;
                }
                getWorkersFutureNumber() {
                    const millerMax = STRUCTURE[B.miller].maxLevel;
                    const lvl = this.buildAutomatically() ? millerMax : this.getLevel();
                    return STRUCTURE[B.miller].special.value[lvl - 1];
                }
            }
    
            // ── WaitingQueue ───────────────────────────────────────────
            class WaitingQueue {
                constructor(label, constructionQueue, map) {
                    this.Queue = [];
                    this.label = label;
                    this.levelTXT = "";
                    this.cq = constructionQueue;
                    this._map = map || loadQueueMap();
                }
                _checkLevel(state) {
                    if (!this.isFilled()) return;
                    for (let i = 0; i < this.Queue.length; i++) {
                        let maxL = this.cq.getMaxLevel(
                            this.Queue[i].build,
                            state.curLevels[this.Queue[i].build],
                        );
                        if (maxL < 0) maxL = 0;
                        if (maxL >= STRUCTURE[this.Queue[i].build].maxLevel) {
                            this.Queue.splice(i, 1);
                            i--;
                        } else {
                            this.Queue[i].level = maxL + 1;
                        }
                    }
                    if (this.Queue.length > 1) {
                        for (let i = 1; i < this.Queue.length; i++) {
                            for (let j = 0; j < i; j++) {
                                if (this.Queue[i].build === this.Queue[j].build) {
                                    ++this.Queue[i].level;
                                }
                            }
                            if (this.Queue[i].level > STRUCTURE[this.Queue[i].build].maxLevel) {
                                this.Queue.splice(i, 1);
                                i--;
                            }
                        }
                    }
                }
                putBuilding(buildKey, doNotOvertake, autoBuild, num, state) {
                    const c = new WaitingBuilding(buildKey, doNotOvertake, autoBuild);
                    if (!c.legal()) return;
                    c.setMinLevel(state);
                    if (num < 0) this.Queue.push(c);
                    else if (num === 0) this.Queue.unshift(c);
                    else if (num < this.Queue.length) this.Queue.splice(num, 0, c);
                    else this.Queue.push(c);
                    this._checkLevel(state);
                }
                putBuildingStr(str, state) {
                    const c = new WaitingBuilding("", false, false);
                    c.fromRec(str, ITEM_SPRTR);
                    if (c.legal()) {
                        c.setMinLevel(state);
                        this.Queue.push(c);
                        this._checkLevel(state);
                    }
                }
                removeBuilding(num, state) {
                    if (num > -1 && num < this.Queue.length) {
                        this.Queue.splice(num, 1);
                        this._checkLevel(state);
                    }
                }
                removeAllBuildings() { this.Queue.length = 0; }
                moveBuildingUp(num, state) {
                    if (num > 0 && num < this.Queue.length) {
                        const o = new WaitingBuilding(
                            this.Queue[num].build,
                            !this.Queue[num].isOvertakeble(),
                            this.Queue[num].buildAutomatically(),
                        );
                        this.Queue.splice(num, 1);
                        this.Queue.splice(num - 1, 0, o);
                        this._checkLevel(state);
                    }
                }
                moveBuildingDown(num, state) {
                    if (num > -1 && num < this.Queue.length - 1) {
                        const o = new WaitingBuilding(
                            this.Queue[num].build,
                            !this.Queue[num].isOvertakeble(),
                            this.Queue[num].buildAutomatically(),
                        );
                        this.Queue.splice(num, 1);
                        this.Queue.splice(num + 1, 0, o);
                        this._checkLevel(state);
                    }
                }
                changeOvertaking(num) {
                    if (num > -1 && num < this.Queue.length) this.Queue[num].changeOvertaking();
                }
                changeAutobuilding(num) {
                    if (num > -1 && num < this.Queue.length) this.Queue[num].changeAutobuilding();
                }
                canOvertake(num) {
                    if (num > -1 && num < this.Queue.length) {
                        for (let i = 0; i < num; i++) {
                            if (!this.Queue[i].isOvertakeble()) return false;
                        }
                        return true;
                    }
                    return false;
                }
                readQueue(state) {
                    const raw = (this._map[this.label] || "").trim();
                    if (!raw) return;
                    const parts = raw.split(SPRTR);
                    this.levelTXT = parts[0];
                    for (let i = 1; i < parts.length; i++) {
                        this.putBuildingStr(parts[i], state);
                    }
                    this._checkLevel(state);
                }
                saveQueue() {
                    if (this.isFilled()) {
                        let txt = this.levelTXT;
                        for (const wb of this.Queue) txt += SPRTR + wb.getRec(ITEM_SPRTR);
                        this._map[this.label] = txt;
                    } else {
                        delete this._map[this.label];
                    }
                    saveQueueMap(this._map);
                }
                isFilled() { return this.Queue.length > 0; }
                getMaxLevel(BT, state) {
                    let maxLevel = this.cq.getMaxLevel(BT, state.curLevels[BT]);
                    for (let i = this.Queue.length - 1; i >= 0; i--) {
                        if (this.Queue[i].build === BT) {
                            if (this.Queue[i].buildAutomatically()) {
                                maxLevel = STRUCTURE[BT].maxLevel;
                            } else {
                                maxLevel = this.Queue[i].getLevel();
                            }
                            break;
                        }
                    }
                    return maxLevel;
                }
                getActLevel(BT, state) { return state.curLevels[BT]; }
                findLevelTXT() {
                    const nodes = adapter.xpath(document, "//table/tbody/tr/td/h1");
                    if (nodes.snapshotLength === 1) {
                        const m = nodes.snapshotItem(0).innerHTML.match(/\((\D{1,}) (\d{1,})\)/);
                        if (m && m.length === 3) this.levelTXT = m[1];
                    }
                }
            }
    
            // ── ConstructionQueue ──────────────────────────────────────
            class ConstructionQueue {
                constructor(ctTable, isPremium, premiumLimit) {
                    this.Queue = [];
                    this.premiumAccount = !!isPremium;
                    this.premiumLimit = premiumLimit || 0;
                    this.thereIsCT = !!ctTable;
                    this.demolitionsNumber = 0;
    
                    if (this.thereIsCT) {
                        for (let i = 1; i < ctTable.rows.length; i++) {
                            const row = ctTable.rows[i];
                            if (row.cells.length >= adapter.CT_COMPLETION) {
                                const c = {
                                    build: adapter.getBuildingTypeFromCell(
                                        row.cells[adapter.CT_CONTRACT],
                                    ),
                                    completion: row.cells[adapter.CT_COMPLETION].innerHTML,
                                    level: 1 * adapter.getBuildingLevelFromCell(
                                        row.cells[adapter.CT_CONTRACT],
                                    ),
                                };
                                c.isDemolition = function () { return this.level === 0; };
                                c.getType = function () { return this.build; };
                                c.getLevel = function () { return 1 * this.level; };
                                c.getDuration = function (_C, state) {
                                    return getRealTime(this.build, this.getLevel(), _C, state);
                                };
                                this.Queue.push(c);
                                if (c.isDemolition()) this.demolitionsNumber++;
                            }
                        }
                    }
                }
                hasSpace() {
                    if (this.premiumAccount) {
                        return this.premiumLimit === 0 || this.Queue.length < this.premiumLimit;
                    }
                    return this.Queue.length - this.demolitionsNumber < 3;
                }
                getMaxLevel(BT, curLevel) {
                    let maxLevel = curLevel;
                    for (let i = this.Queue.length - 1; i >= 0; i--) {
                        if (this.Queue[i].build === BT) {
                            maxLevel = this.Queue[i].getLevel();
                            break;
                        }
                    }
                    return maxLevel;
                }
            }
    
            // ── Helpers exposed to the adapter ─────────────────────────
            function removeFromUCS(villageID) {
                const u = new UCSList(window.location.hostname.toUpperCase() + " UCS");
                u.readQueue();
                u.removeSett(villageID);
                u.saveQueue();
            }
    
            function addToUCS(villageID, state) {
                const u = new UCSList(window.location.hostname.toUpperCase() + " UCS");
                u.readQueue();
                const cs = new Settlement(
                    villageID, "", 0, 0, false,
                    state.curLevels[B.warehouse],
                );
                cs.readFromPage();
                u.putSett(villageID, cs.name, cs.x, cs.y, false, cs.wLevel);
                u.saveQueue();
            }
    
            // ── Tick ───────────────────────────────────────────────────
            let _lastRunHref = null;
            let _refreshTimer = 0;
            let destroyed = false;
            let started = false;
    
            function tick(ctx) {
                if (ctx.s !== "build_main") return;
                if (destroyed) return;
                if (_lastRunHref === window.location.href &&
                    document.querySelector("[data-bob-rendered]")) return;
    
                const villageID = adapter.getVillageID();
                if (villageID === NO_SETT) return;
    
                const opts = loadOptions();
                const caption = new adapter.Caption(window.location.hostname, TRANSLATIONS);
                caption.setLanguage(opts.forcedLanguage);
    
                const gameVer = adapter.getGameVersion();
                const modern = adapter.isModernStyle("mainBuild");
                const premium = adapter.isPremiumAccount(gameVer);
                const LoB = adapter.getListOfBuildings(modern);
                if (!LoB) return;
    
                const mParam = adapter.paramValueFromHref("M", window.location.href);
                if (mParam && mParam !== adapter.BUILD_PARAM) return;
    
                const worldSpeed = getCachedWorldSpeed();
                if (worldSpeed === 1 && !storage.get(SPEED_FETCHED_KEY, false)) {
                    fetchWorldSpeedAsync().then((speed) => {
                        if (destroyed) return;
                        if (speed && speed !== 1) {
                            storage.set(SPEED_FETCHED_KEY, true);
                            _lastRunHref = null;
                            document.querySelector("[data-bob-rendered]")?.removeAttribute("data-bob-rendered");
                            tick(ctx);
                        }
                    });
                }
    
                const state = {
                    villageID,
                    modern,
                    premium,
                    opts,
                    caption,
                    gameVer,
                    worldSpeed,
                    curLevels: {},
                    resources: {
                        stone: { amount: 0, img: adapter.RES_IMG.stone, missing: 0 },
                        wood: { amount: 0, img: adapter.RES_IMG.wood, missing: 0 },
                        iron: { amount: 0, img: adapter.RES_IMG.iron, missing: 0 },
                        workers: { amount: 0, img: adapter.RES_IMG.workers, missing: -1 },
                    },
                };
                // Augment opts with a `.save()` shim so adapter buttons can persist
                state.opts.save = () => saveOptions(opts);
    
                for (const k of BUILDING_ORDER) {
                    state.curLevels[k] = STRUCTURE[k].startsAtZero ? 0 : -1;
                }
    
                // Find upgrade link
                let upgradeLink = "";
                const linkXp = modern
                    ? '//div[@class="button"]/a[contains(@href,"a=buildBuilding")]'
                    : 'descendant::td/a[contains(@href,"a=buildBuilding")]';
                const linkNodes = modern ? adapter.xpath(document, linkXp) : adapter.xpath(LoB, linkXp);
                if (linkNodes.snapshotLength > 0) {
                    upgradeLink = linkNodes.snapshotItem(0).href;
                }
    
                const masonLabel = window.location.hostname.toUpperCase() + " " + villageID;
                const settsLabel = window.location.hostname.toUpperCase() + " UCS";
    
                const ctTable = adapter.getConstructionTable();
                const cq = new ConstructionQueue(ctTable, premium, opts.limitPremiumQueue);
    
                if (ctTable) {
                    const span = adapter.xpath(ctTable, 'descendant::span[@class="countdown"]');
                    if (span.snapshotLength === 1) {
                        const s = span.snapshotItem(0);
                        if (s.hasAttribute("time") && parseInt(s.getAttribute("time")) < 1) {
                            window.location.href = window.location.href;
                            return;
                        }
                    }
                }
    
                if (!_refreshTimer) {
                    _refreshTimer = setTimeout(() => {
                        _refreshTimer = null;
                        location.reload();
                    }, getDelayForRefreshMs(opts));
                }
    
                adapter.setCurrentLevels(LoB, modern, state);
                adapter.readSupplies(state, gameVer);
    
                const currSett = new Settlement(
                    villageID, "", 0, 0, false,
                    state.curLevels[B.warehouse],
                );
                currSett.readFromPage();
    
                const ucsList = new UCSList(settsLabel, loadUCSMap());
                ucsList.readQueue();
    
                const wq = new WaitingQueue(masonLabel, cq, loadQueueMap());
                wq.readQueue(state);
                wq.findLevelTXT();
    
                if (wq.isFilled()) {
                    ucsList.putSett(
                        villageID, currSett.name, currSett.x, currSett.y,
                        false, currSett.wLevel,
                    );
                } else {
                    ucsList.removeSett(villageID);
                }
                ucsList.saveQueue();
    
                const placeForCT = adapter.xpath(
                    document, '//div[contains(@style,"img/tabs/menue_back.png")]');
                let p2i = placeForCT.snapshotLength === 1 ? placeForCT.snapshotItem(0) : LoB;
                while (p2i && p2i.nodeName !== "BR") p2i = adapter.getPreviousSiblingEl(p2i);
                if (!p2i && !ctTable) return;
    
                LoB.setAttribute("data-bob-rendered", "1");
                _lastRunHref = window.location.href;
    
                const winHost = window.location.protocol + "//" + window.location.host;
    
                const helpers = {
                    getRealTime,
                    removeFromUCS,
                    addToUCS,
                };
    
                adapter.renderUCSArrows(state, ucsList, winHost, helpers);
                adapter.renderConstructionTable(
                    state, ucsList, wq, cq, ctTable, p2i, winHost, LoB, helpers,
                );
                adapter.renderTabs(state, LoB, winHost);
                adapter.renderListLinks(state, wq, LoB, modern, helpers);
    
                if (opts.hideMaxLevelBuilding) {
                    const outer = adapter.getBuildingsList(LoB, modern);
                    for (let i = 0; i < outer.snapshotLength; i++) {
                        if (modern) {
                            const xDiv = outer.snapshotItem(i);
                            const t = adapter.getBuildingTypeFromCell(
                                adapter.getFirstChildEl(xDiv));
                            if (t && wq.getActLevel(t, state) >= STRUCTURE[t].maxLevel) {
                                xDiv.parentNode.removeChild(xDiv);
                            } else {
                                adapter.removeMultipleBR(xDiv);
                            }
                        } else {
                            const oTable = outer.snapshotItem(i);
                            const inner = adapter.getInnerTable(oTable);
                            if (!inner) continue;
                            const t = adapter.getBuildingTypeFromCell(
                                inner.rows[0].cells[adapter.BT_BUILDINGS]);
                            if (t && wq.getActLevel(t, state) >= STRUCTURE[t].maxLevel) {
                                oTable.parentNode.removeChild(oTable);
                            }
                        }
                    }
                }
    
                if (opts.removeAwesomePremiumButtons) {
                    const btns = adapter.xpath(
                        document,
                        '//a[contains(@class,"awesome-button") and contains(@class,"premium-button")]');
                    for (let i = 0; i < btns.snapshotLength; i++) {
                        btns.snapshotItem(i).parentNode.removeChild(btns.snapshotItem(i));
                    }
                }
    
                {
                    const TITLE_MARK = EXCL + " ";
                    const marked = document.title.startsWith(TITLE_MARK);
                    const shouldMark = opts.changeNotification && ucsList.isChanged(villageID);
    
                    if (shouldMark && !marked) {
                        document.title = TITLE_MARK + document.title;
                    } else if (!shouldMark && marked) {
                        document.title = document.title.slice(TITLE_MARK.length);
                    }
                }
    
                if (opts.shiftWindow) window.scrollTo(0, 153);
    
                // Auto-add / auto-fire logic
                if (wq.isFilled()) {
                    const ctSpace = cq.hasSpace();
                    if (ctSpace) {
                        for (let i = 0; i < wq.Queue.length; i++) {
                            if (i !== 0 && !wq.canOvertake(i)) continue;
    
                            const item = wq.Queue[i];
                            if (opts.automaticallyAddMiller &&
                                item.settlersNeeded(state) &&
                                !item.resourcesNeeded(state) &&
                                item.requirementsMet(state)) {
                                wq.putBuilding(B.miller, false, false, i, state);
                            }
    
                            const item2 = wq.Queue[i];
                            if (item2.readyForBuilding(state) && upgradeLink) {
                                const tmpBuild = item2.build;
                                if (!item2.buildAutomatically() ||
                                    item2.getLevel() >= STRUCTURE[item2.build].maxLevel) {
                                    wq.removeBuilding(i, state);
                                    wq.saveQueue();
                                    if (!wq.isFilled()) ucsList.removeSett(villageID);
                                }
                                ucsList.setChange(villageID);
                                ucsList.saveQueue();
                                window.location.href = adapter.replaceUrlParam(
                                    upgradeLink, "build", tmpBuild);
                                return;
                            }
                        }
                        if (wq.Queue.length === 1 && wq.Queue[0].build === B.memorial) {
                            if (_refreshTimer) clearTimeout(_refreshTimer);
                        }
                    } else {
                        if (opts.dontRefreshOnFullQueue && _refreshTimer) {
                            clearTimeout(_refreshTimer);
                        }
                    }
                }
            }
    
            // ── Destroy ────────────────────────────────────────────────
            function destroy() {
                destroyed = true;
                if (_refreshTimer) {
                    clearTimeout(_refreshTimer);
                    _refreshTimer = null;
                }
                _lastRunHref = null;
                adapter.cleanup();
            }
    
            // ── Public ─────────────────────────────────────────────────
            return {
                tick,
                destroy,
                loadOptions,
                saveOptions,
                getLanguageList(domain) {
                    const c = new adapter.Caption(domain || window.location.hostname, TRANSLATIONS);
                    return c.getLanguageList();
                },
                setStructure(table) {
                    STRUCTURE = table;
                    adapter.setStructure(table);
                },
            };
        }
    
        // ── Translations injected by the module ────────────────────────
        let TRANSLATIONS = {};
    
        function setTranslations(t) { TRANSLATIONS = t; }
    
        Core.Features = Core.Features || {};
        Core.Features.createBobTheBuilderFeature = createBobTheBuilderFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/message-center-pro/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/message-center-pro/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const MOD_ID = "messageCenterPRO";
        const SELECTED_KEY = "messageCenterPRO.selected";
    
        /**
         * Message Center PRO — single-adapter feature.
         *
         * Owns the persistent "selected" set of message IDs and all the
         * action handlers (select-by-type, select-all, clear, bulk delete,
         * single delete).
         *
         * The adapter owns DOM scraping and UI construction.
         */
        function createMessageCenterProFeature({ adapter, storage }) {
            let selected = new Set(storage.get(SELECTED_KEY, []) || []);
            let lastUrl = null;
    
            // ── Persistence ────────────────────────────────────────────
            function saveSelected() {
                try {
                    storage.set(SELECTED_KEY, [...selected]);
                } catch (e) {
                    Core.SEED.warn("[MsgPro] saveSelected failed:", e);
                }
            }
    
            // ── Selection ──────────────────────────────────────────────
            function syncRowFromState(row) {
                const id = adapter.getId(row);
                if (!id) return;
                adapter.setCheckbox(row, selected.has(id));
            }
    
            function renderAll() {
                adapter.getRows().forEach(syncRowFromState);
            }
    
            function selectByType(type) {
                adapter.getRows().forEach((row) => {
                    const id = adapter.getId(row);
                    if (!id) return;
                    if (adapter.detectType(row) === type) selected.add(id);
                });
                saveSelected();
                renderAll();
            }
    
            function selectAll() {
                selected.clear();
                adapter.getRows().forEach((row) => {
                    const id = adapter.getId(row);
                    if (id) selected.add(id);
                });
                saveSelected();
                renderAll();
            }
    
            function clearSelection() {
                selected.clear();
                saveSelected();
                renderAll();
            }
    
            // ── Delete ─────────────────────────────────────────────────
            async function bulkDelete() {
                const ids = [...selected];
                adapter.checkCheckboxForIds(ids);
                selected.clear();
                saveSelected();
                adapter.clickDeleteInForm();
            }
    
            function singleDelete() {
                adapter.clickSingleDelete();
            }
    
            // ── Bulk checkbox binding ──────────────────────────────────
            function bindCheckboxes() {
                adapter.getRows().forEach((row) => {
                    const cb = adapter.getCheckbox(row);
                    if (!cb || cb._seedMcBound) return;
                    cb._seedMcBound = true;
                    const id = adapter.getId(row);
                    if (!id) return;
                    cb.addEventListener("change", () => {
                        if (cb.checked) selected.add(id);
                        else selected.delete(id);
                        saveSelected();
                    });
                });
            }
    
            // ── UI mount ───────────────────────────────────────────────
            function ensureBulkBar() {
                adapter.mountBulkBar({
                    onSelectByType: selectByType,
                    onSelectAll: selectAll,
                    onClearSelection: clearSelection,
                    onBulkDelete: bulkDelete,
                });
            }
    
            function ensureSingleBar() {
                adapter.mountSingleBar({
                    onSingleDelete: singleDelete,
                });
            }
    
            // ── Tick ───────────────────────────────────────────────────
            function tick(ctx) {
                const currentUrl = location.href;
                if (currentUrl !== lastUrl) {
                    lastUrl = currentUrl;
                    ensureBulkBar();
                    ensureSingleBar();
                } else {
                    if (!document.getElementById("msg_pro_bar")
                        && !document.getElementById("msg_single_bar")) {
                        ensureBulkBar();
                        ensureSingleBar();
                    }
                }
    
                if (adapter.findMessageForm()) {
                    bindCheckboxes();
                    renderAll();
                }
    
                adapter.addNavigationButtons();
            }
    
            // ── Destroy ────────────────────────────────────────────────
            function destroy() {
                selected.clear();
                adapter.cleanup();
                lastUrl = null;
            }
    
            return { tick, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createMessageCenterProFeature = createMessageCenterProFeature;
    })();
// ═══════════════════════════════════════════════════════════
// packages/features/arrival-time/index.js
// ═══════════════════════════════════════════════════════════

    // packages/features/arrival-time/index.js
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    
        const MOD_ID = "arrivalCountdown";
        const RATE_LIMIT_MS = 200;
    
        /**
         * Arrival Time — single-adapter feature.
         *
         * For each Commands row that shows a coarse "today/tomorrow … at HH:MM"
         * label, fetch the command detail page and replace the cell with the
         * exact HH:MM:SS (plus date if known).
         *
         * Network calls are throttled with a Semaphore and a fixed inter-request
         * delay so the server isn't hammered.
         */
        function createArrivalTimeFeature({ adapter, modules, semaphoreCls }) {
            const semaphore = new semaphoreCls(6);
            const queued = new Set();
            let destroyed = false;
    
            const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    
            // ── Single command processing ──────────────────────────────
            async function processCommand(entry) {
                await semaphore.acquire();
                try {
                    if (destroyed) return;
                    if (!modules.isEnabled(MOD_ID)) return;
    
                    const html = await adapter.fetchCommandHtml(entry.url);
                    if (destroyed) return;
    
                    const display = adapter.parseArrivalFromHtml(html);
                    if (display) {
                        adapter.setCellSuccess(entry.cell, entry.row, display);
                    } else {
                        adapter.setCellFailure(entry.cell, entry.row);
                    }
                } catch (e) {
                    adapter.setCellFailure(entry.cell, entry.row);
                    Core.SEED.warn("[ArrivalTime] cmd " + entry.cmdId + ":", e.message);
                } finally {
                    if (!destroyed) await sleep(RATE_LIMIT_MS);
                    semaphore.release();
                }
            }
    
            // ── Row sweep ──────────────────────────────────────────────
            function enrichRows() {
                if (destroyed) return;
    
                const pending = adapter.collectPendingRows(queued);
                for (const entry of pending) {
                    queued.add(entry.cmdId);
                    processCommand(entry);
                }
            }
    
            // ── Tick ───────────────────────────────────────────────────
            function tick() {
                if (destroyed) return;
                enrichRows();
            }
    
            // ── Destroy ────────────────────────────────────────────────
            function destroy() {
                destroyed = true;
                adapter.cleanup();
                queued.clear();
            }
    
            return { tick, destroy };
        }
    
        Core.Features = Core.Features || {};
        Core.Features.createArrivalTimeFeature = createArrivalTimeFeature;
    })();
    // ════════════════════════════════════════════════════════════
    // §modules
    // ════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// packages/modules/market-presets.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/market-presets.js
    let _marketPresetsFeature = null;
    
    Modules.register({
        id: "market-presets",
        title: "Market Presets (in-game)",
        group: "other",
        description: "One-click market presets. Editor is in Chapter II.",
        defaultEnabled: true,
    
        when(ctx) {
            return ctx.s === "build_market";
        },
    
        run() {
            if (!_marketPresetsFeature) {
                _marketPresetsFeature = Core.Features.createMarketPresetsFeature({
                    adapter: Core.Adapter.KingAge.market,
                    kv: window.localStorage,
                });
            }
            _marketPresetsFeature.tick();
        },
    
        onDisable() {
            if (_marketPresetsFeature) _marketPresetsFeature.destroy();
            _marketPresetsFeature = null;
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/research-all.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/research-all.js
    let _researchAllFeature = null;
    
    Modules.register({
        id: "research-all",
        title: "Research All",
        group: "other",
        description: "Adds a 'Research All' button to the barracks",
        defaultEnabled: true,
    
        when(ctx) {
            return ctx.s === "build_barracks" && ctx.m === "research";
        },
    
        run() {
            if (!_researchAllFeature) {
                _researchAllFeature = Core.Features.createResearchAllFeature({
                    adapter: Core.Adapter.KingAge.barracksResearch,
                });
            }
            _researchAllFeature.tick();
        },
    
        onDisable() {
            if (_researchAllFeature) _researchAllFeature.destroy();
            _researchAllFeature = null;
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/market-accept-total.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/market-accept-total.js
    let _marketAcceptTotalFeature = null;
    
    Modules.register({
        id: "market-accept-total",
        title: "Market Accept Totals",
        group: "other",
        description: "Displays totals on the market accept page.",
        defaultEnabled: false,
    
        when(ctx) {
            return ctx.s === "build_market" && ctx.m === "accept";
        },
    
        run() {
            if (!_marketAcceptTotalFeature) {
                _marketAcceptTotalFeature = Core.Features.createMarketAcceptTotalFeature({
                    adapter: Core.Adapter.KingAge.marketAccept,
                });
            }
            _marketAcceptTotalFeature.tick();
        },
    
        onDisable() {
            if (_marketAcceptTotalFeature) _marketAcceptTotalFeature.destroy();
            _marketAcceptTotalFeature = null;
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/resource-warning.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/bob-the-builder.js
    let _resourceWarningFeature = null;
    
    Modules.register({
        id: "resourceWarning",
        title: "Resource Warning",
        group: "other",
        description: "Highlights resource warehouse capacity.",
        defaultEnabled: true,
    
        when(ctx) {
            return ctx.s === "overview_villages" && ctx.m === "2";
        },
    
        run() {
            if (!_resourceWarningFeature) {
                _resourceWarningFeature = Core.Features.createResourceWarningFeature({
                    adapter: Core.Adapter.KingAge.overviewProduction,
                });
            }
            _resourceWarningFeature.tick();
        },
    
        onDisable() {
            if (_resourceWarningFeature) _resourceWarningFeature.destroy();
            _resourceWarningFeature = null;
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/default-tab.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/default-tab.js
    let _defaultTabFeature = null;
    
    Modules.register({
        id: "default-tab",
        title: "Default Tab",
        group: "standard",
        description: "Forces the Overviews link to open the Production tab (m=2)",
        defaultEnabled: true,
    
        run() {
            if (!_defaultTabFeature) {
                _defaultTabFeature = Core.Features.createDefaultTabFeature({
                    adapter: Core.Adapter.KingAge.headerLinks,
                });
            }
            _defaultTabFeature.tick();
        },
    
        onDisable() {
            if (_defaultTabFeature) _defaultTabFeature.destroy();
            _defaultTabFeature = null;
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/quick-notes.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/quick-notes.js
    let _quickNotesFeature = null;
    
    Modules.register({
        id: "quick-notes",
        title: "Quick Notes",
        group: "other",
        description:
            "Player notes are shared across all of a player's villages.",
        defaultEnabled: false,
    
        when(ctx) {
            return ctx.s === "info_village" || ctx.s === "map";
        },
    
        run(ctx) {
            if (!_quickNotesFeature) {
                _quickNotesFeature = Core.Features.createQuickNotesFeature({
                    villageAdapter: Core.Adapter.KingAge.quickNotesVillage,
                    mapAdapter: Core.Adapter.KingAge.quickNotesMap,
                    storage: Storage,
                });
            }
            _quickNotesFeature.tick(ctx);
        },
    
        onDisable() {
            if (_quickNotesFeature) {
                _quickNotesFeature.destroy();
                _quickNotesFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/group-membership.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/group-membership.js
    let _groupMembershipFeature = null;
    
    Modules.register({
        id: "group-membership",
        title: "Group Membership",
        group: "standard",
        description:
            "Displays checkbox to set groups for villages",
        defaultEnabled: true,
    
        when(ctx) {
            return ctx.s === "overview" && ctx.m === "";
        },
    
        run(ctx) {
            if (!_groupMembershipFeature) {
                _groupMembershipFeature = Core.Features.createGroupMembershipFeature({
                    adapter: Core.Adapter.KingAge.groupMembership,
                });
            }
            _groupMembershipFeature.tick(ctx);
        },
    
        onDisable() {
            if (_groupMembershipFeature) {
                _groupMembershipFeature.destroy();
                _groupMembershipFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/forum-village-fix.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/forum-village-fix.js
    let _forumVillageFixFeature = null;
    
    Modules.register({
        id: "forum-village-fix",
        title: "Forum Village Fix",
        group: "other",
        description:
            "Adds the current village ID to empty village= links on all forum pages.",
        defaultEnabled: true,
    
        when(ctx) {
            return /(?:s=forum_|m=forum)/.test(ctx.search || "");
        },
    
        run(ctx) {
            if (!_forumVillageFixFeature) {
                _forumVillageFixFeature = Core.Features.createForumVillageFixFeature({
                    adapter: Core.Adapter.KingAge.forumVillageFix,
                    storage: Storage,
                });
            }
            _forumVillageFixFeature.tick(ctx);
        },
    
        onDisable() {
            if (_forumVillageFixFeature) {
                _forumVillageFixFeature.destroy();
                _forumVillageFixFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/trooppoints-calc.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/trooppoints-calc.js
    let _troopPointsFeature = null;
    
    Modules.register({
        id: "trooppoints-calc",
        title: "Trooppoints Calculation",
        group: "combat",
        description: "Trooppoints calculation.",
        defaultEnabled: true,
    
        run(ctx) {
            if (!_troopPointsFeature) {
                _troopPointsFeature = Core.Features.createTroopPointsFeature({
                    adapter: Core.Adapter.KingAge.troopPoints,
                    storage: Storage,
                    fetchWithTimeout: SEED.fetchWithTimeout,
                    semaphoreCls: Core.Semaphore,
                });
            }
            _troopPointsFeature.tick(ctx);
        },
    
        onDisable() {
            if (_troopPointsFeature) {
                _troopPointsFeature.destroy();
                _troopPointsFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/settlement-navigator.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/settlement-navigator.js
    let _settlementNavigatorFeature = null;
    
    Modules.register({
        id: "settlement-navigator",
        title: "Settlement Navigator",
        group: "standard",
        description: "Prev/next settlement navigation bar",
        defaultEnabled: true,
    
        run(ctx) {
            if (!_settlementNavigatorFeature) {
                _settlementNavigatorFeature = Core.Features.createSettlementNavigatorFeature({
                    adapter: Core.Adapter.KingAge.settlementNavigator,
                    storage: Storage,
                    modules: Modules,
                    fetchWithTimeout: SEED.fetchWithTimeout,
                });
            }
            _settlementNavigatorFeature.tick(ctx);
        },
    
        onDisable() {
            if (_settlementNavigatorFeature) {
                _settlementNavigatorFeature.destroy();
                _settlementNavigatorFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/silent-spy-sender.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/silent-spy-sender.js
    let _silentSpySenderFeature = null;
    
    Modules.register({
        id: "silent-spy-sender",
        title: "Silent Spy Sender",
        group: "map",
        description: "Mass silent spy sender.",
        defaultEnabled: false,
    
        tower: {
            side: "right",
            label: "Spy",
            icon: "👁",
            onClick() {
                if (!_silentSpySenderFeature) {
                    _silentSpySenderFeature = Core.Features.createSilentSpySenderFeature({
                        adapter: Core.Adapter.KingAge.silentSpySender,
                        storage: Storage,
                        gmXhr: GM_xmlhttpRequest,
                    });
                }
                _silentSpySenderFeature.openToolbox();
            },
        },
    
        run(ctx) {
            if (!_silentSpySenderFeature) {
                _silentSpySenderFeature = Core.Features.createSilentSpySenderFeature({
                    adapter: Core.Adapter.KingAge.silentSpySender,
                    storage: Storage,
                    gmXhr: GM_xmlhttpRequest,
                });
            }
            _silentSpySenderFeature.tick(ctx);
        },
    
        onDisable() {
            if (_silentSpySenderFeature) {
                _silentSpySenderFeature.destroy();
                _silentSpySenderFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/intel-system.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/intel-system.js
    let _intelSystemFeature = null;
    
    Modules.register({
        id: "intel-system",
        title: "Intel System",
        group: "map",
        description: "Spy report capture + map overlay with enemy tags.",
        defaultEnabled: true,
    
        sync: {
            entity: "intel",
            keys: ["intelSystem.intel", "intelSystem.tags"],
    
            keyOf(row) {
                return _intelSystemFeature
                    ? _intelSystemFeature.sync.keyOf(row)
                    : String(row.villageId);
            },
            collect() {
                return _intelSystemFeature ? _intelSystemFeature.sync.collect() : [];
            },
            apply(rows) {
                if (_intelSystemFeature) _intelSystemFeature.sync.apply(rows);
            },
            init() {
                if (!_intelSystemFeature) {
                    _intelSystemFeature = Core.Features.createIntelSystemFeature({
                        adapter: Core.Adapter.KingAge.intelSystem,
                        storage: Storage,
                    });
                }
            },
        },
    
        run(ctx) {
            if (!_intelSystemFeature) {
                _intelSystemFeature = Core.Features.createIntelSystemFeature({
                    adapter: Core.Adapter.KingAge.intelSystem,
                    storage: Storage,
                });
            }
            _intelSystemFeature.tick(ctx);
        },
    
        onDisable() {
            if (_intelSystemFeature) {
                _intelSystemFeature.destroy();
                _intelSystemFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/battle-mode.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/battle-mode.js
    let _battleModeFeature = null;
    
    Modules.register({
        id: "battle-mode",
        title: "Battle Mode",
        group: "standard",
        description:
            "Rename all settlements to a decoy. Real names stay visible locally " +
            "as aliases. Requires Local Aliases to be enabled.",
        defaultEnabled: false,
    
        tower: {
            side: "left",
            label: "Battle",
            icon: "⚔",
            onClick() {
                if (_battleModeFeature) _battleModeFeature.togglePanel();
            },
        },
    
        run(ctx) {
            if (!_battleModeFeature) {
                _battleModeFeature = Core.Features.createBattleModeFeature({
                    adapter: Core.Adapter.KingAge.battleMode,
                    storage: Storage,
                    modules: Modules,
                    fetchImpl: fetch,
                });
            }
            _battleModeFeature.tick(ctx);
        },
    
        onDisable() {
            if (_battleModeFeature) {
                _battleModeFeature.destroy();
                _battleModeFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/auto-rename-attacks.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/auto-rename-attacks.js
    let _autoRenameAttacksFeature = null;
    
    Modules.register({
        id: "auto-rename-attacks",
        title: "Auto-Rename Attacks",
        group: "premium",
        description:
            "Renames incoming attacks to: unit - arrival time - origin coords - " +
            "origin name. Fetches exact HH:MM:SS from command detail pages. Uses " +
            "Flag Banner for unit detection. Works in Czech and English. " +
            "Parallelized for speed.",
        defaultEnabled: false,
    
        tower: {
            side: "right",
            label: (() => {
                const h1 = document.querySelector("h1");
                const lang = h1 && /\bAttacks\b/i.test(h1.textContent) ? "en" : "cs";
                return lang === "cs" ? "Přejmenovat" : "Rename";
            })(),
            icon: "✏",
            onClick() {
                if (_autoRenameAttacksFeature) {
                    _autoRenameAttacksFeature.togglePanel();
                }
            },
        },
    
        run(ctx) {
            if (!_autoRenameAttacksFeature) {
                _autoRenameAttacksFeature = Core.Features.createAutoRenameAttacksFeature({
                    adapter: Core.Adapter.KingAge.autoRenameAttacks,
                    storage: Storage,
                    modules: Modules,
                    fetchImpl: fetch,
                    semaphoreCls: Core.Semaphore,
                });
            }
            _autoRenameAttacksFeature.tick(ctx);
        },
    
        onDisable() {
            if (_autoRenameAttacksFeature) {
                _autoRenameAttacksFeature.destroy();
                _autoRenameAttacksFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/full-army-calc.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/full-army-calc.js
    let _fullArmyCalcFeature = null;
    
    Modules.register({
        id: "full-army-calc",
        title: "Full Army Calculator",
        group: "combat",
        description: "calculator for points, load capacity, attack, and dynamic defense",
        defaultEnabled: true,
    
        tower: {
            side: "right",
            label: "Calc",
            icon: "🛡",
            onClick() {
                if (_fullArmyCalcFeature) _fullArmyCalcFeature.toggle();
            },
        },
    
        run(ctx) {
            if (!_fullArmyCalcFeature) {
                _fullArmyCalcFeature = Core.Features.createFullArmyCalcFeature({
                    adapter: Core.Adapter.KingAge.fullArmyCalc,
                    storage: Storage,
                });
            }
            _fullArmyCalcFeature.tick(ctx);
        },
    
        onDisable() {
            if (_fullArmyCalcFeature) {
                _fullArmyCalcFeature.destroy();
                _fullArmyCalcFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/attacks-flag-banner.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/attack-flag-banner.js
    let _attacksFlagBannerFeature = null;
    
    Modules.register({
        id: "attacks-flag-banner",
        title: "Banner",
        group: "combat",
        description: "Full KES‑style attack banner",
        defaultEnabled: true,
    
        when(ctx) {
            return (
                (ctx.s === "ally" && ctx.m === "attacks") ||
                (ctx.s === "tools" && ctx.m === "runtime_calculator")
            );
        },
    
        run(ctx) {
            if (!_attacksFlagBannerFeature) {
                _attacksFlagBannerFeature = Core.Features.createAttacksFlagBannerFeature({
                    adapter: Core.Adapter.KingAge.attacksFlagBanner,
                    storage: Storage,
                    modules: Modules,
                    fetchImpl: fetch,
                    semaphoreCls: Core.Semaphore,
                });
            }
            _attacksFlagBannerFeature.tick(ctx);
        },
    
        onDisable() {
            if (_attacksFlagBannerFeature) {
                _attacksFlagBannerFeature.destroy();
                _attacksFlagBannerFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/attack-planner.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/attack-planner.js
    let _attackPlannerFeature = null;
    
    Modules.register({
        id: "attack-planner",
        title: "Attack Planner",
        group: "premium",
        description: "Mass plan attacks/supports, auto-execute on schedule",
        defaultEnabled: false,
    
        tower: {
            side: "left",
            label: "Planner",
            icon: "⚔",
            onClick: () => {
                if (_attackPlannerFeature) {
                    _attackPlannerFeature.togglePanel();
                    return;
                }
                const host = window.location.hostname;
                const params = new URLSearchParams(window.location.search);
                const villageId = params.get("village") || "";
                if (!villageId) return;
                window.location.href = `https://${host}/?village=${villageId}&s=tools&m=attack_planer`;
            },
        },
    
        when(ctx) {
            return ctx.s === "tools" && ctx.m === "attack_planer";
        },
    
        run(ctx) {
            if (!_attackPlannerFeature) {
                _attackPlannerFeature = Core.Features.createAttackPlannerFeature({
                    adapter: Core.Adapter.KingAge.attackPlanner,
                    storage: Storage,
                    modules: Modules,
                });
            }
            _attackPlannerFeature.tick(ctx);
        },
    
        onDisable() {
            if (_attackPlannerFeature) {
                _attackPlannerFeature.destroy();
                _attackPlannerFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/bob-the-builder.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/bob-the-builder.js
    let _bobTheBuilderFeature = null;
    
    Modules.register({
        id: "bob-the-builder",
        title: "Bob the Builder",
        group: "other",
        description: "Virtual auto-build queue",
        defaultEnabled: true,
    
        tower: {
            side: "left",
            label: "Bob",
            icon: "⚒",
            onClick: () => {
                if (typeof UI === "undefined") return;
                if (!UI.isOpen) {
                    UI.currentChapter = BOB_CHAPTER;
                    UI.open();
                } else {
                    UI._flipTo(BOB_CHAPTER);
                }
            },
        },
    
        init() {
            if (_bobTheBuilderFeature) return;
    
            const adapter = Core.Adapter
                && Core.Adapter.KingAge
                && Core.Adapter.KingAge.bobTheBuilder;
            const STRUCTURE = Core.Features.BobBuilderStructure;
            const TRANSLATIONS = Core.Features.BobBuilderTranslations;
    
            if (!adapter) {
                console.error("[Bob] adapter not loaded yet — aborting init");
                return;
            }
            if (!STRUCTURE) {
                console.error("[Bob] STRUCTURE not loaded yet — aborting init");
                return;
            }
            if (typeof Core.Features.createBobTheBuilderFeature !== "function") {
                console.error("[Bob] feature factory not loaded yet — aborting init");
                return;
            }
    
            try {
                _bobTheBuilderFeature = Core.Features.createBobTheBuilderFeature({
                    adapter,
                    storage: Storage,
                    modules: Modules,
                    translations: TRANSLATIONS || {},
                });
    
                _bobTheBuilderFeature.setStructure(STRUCTURE);
    
    
                if (typeof Core.Features.setBobBuilderTranslations === "function") {
                    Core.Features.setBobBuilderTranslations(TRANSLATIONS);
                }
            } catch (e) {
                console.error("[Bob] init failed:", e);
                _bobTheBuilderFeature = null;
                return;
            }
    
            window.__SEED_BobBuilder_Opts = {
                load: _bobTheBuilderFeature.loadOptions,
                save: _bobTheBuilderFeature.saveOptions,
                defaults: {
                    showAllLinksInPA: true,
                    showAllBuildings: false,
                    showNumberOfDays: true,
                    showMissingResourcesIncrementaly: true,
                    showNumberInsteadOfTomorrow: false,
                    removeAwesomePremiumButtons: false,
                    highlightRow: true,
                    automaticallyAddMiller: false,
                    selectUCS: false,
                    changeNotification: false,
                    hideMaxLevelBuilding: false,
                    dontRefreshOnFullQueue: false,
                    shiftWindow: true,
                    delayForRefresh: 5,
                    forcedLanguage: "-",
                    limitPremiumQueue: 0,
                },
                getLanguageList(domain) {
                    return _bobTheBuilderFeature.getLanguageList(domain);
                },
            };
        },
    
        run(ctx) {
            if (!_bobTheBuilderFeature) {
                try {
                    Modules.registry.get("bobTheBuilder").init();
                } catch (e) {
                    console.error("[Bob] lazy init failed:", e);
                    return;
                }
            }
    
            if (!_bobTheBuilderFeature) return;
    
            try {
                _bobTheBuilderFeature.tick(ctx);
            } catch (e) {
                console.error("[Bob] tick failed:", e);
            }
        },
    
        onDisable() {
            if (_bobTheBuilderFeature) {
                _bobTheBuilderFeature.destroy();
                _bobTheBuilderFeature = null;
            }
            delete window.__SEED_BobBuilder_Opts;
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/message-center-pro.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/message-center-pro.js
    let _msgCenterProFeature = null;
    
    Modules.register({
        id: "message-center-pro",
        title: "Message Center PRO",
        group: "other",
        description: "Selects message type and then bulk delete them",
        defaultEnabled: true,
    
        when(ctx) {
            if (ctx.s !== "messages") return false;
            const excludedModes = ["forward_report", "new", "in", "forward"];
            if (excludedModes.includes(ctx.m)) return false;
            return true;
        },
    
        run(ctx) {
            if (!_msgCenterProFeature) {
                _msgCenterProFeature = Core.Features.createMessageCenterProFeature({
                    adapter: Core.Adapter.KingAge.messageCenterPro,
                    storage: Storage,
                });
            }
            _msgCenterProFeature.tick(ctx);
        },
    
        onDisable() {
            if (_msgCenterProFeature) {
                _msgCenterProFeature.destroy();
                _msgCenterProFeature = null;
            }
        },
    });
// ═══════════════════════════════════════════════════════════
// packages/modules/arrival-time.js
// ═══════════════════════════════════════════════════════════

    // packages/modules/arrival-time.js
    let _arrivalTimeFeature = null;
    
    Modules.register({
        id: "arrival-time",
        title: "Arrival Time",
        group: "premium",
        description: "Show full date + HH:MM:SS arrival times in the Commands.",
        defaultEnabled: false,
    
        when(ctx) {
            return ctx.s === "overview_villages" && ctx.m === "5";
        },
    
        run(ctx) {
            if (!_arrivalTimeFeature) {
                _arrivalTimeFeature = Core.Features.createArrivalTimeFeature({
                    adapter: Core.Adapter.KingAge.arrivalTime,
                    modules: Modules,
                    semaphoreCls: Core.Semaphore,
                });
            }
            _arrivalTimeFeature.tick(ctx);
        },
    
        onDisable() {
            if (_arrivalTimeFeature) {
                _arrivalTimeFeature.destroy();
                _arrivalTimeFeature = null;
            }
        },
    });
    // ════════════════════════════════════════════════════════════
    // §ui
    // ════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// src/ui/styles/index.js
// ═══════════════════════════════════════════════════════════

    // src/ui/styles/index.js
    "use strict";
    
    /**
     * CSS bundle shim.
     * ────────────────
     * Consumes the CSS payload emitted by build/css-bundle.js
     * (injected into the outer IIFE right after manifest.bootstrap as
     * window.__SEED_CSS_RAW__ and window.__SEED_CSS_ADAPTERS__).
     *
     * Declares the single `const CSS` for the whole bundle. Every other
     * file (css/index.js, tower.css.js, bob.css.js, presets.css.js,
     * adapters) mutates this object — none of them re-declare it.
     */
    
    const CSS = {};
    
    CSS.raw = (typeof window !== "undefined" && window.__SEED_CSS_RAW__) || "";
    
    CSS.adapters =
        (typeof window !== "undefined" && window.__SEED_CSS_ADAPTERS__) || {};
    
    // Convenience aliases for adapters that still inject their own styles.
    CSS.attackPlanner = CSS.adapters.attackPlanner || "";
    CSS.silentSpy = CSS.adapters.silentSpy || "";
    CSS.battleMode = CSS.adapters.battleMode || "";
    CSS.fullArmyCalc = CSS.adapters.fullArmyCalc || "";
    CSS.autoRename = CSS.adapters.autoRename || "";
    
    // Clean up the window globals — they were just a transport.
    try {
        delete window.__SEED_CSS_RAW__;
        delete window.__SEED_CSS_ADAPTERS__;
    } catch { /* ignore */ }
// ═══════════════════════════════════════════════════════════
// src/ui/inject.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    /** Inject a CSS block exactly once. */
    function injectCSS(id, text) {
        if (document.getElementById(id)) return;
        const s = document.createElement('style');
        s.id = id;
        s.textContent = text;
        document.head.appendChild(s);
    }
    
    function injectAllCSS() {
        injectCSS('seed-all', CSS.raw);
    }
// ═══════════════════════════════════════════════════════════
// src/ui/tower/index.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    const Tower = {
        LEFT_ID: "seed-tw-left",
        RIGHT_ID: "seed-tw-right",
        STYLE_ID: "seed-tw-style",
        MAX_SLOTS: 6,
        buttons: new Map(),
    
        _key({ label, side = "left" }) {
            return `${side}:${label}`;
        },
    
        register(opts) {
            if (!opts?.label || typeof opts.onClick !== "function") return;
    
            const entry = {
                side: opts.side === "right" ? "right" : "left",
                label: opts.label,
                icon: opts.icon || "\u00B7",
                onClick: opts.onClick,
            };
    
            const key = this._key(entry);
            if (this.buttons.has(key)) return;
    
            this.buttons.set(key, entry);
            this._scheduleRender();
        },
    
        unregister(label, side = "left") {
            const key = `${side}:${label}`;
            this.buttons.delete(key);
            this._scheduleRender();
        },
    
        entries(side) {
            return [...this.buttons.values()].filter(b => b.side === side);
        },
    
        _renderScheduled: false,
        _scheduleRender() {
            if (!this._renderScheduled) {
                this._renderScheduled = true;
                requestAnimationFrame(() => {
                    this.render();
                    this._renderScheduled = false;
                });
            }
        },
    
        ensureCSS() {
        },
    
        _archSVG(filled) {
            const s1 = "#908878",
                s2 = "#706458",
                s3 = "#585048",
                hi = "#b0a898",
                rc = filled ? "#0c0804" : "#0a0804";
            return `<svg class="tw-svg" viewBox="0 0 58 50" xmlns="http://www.w3.org/2000/svg">
            <path d="M6,49 L6,22 Q6,8 18,3 Q25,0 29,0 Q33,0 40,3 Q52,8 52,22 L52,49 Z" fill="${rc}"/>
            <path d="M4,49 L4,22 Q4,6 17,1.5 Q24,-1 29,-1 Q34,-1 41,1.5 Q54,6 54,22 L54,49 L52,49 L52,22 Q52,8 40,3 Q33,0 29,0 Q25,0 18,3 Q6,8 6,22 L6,49 Z" fill="${s2}"/>
            <path d="M3,49 L3,22 Q3,5 17,1 Q24,-2 29,-2 Q34,-2 41,1 Q55,5 55,22 L55,49 L54,49 L54,22 Q54,6 41,1.5 Q34,-1 29,-1 Q24,-1 17,1.5 Q4,6 4,22 L4,49 Z" fill="${s1}"/>
            <path d="M2.5,49 L2.5,22 Q2.5,4.5 17,.5 Q24,-2.5 29,-2.5 Q34,-2.5 41,.5 Q55.5,4.5 55.5,22 L55.5,49 L55,49 L55,22 Q55,5 41,1 Q34,-2 29,-2 Q24,-2 17,1 Q3,5 3,22 L3,49 Z" fill="${hi}" opacity=".25"/>
            <line x1="29" y1="0" x2="29" y2="-2" stroke="${s1}" stroke-width="3" stroke-linecap="round"/>
            <rect x="26.5" y="-3.5" width="5" height="2.5" rx="1" fill="${s2}"/>
            ${!filled
                    ? `<path d="M8,49 L8,22 Q8,10 19,5 Q25,2 29,2 Q33,2 39,5 Q50,10 50,22 L50,49 Z" fill="#14100a" opacity=".88"/>
            <line x1="20" y1="7" x2="20" y2="49" stroke="rgba(60,40,20,.18)" stroke-width=".5"/>
            <line x1="36" y1="5" x2="36" y2="49" stroke="rgba(60,40,20,.12)" stroke-width=".5"/>`
                    : ""
                }
          </svg>`;
        },
    
        _makeWindow(entry) {
            const w = document.createElement("div");
            w.className = "tw-win tw-on";
            w.title = entry.label;
            w.addEventListener("click", (e) => {
                e.stopPropagation();
                try {
                    entry.onClick();
                } catch (err) {
                    console.warn("[Tower]", err);
                }
            });
            w.innerHTML = this._archSVG(true);
            const g = document.createElement("div");
            g.className = "tw-glow";
            w.appendChild(g);
            const i = document.createElement("div");
            i.className = "tw-ico";
            i.textContent = entry.icon;
            w.appendChild(i);
            const s = document.createElement("div");
            s.className = "tw-sill";
            w.appendChild(s);
            const l = document.createElement("div");
            l.className = "tw-lbl";
            l.textContent = entry.label;
            w.appendChild(l);
            return w;
        },
    
        _makeEmptyWindow() {
            const w = document.createElement("div");
            w.className = "tw-win";
            w.innerHTML = this._archSVG(false);
            const s = document.createElement("div");
            s.className = "tw-sill";
            w.appendChild(s);
            return w;
        },
    
        _makeSeedBadge() {
            const b = document.createElement("div");
            b.className = "tw-badge";
            b.title = "The Seed \u2014 Settings";
            b.addEventListener("click", (e) => {
                e.stopPropagation();
                const f = document.getElementById("kes-fab");
                if (f) f.click();
            });
            b.innerHTML =
                '<span class="tw-badge-i">\u{1F331}</span><span class="tw-badge-t">THE SEED</span>';
            return b;
        },
    
        _renderSide(containerId, side) {
            const topCls =
                side === "left" ? "lay_tower_left_top" : "lay_tower_right_top";
            const atkCls =
                side === "left"
                    ? "lay_tower_left_top_attack"
                    : "lay_tower_right_top_attack";
            let td =
                document.querySelector("td." + topCls) ||
                document.querySelector("td." + atkCls);
            if (!td) return;
            if (getComputedStyle(td).position === "static")
                td.style.position = "relative";
            let container = document.getElementById(containerId);
            if (!container) {
                container = document.createElement("div");
                container.id = containerId;
                container.className = "tw-container";
                td.appendChild(container);
            } else {
                container.innerHTML = "";
            }
    
            const entries = this.entries(side);
            const count = Math.min(entries.length, this.MAX_SLOTS);
            const frag = document.createDocumentFragment();
            for (let i = 0; i < count; i++)
                frag.appendChild(this._makeWindow(entries[i]));
            for (let i = 0; i < this.MAX_SLOTS - count; i++)
                frag.appendChild(this._makeEmptyWindow());
            if (side === "left") frag.appendChild(this._makeSeedBadge());
            container.appendChild(frag);
        },
    
        render() {
            this.ensureCSS();
            this._renderSide(this.LEFT_ID, "left");
            this._renderSide(this.RIGHT_ID, "right");
        },
    
        mount() {
            this.ensureCSS();
            this.render();
        },
    
        destroy() {
            const l = document.getElementById(this.LEFT_ID);
            const r = document.getElementById(this.RIGHT_ID);
            const s = document.getElementById(this.STYLE_ID);
            if (l) l.remove();
            if (r) r.remove();
            if (s) s.remove();
            this.buttons.clear();
        },
    };
// ═══════════════════════════════════════════════════════════
// src/ui/module-groups.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    const MODULE_GROUPS = {
        standard: {
            id: 'standard',
            label: 'Standard',
            rune: '✦',
            cols: 3,
            note: 'Foundational rites — disabling may break other enchantments.',
            order: 1
        },
        combat: {
            id: 'combat',
            label: 'Combat',
            rune: '⚔',
            cols: 3,
            order: 2
        },
        map: {
            id: 'map',
            label: 'Map',
            rune: '✧',
            cols: 3,
            order: 3
        },
        premium: {
            id: 'premium',
            label: 'Premium',
            rune: '✪',
            cols: 3,
            note: 'Royal advisers must be active, change behaviour of overview_villages and attack_planer',
            order: 4
        },
        other: {
            id: 'other',
            label: 'Other',
            rune: '⚒',
            cols: 3,
            note: 'Miscellaneous enchantments',
            order: 99
        }
    };
// ═══════════════════════════════════════════════════════════
// src/ui/modules-override.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    // Override the core registry's runAll to add Tower button sync
    // (a UI concern, not core).
    Modules.runAll = function (ctx) {
        for (const mod of this.registry.values()) {
            if (mod.tower) {
                if (this.isEnabled(mod.id)) Tower.register(mod.tower);
                else Tower.unregister(mod.tower.label, mod.tower.side);
            }
            if (!this.isEnabled(mod.id)) continue;
            if (typeof mod.when === "function" && !mod.when(ctx)) continue;
            try { mod.run?.(ctx); } catch (err) {
                SEED.error(`Module "${mod.id}" run failed`, err);
            }
        }
    };
// ═══════════════════════════════════════════════════════════
// src/ui/context.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    function buildContext() {
        const u = new URL(location.href);
        return {
            url: location.href,
            path: location.pathname,
            search: location.search,
            hash: location.hash,
            s: u.searchParams.get("s") || "",
            m: u.searchParams.get("m") || "",
            inta: u.searchParams.get("inta") || "",
            id: u.searchParams.get("id") || "",
        };
    }
// ═══════════════════════════════════════════════════════════
// src/ui/book-shell/shell.js
// ═══════════════════════════════════════════════════════════

    //
    "use strict";
    
    const BookShell = {
        _cornerInner: null,
    
        /** Corner SVG without the outer <svg> wrapper (cached). */
        cornerInner() {
            if (!this._cornerInner) {
                this._cornerInner = UI._cornerSVG()
                    .replace(/^<svg[^>]*>/, '')
                    .replace(/<\/svg>$/, '');
            }
            return this._cornerInner;
        },
    
        /** Add 4 flourish corners + optional rune watermark to a page element. */
        decoratePage(page, { rune = true } = {}) {
            const inner = this.cornerInner();
            const corners = [
                ['tl', ''],
                ['tr', 'transform:scaleX(-1)'],
                ['bl', 'transform:scaleY(-1)'],
                ['br', 'transform:scale(-1,-1)'],
            ];
            const cornersHTML = corners.map(([cls, style]) =>
                `<svg class="sb-corner ${cls}" viewBox="0 0 68 68" fill="none"` +
                (style ? ` style="${style}"` : '') +
                `>${inner}</svg>`
            ).join('');
            const runeHTML = rune
                ? `<div class="sb-rune" style="top:50%;left:50%;transform:translate(-50%,-50%);">${UI._runeSVG(200, 0.03)}</div>`
                : '';
            page.insertAdjacentHTML('afterbegin', cornersHTML + runeHTML);
            return page;
        },
    
        /** Empty decorated page. */
        page(side = 'l', opts) {
            const page = document.createElement('div');
            page.className = `sb-page sb-page-${side} flipping-in`;
            return this.decoratePage(page, opts);
        },
    
        /** Complete book shell. Returns the wrapper ready to drop into the panel. */
        build({ page, pageNum, title, subtitle, body, prev, next, nextDisabled, home = true, data = true }) {
            const wrap = document.createElement('div');
            wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';
            const book = document.createElement('div');
            book.className = 'sb-book';
    
            const coverL = document.createElement('div');
            coverL.className = 'sb-cover sb-cover-l';
    
            const pages = document.createElement('div');
            pages.className = 'sb-pages';
    
            const pageEl = this.page('l');
            const content = document.createElement('div');
            content.className = 'sb-content';
    
            if (title || subtitle) {
                const hdr = document.createElement('div');
                hdr.className = 'sb-page-hdr';
                hdr.innerHTML =
                    `<div class="sb-page-title">${title || ''}</div>` +
                    (subtitle ? `<div class="sb-page-sub">${subtitle}</div>` : '');
                content.appendChild(hdr);
            }
    
            body(content);
    
            const num = document.createElement('div');
            num.className = 'sb-pgnum l';
            num.textContent = pageNum;
    
            pageEl.appendChild(content);
            pageEl.appendChild(num);
            pages.appendChild(pageEl);
    
            const coverR = document.createElement('div');
            coverR.className = 'sb-cover sb-cover-r';
    
            book.append(coverL, pages, coverR);
            wrap.appendChild(book);
            wrap.appendChild(BookShell.nav({ page, prev, next, nextDisabled, home, data }));
    
            return wrap;
        },
    
        /** Standard nav bar. */
        nav({ page, prev, next, nextDisabled, home = true, data = true }) {
            const nav = document.createElement('div');
            nav.className = 'sb-nav';
    
            if (home) {
                const b = document.createElement('button');
                b.className = 'sb-nav-btn home';
                b.textContent = '⌂ Home';
                b.addEventListener('click', () => UI._flipTo(MODULE_CHAPTER));
                nav.appendChild(b);
            }
    
            if (prev === null) {
                const b = document.createElement('button');
                b.className = 'sb-nav-btn';
                b.textContent = '◀ Previous';
                b.disabled = true;
                nav.appendChild(b);
            } else if (prev !== undefined) {
                const b = document.createElement('button');
                b.className = 'sb-nav-btn';
                b.textContent = '◀ Previous';
                b.addEventListener('click', () => UI._flipTo(prev));
                nav.appendChild(b);
            }
    
            nav.appendChild(BookShell.sizeBtn());
    
            if (data) nav.appendChild(BookShell.dataBtn());
    
            if (nextDisabled) {
                const b = document.createElement('button');
                b.className = 'sb-nav-btn';
                b.textContent = 'Next ▶';
                b.disabled = true;
                nav.appendChild(b);
            } else if (next !== undefined) {
                const b = document.createElement('button');
                b.className = 'sb-nav-btn';
                b.textContent = 'Next ▶';
                b.addEventListener('click', () => UI._flipTo(next));
                nav.appendChild(b);
            }
    
            // Center label — split chapter / page
            const center = document.createElement('div');
            center.className = 'sb-nav-center';
            const parts = String(page).split('·').map(s => s.trim());
            const chapterPart = parts[0] || '';
            const pagePart = parts.slice(1).join(' · ') || '';
            center.innerHTML =
                `<div class="sb-nav-title">The Seed · Control Center</div>` +
                `<div class="sb-nav-page">${chapterPart}${pagePart ? ' · ' + pagePart : ''}</div>`;
            nav.appendChild(center);
    
            return nav;
        },
    
        /** The 1080p / 2K toggle button. */
        sizeBtn() {
            const current = Storage.get('uiSize', 'size-1080');
            const btn = document.createElement('button');
            btn.className = 'sb-size-btn' + (current === 'size-2k' ? ' active-2k' : '');
            btn.textContent = current === 'size-2k' ? '2K' : '1080p';
            btn.title = 'Toggle panel size';
            btn.addEventListener('click', () => {
                const panel = document.getElementById('kes-panel');
                const next = panel.classList.contains('size-2k') ? 'size-1080' : 'size-2k';
                panel.classList.remove('size-1080', 'size-2k');
                panel.classList.add(next);
                Storage.set('uiSize', next);
                btn.textContent = next === 'size-2k' ? '2K' : '1080p';
                btn.className = 'sb-size-btn' + (next === 'size-2k' ? ' active-2k' : '');
            });
            return btn;
        },
    
        dataBtn() {
            const b = document.createElement('button');
            b.className = 'sb-nav-btn';
            b.textContent = '🗄 Data';
            b.title = 'Open Data Management';
            b.addEventListener('click', () => UI._flipTo(DATA_CHAPTER));
            return b;
        },
    };
// ═══════════════════════════════════════════════════════════
// src/ui/ui-core.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    const UI = {
        rootId: "kes-root",
        cssId: "kes-style",
        isOpen: false,
        currentChapter: 0,
        _dmSearch: '',
        _dmFilter: 'all',
        _dmInitialized: false,
        _scSearch: '',
        _scChip: 'all',
        // Caching for book render
        _cachedBook: null,
        _cachedChapter: null,
        _flipTimer: null,
        _cachedSize: null,
        _cachedSearch: '',
        _cachedFilter: 'all',
    
        // Pre‑compiled corner SVG template (cloned on use)
        _cornerTemplate: null,
        _cornerHTML: null, // raw string for innerHTML
    
        ensureCSS() {
            if (typeof injectAllCSS === "function") injectAllCSS();
        },
    
        // ── SVG helpers ──────────────────────────────────────────────────
        _cornerSVG() {
            if (!this._cornerHTML) {
                this._cornerHTML = `<svg viewBox="0 0 68 68" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 4 Q4 36 4 64" stroke="#8a5c20" stroke-width=".8" opacity=".38"/>
              <path d="M4 4 Q36 4 64 4" stroke="#8a5c20" stroke-width=".8" opacity=".38"/>
              <path d="M4 4 Q20 12 32 32" stroke="#6a4010" stroke-width="1.3" opacity=".45" fill="none"/>
              <circle cx="4" cy="4" r="3" fill="none" stroke="#8a5c20" stroke-width=".8" opacity=".55"/>
              <path d="M9 4 Q13 9 18 7 Q23 5 20 12 Q18 18 25 16" stroke="#8a5c20" stroke-width=".7" fill="none" opacity=".48"/>
              <path d="M4 9 Q9 13 7 18 Q5 23 12 20 Q18 18 16 25" stroke="#8a5c20" stroke-width=".7" fill="none" opacity=".48"/>
              <circle cx="18" cy="18" r="2.5" fill="none" stroke="#a07030" stroke-width=".8" opacity=".38"/>
              <circle cx="18" cy="18" r="6" fill="none" stroke="#a07030" stroke-width=".45" opacity=".22"/>
              <path d="M11 26 Q16 21 20 26 Q24 31 20 33 Q16 35 13 30" stroke="#7a5020" stroke-width=".6" fill="none" opacity=".36"/>
              <path d="M26 11 Q21 16 26 20 Q31 24 33 20 Q35 16 30 13" stroke="#7a5020" stroke-width=".6" fill="none" opacity=".36"/>
            </svg>`;
            }
            return this._cornerHTML;
        },
    
        _runeSVG(size, opacity) {
            const s = size || 180;
            const op = opacity || 0.042;
            return `<svg viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" fill="none" style="opacity:${op}">
            <circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 4}" stroke="#6a4010" stroke-width=".9"/>
            <circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 16}" stroke="#6a4010" stroke-width=".5"/>
            <circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 28}" stroke="#6a4010" stroke-width=".4"/>
            <polygon points="${s / 2},${s * 0.08} ${s * 0.88},${s * 0.77} ${s * 0.12},${s * 0.77}" stroke="#6a4010" stroke-width=".8" fill="none"/>
            <polygon points="${s / 2},${s * 0.92} ${s * 0.12},${s * 0.23} ${s * 0.88},${s * 0.23}" stroke="#6a4010" stroke-width=".8" fill="none"/>
            <circle cx="${s / 2}" cy="${s / 2}" r="${s * 0.08}" stroke="#6a4010" stroke-width=".8" fill="none"/>
            <line x1="${s / 2}" y1="${s * 0.05}" x2="${s / 2}" y2="${s * 0.95}" stroke="#6a4010" stroke-width=".3" opacity=".5"/>
            <line x1="${s * 0.05}" y1="${s / 2}" x2="${s * 0.95}" y2="${s / 2}" stroke="#6a4010" stroke-width=".3" opacity=".5"/>
          </svg>`;
        },
    
        _ornamentSVG() {
            return `<svg viewBox="0 0 300 16" width="82%" style="display:block;margin:0 auto">
            <line x1="0" y1="8" x2="106" y2="8" stroke="#8a5c20" stroke-width=".8" opacity=".38"/>
            <path d="M111 8 Q116 3 121 8 Q126 13 131 8 Q136 3 141 8" stroke="#8a5c20" stroke-width=".8" fill="none" opacity=".55"/>
            <circle cx="150" cy="8" r="3.5" fill="none" stroke="#a07030" stroke-width=".9" opacity=".65"/>
            <circle cx="150" cy="8" r="1.5" fill="#a07030" opacity=".45"/>
            <path d="M159 8 Q164 3 169 8 Q174 13 179 8 Q184 3 189 8" stroke="#8a5c20" stroke-width=".8" fill="none" opacity=".55"/>
            <line x1="194" y1="8" x2="300" y2="8" stroke="#8a5c20" stroke-width=".8" opacity=".38"/>
          </svg>`;
        },
    
        _shieldSVG() {
            return `<svg viewBox="0 0 220 210" style="opacity:.16;max-width:100%;height:auto;">
                <path d="M78 18 L142 18 L158 82 Q142 144 110 168 Q78 144 62 82 Z" stroke="#5a3010" stroke-width="1.8" fill="rgba(90,48,16,.07)"/>
                <line x1="110" y1="26" x2="110" y2="158" stroke="#5a3010" stroke-width="1.4"/>
                <line x1="68" y1="68" x2="152" y2="68" stroke="#5a3010" stroke-width="1.4"/>
                <circle cx="110" cy="68" r="10" stroke="#8a5c20" stroke-width="1.4" fill="none"/>
                <circle cx="110" cy="68" r="5" stroke="#8a5c20" stroke-width="1" fill="rgba(138,92,32,.18)"/>
                <line x1="162" y1="8" x2="58" y2="184" stroke="#5a3010" stroke-width="2.2"/>
                <line x1="142" y1="88" x2="182" y2="58" stroke="#5a3010" stroke-width="1.8"/>
                <ellipse cx="152" cy="73" rx="18" ry="6" stroke="#5a3010" stroke-width="1.4" fill="none" transform="rotate(-35,152,73)"/>
                <text x="28" y="38" font-size="15" fill="#8a5c20" font-family="serif">✦</text>
                <text x="176" y="158" font-size="12" fill="#8a5c20" font-family="serif">✦</text>
                <text x="16" y="164" font-size="10" fill="#8a5c20" font-family="serif">✧</text>
                <text x="186" y="38" font-size="10" fill="#8a5c20" font-family="serif">✧</text>
                </svg>`;
        },
        // ── Mount ─────────────────────────────────────────────────────────
        mount() {
            if (document.getElementById(this.rootId)) return;
            this.ensureCSS();
    
            const fab = document.createElement("div");
            fab.id = "kes-fab";
            fab.title = "The Seed – Open command center";
            fab.setAttribute("role", "button");
            fab.setAttribute("tabindex", "0");
            fab.setAttribute("aria-label", "Open The Seed command center");
            fab.innerHTML =
                `<span id="kes-fab-icon">S</span>` +
                `<span id="kes-fab-pulse"></span>` +
                `<span id="kes-fab-warn"></span>`;
            fab.addEventListener("click", () => this.open());
            fab.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") { event.preventDefault(); this.open(); }
            });
    
            const overlay = document.createElement("div");
            overlay.id = "kes-overlay";
            overlay.addEventListener("click", () => this.close());
    
            const panel = document.createElement("div");
            panel.id = "kes-panel";
    
            const idWarn = document.createElement("div");
            idWarn.id = "kes-id-warning";
            idWarn.innerHTML = `
                <span class="seed-id-warn-icon">⚠</span>
                <div class="seed-id-warn-text">
                    <strong>Player ID not set</strong>
                    <span>Your data is saved under a shared "anon" namespace that other accounts may also use.</span>
                </div>
                <button class="seed-id-warn-btn" type="button">Set it now →</button>
            `;
            idWarn.querySelector('.seed-id-warn-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                this._flipTo(DATA_CHAPTER);
            });
    
            panel.appendChild(idWarn);
    
            // Append directly to <body> — no wrapper, so nothing can trap the fixed positioning.
            document.body.appendChild(fab);
            document.body.appendChild(overlay);
            document.body.appendChild(panel);
    
            if (!this._keyboardHandlerInstalled) {
                document.addEventListener("keydown", (event) => {
                    if (event.key === "Escape" && this.isOpen) this.close();
                });
                this._keyboardHandlerInstalled = true;
            }
        },
    
        // ── Open ──────────────────────────────────────────────────────────
        open() {
            this.isOpen = true;
            const overlay = document.getElementById("kes-overlay");
            const panel = document.getElementById("kes-panel");
            overlay.style.display = "block";
            panel.style.display = "block";
            const savedSize = Storage.get("uiSize", "size-1080");
            panel.classList.remove("size-1080", "size-2k");
            panel.classList.add(savedSize);
            this.render();
            requestAnimationFrame(() => panel.classList.add("seed-open"));
        },
    
        // ── Close ─────────────────────────────────────────────────────────
        close() {
            this.isOpen = false;
            const panel = document.getElementById("kes-panel");
            panel.classList.remove("seed-open");
            setTimeout(() => {
                panel.style.display = "none";
                document.getElementById("kes-overlay").style.display = "none";
            }, 350);
        },
    
        // ── Render ────────────────────────────────────────────────────────
        render() {
            const panel = document.getElementById("kes-panel");
            if (!panel) return;
    
            const currentSize = Storage.get("uiSize", "size-1080");
            panel.classList.toggle('seed-modern', this.currentChapter === 0);
            // If Data Management is already built, just refresh the key list
            if (this.currentChapter === DATA_CHAPTER && this._dmInitialized) {
                this._refreshDataManagementList();
                return;
            }
    
            // Full rebuild for other chapters or first load of Data Management
            const frag = document.createDocumentFragment();
            const allMods = Array.from(Modules.registry.values());
            const updateCbs = [];
            const totalCount = () =>
                allMods.filter((m) => Modules.isEnabled(m.id)).length;
    
            const totalEl = document.createElement("div");
            totalEl.className = "sb-total-count";
            totalEl.style.cssText =
                "font-family:'Georgia',serif;font-style:italic;font-size:10px;color:#9a7028;text-align:center;";
            updateCbs.push(() => {
                totalEl.textContent = `${totalCount()} of ${allMods.length} enchantments awakened`;
            });
            totalEl.textContent = `${totalCount()} of ${allMods.length} enchantments awakened`;
    
            let bookEl;
            if (this.currentChapter === 0) {
                bookEl = this._renderModulesSpread(updateCbs, totalEl);
            } else {
                bookEl = this._renderChapter(this.currentChapter, updateCbs, totalEl);
            }
    
            frag.appendChild(bookEl);
            const idWarn = document.getElementById('kes-id-warning');
            panel.innerHTML = "";
            if (idWarn) panel.appendChild(idWarn);
            panel.appendChild(frag);
            this._updateIdWarning();
    
            // Remove previous listener if any (using a property)
            if (this._moduleToggleHandler) {
                panel.removeEventListener("click", this._moduleToggleHandler);
            }
            this._moduleToggleHandler = (event) => {
                const modItem = event.target.closest(".sb-mod");
                if (!modItem || !panel.contains(modItem)) return;
                const id = modItem.dataset.modId;
                if (!id) return;
                Modules.toggle(id);
                // Update visual state locally
                const on = Modules.isEnabled(id);
                modItem.classList.toggle("is-on", on);
                const seal = modItem.querySelector(".sb-seal");
                if (seal) seal.textContent = on ? "✦" : "·";
                // Update group counts and total
                this._updateModuleToggles(panel);
                // Re-run all modules to reflect changes (could be optimized)
                Modules.runAll(buildContext());
            };
            panel.addEventListener("click", this._moduleToggleHandler);
    
            this._cachedBook = bookEl;
            this._cachedChapter = this.currentChapter;
            this._cachedSize = currentSize;
            this._cachedSearch = this._dmSearch;
            this._cachedFilter = this._dmFilter;
        },
    
        _updateIdWarning() {
            const hasId = !!Identity.storedPlayerId();
    
            const banner = document.getElementById('kes-id-warning');
            if (banner) banner.classList.toggle('visible', !hasId);
    
            const fab = document.getElementById('kes-fab');
            if (fab) fab.classList.toggle('warn', !hasId);
        },
    
        // ── Update toggles without full rebuild ──────────────────────────
        _updateModuleToggles(container) {
            const items = container.querySelectorAll(".sb-mod");
            items.forEach((el) => {
                const id = el.dataset.modId;
                if (!id) return;
                const on = Modules.isEnabled(id);
                el.classList.toggle("is-on", on);
                const seal = el.querySelector(".sb-seal");
                if (seal) seal.textContent = on ? "✦" : "·";
            });
            // Update group counts
            const groupCts = container.querySelectorAll(".sb-group-ct");
            groupCts.forEach((ct) => {
                const groupEl = ct.closest(".sb-group");
                if (!groupEl) return;
                const modEls = groupEl.querySelectorAll(".sb-mod");
                const total = modEls.length;
                const enabled = groupEl.querySelectorAll(".sb-mod.is-on").length;
                ct.textContent = `${enabled} / ${total} awakened`;
            });
        },
    
        // ── Flip to chapter ───────────────────────────────────────────────
        _flipTo(chapter) {
            const panel = document.getElementById("kes-panel");
            if (!panel) return;
            if (this._flipTimer) {
                clearTimeout(this._flipTimer);
                this._flipTimer = null;
            }
            const pages = panel.querySelectorAll(".sb-page");
            pages.forEach((p) => p.classList.add("flipping-out"));
            this._flipTimer = setTimeout(() => {
                this._flipTimer = null;
                this.currentChapter = chapter;
                this.render();
            }, 290);
        },
    
        // ── Placeholder — replaced by ui-chapters-mixin.js ────────────────
        _renderChapter(chapter, updateCbs, totalEl) {
            return this._renderComingSoon(chapter, updateCbs, totalEl);
        },
    };
    
    window.__SEED_CORE__ = window.__SEED_CORE__ || {};
    window.__SEED_CORE__.UI = UI;
// ═══════════════════════════════════════════════════════════
// src/ui/chapters/index.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    const MODULE_CHAPTER = 0;
    const MARKET_CHAPTER = 1;
    const BOB_CHAPTER = 2;
    const DATA_CHAPTER = 3;
// ═══════════════════════════════════════════════════════════
// src/ui/chapters/modules.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    Object.assign(UI, {
        // ── Module item builder ───────────────────────────────────────────
        _makeModItem(m, updateCbs) {
            const on = Modules.isEnabled(m.id);
            const item = document.createElement("div");
            item.className = "sb-mod" + (on ? " is-on" : "");
            item.dataset.modId = m.id;
            item.title = m.description || "";
    
            const nameEl = document.createElement("div");
            nameEl.className = "sb-mod-name";
            nameEl.textContent = m.title || m.id;
    
            const seal = document.createElement("div");
            seal.className = "sb-seal";
            seal.textContent = on ? "✦" : "·";
    
            item.appendChild(nameEl);
            item.appendChild(seal);
            return item;
        },
    
        // ── Build a group block ───────────────────────────────────────────
        _makeGroup(grp, updateCbs) {
            const mods = grp.ids
                .map((id) => Modules.registry.get(id))
                .filter(Boolean);
            if (!mods.length) return null;
    
            const enabledCount = () =>
                mods.filter((m) => Modules.isEnabled(m.id)).length;
            const wrap = document.createElement("div");
            wrap.className = "sb-group";
            const hdr = document.createElement("div");
            hdr.className = "sb-group-hdr";
            const nameEl = document.createElement("div");
            nameEl.className = "sb-group-name";
            nameEl.innerHTML = `<span class="sb-group-rune">${grp.rune || "✦"}</span> ${grp.label}`;
            const ct = document.createElement("div");
            ct.className = "sb-group-ct";
            ct.textContent = `${enabledCount()} / ${mods.length} awakened`;
    
            hdr.appendChild(nameEl);
            hdr.appendChild(ct);
            wrap.appendChild(hdr);
    
            updateCbs.push(() => {
                ct.textContent = `${enabledCount()} / ${mods.length} awakened`;
            });
    
            const grid = document.createElement("div");
            grid.className = `sb-grid sbg${grp.cols || 5}`;
            mods.forEach((m) => grid.appendChild(this._makeModItem(m, updateCbs)));
            wrap.appendChild(grid);
    
            if (grp.note) {
                const note = document.createElement("div");
                note.className = "sb-note";
                note.textContent = grp.note;
                wrap.appendChild(note);
            }
            return wrap;
        },
    
        // ── Modules spread (Chapter I) ────────────────────────────────────
        _renderModulesSpread(updateCbs, totalEl) {
            // Modern dashboard layout
            const allMods = Array.from(Modules.registry.values());
            const wrap = document.createElement('div');
            wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';
    
            const book = document.createElement('div');
            book.className = 'sb-book';
    
            const pages = document.createElement('div');
            pages.className = 'sb-pages';
    
            const page = document.createElement('div');
            page.className = 'sb-page sb-page-l';
            page.style.cssText = 'display:flex;flex-direction:column;';
    
            // ── Topbar ─────────────────────────────────────────────
            const topbar = document.createElement('div');
            topbar.className = 'sc-topbar';
            topbar.innerHTML = `
            <div class="sc-logo">⟠</div>
            <div class="sc-title-block">
                <div class="sc-title">THE SEED</div>
                <div class="sc-subtitle">Strategy Control Center</div>
            </div>
            <div class="sc-online">ONLINE</div>
        `;
            page.appendChild(topbar);
    
            // ── Stat cards ─────────────────────────────────────────
            const total = allMods.length;
            const enabled = allMods.filter(m => Modules.isEnabled(m.id)).length;
            const disabled = total - enabled;
    
            const stats = document.createElement('div');
            stats.className = 'sc-stats';
            stats.innerHTML = `
            <div class="sc-stat">
                <div class="sc-stat-label">Total</div>
                <div class="sc-stat-value">${total}</div>
                <div class="sc-stat-foot">Modules</div>
            </div>
            <div class="sc-stat enabled">
                <div class="sc-stat-label">Enabled</div>
                <div class="sc-stat-value">${enabled}</div>
                <div class="sc-stat-foot">Active</div>
            </div>
            <div class="sc-stat disabled">
                <div class="sc-stat-label">Disabled</div>
                <div class="sc-stat-value">${disabled}</div>
                <div class="sc-stat-foot">Inactive</div>
            </div>
        `;
            page.appendChild(stats);
    
            updateCbs.push(() => {
                const e = allMods.filter(m => Modules.isEnabled(m.id)).length;
                const t = allMods.length;
                stats.querySelector('.sc-stat.enabled .sc-stat-value').textContent = e;
                stats.querySelector('.sc-stat.disabled .sc-stat-value').textContent = t - e;
            });
    
            // ── Search ─────────────────────────────────────────────
            const searchWrap = document.createElement('div');
            searchWrap.className = 'sc-search-wrap';
            searchWrap.innerHTML = `
            <span class="sc-search-icon">🔍</span>
            <input type="text" class="sc-search" placeholder="Search modules by name or description…" value="${this._scSearch || ''}">
            <span class="sc-search-hint">Ctrl K</span>
        `;
            page.appendChild(searchWrap);
    
            const searchInput = searchWrap.querySelector('.sc-search');
            searchInput.addEventListener('input', () => {
                this._scSearch = searchInput.value.toLowerCase();
                this._renderModuleList(listContainer);
            });
            // Ctrl+K focus
            if (!this._scKeyHandler) {
                this._scKeyHandler = (e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && this.isOpen) {
                        e.preventDefault();
                        const inp = document.querySelector('#kes-panel .sc-search');
                        if (inp) inp.focus();
                    }
                };
                document.addEventListener('keydown', this._scKeyHandler);
            }
    
            // ── Filter chips ───────────────────────────────────────
            const chips = document.createElement('div');
            chips.className = 'sc-chips';
            const chipDefs = [
                { id: 'all', label: 'All modules' },
                { id: 'combat', label: 'Combat' },
                { id: 'map', label: 'Map' },
                { id: 'premium', label: 'Premium' },
                { id: 'other', label: 'Utilities' },
            ];
            chipDefs.forEach(c => {
                const chip = document.createElement('button');
                chip.className = 'sc-chip' + (this._scChip === c.id ? ' active' : '');
                chip.textContent = c.label;
                chip.addEventListener('click', () => {
                    this._scChip = c.id;
                    chips.querySelectorAll('.sc-chip').forEach(el => el.classList.remove('active'));
                    chip.classList.add('active');
                    this._renderModuleList(listContainer);
                });
                chips.appendChild(chip);
            });
            page.appendChild(chips);
    
            // ── Module list ────────────────────────────────────────
            const listContainer = document.createElement('div');
            listContainer.className = 'sc-list';
            page.appendChild(listContainer);
    
            this._renderModuleList(listContainer);
    
            // ── Bottom actions ────────────────────────────────────
            const actRow = document.createElement('div');
            actRow.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;padding-top:14px;flex-shrink:0;';
            const resetBtn = document.createElement('button');
            resetBtn.className = 'sb-btn';
            resetBtn.textContent = 'Restore All';
            resetBtn.addEventListener('click', () => {
                Storage.del(Modules.settingsKey);
                Modules._cachedSettings = null;
                this.render();
                Modules.runAll(buildContext());
            });
            const closeBtn = document.createElement('button');
            closeBtn.className = 'sb-btn is-danger';
            closeBtn.textContent = '✕ Seal';
            closeBtn.addEventListener('click', () => this.close());
            actRow.appendChild(resetBtn);
            actRow.appendChild(closeBtn);
            page.appendChild(actRow);
    
            pages.appendChild(page);
            book.appendChild(pages);
            wrap.appendChild(book);
    
            // Nav (keeps same nav as before)
            const nav = BookShell.nav({
                page: 'Chapter I — The Enchantments',
                prev: null,
                next: MARKET_CHAPTER,
                home: false,
            });
            wrap.appendChild(nav);
    
            return wrap;
        },
    
        _renderModuleList(container) {
            const allMods = Array.from(Modules.registry.values());
            const q = (this._scSearch || '').trim();
            const chip = this._scChip || 'all';
    
            const iconFor = (mod) => {
                const g = mod.group || 'other';
                return { standard: '✦', combat: '⚔', map: '✧', premium: '✪', other: '⚒' }[g] || '·';
            };
    
            const filtered = allMods.filter(m => {
                if (chip !== 'all' && (m.group || 'other') !== chip) return false;
                if (!q) return true;
                const hay = `${m.title || ''} ${m.description || ''}`.toLowerCase();
                return hay.includes(q);
            });
    
            container.innerHTML = '';
    
            if (!filtered.length) {
                const empty = document.createElement('div');
                empty.className = 'sc-empty';
                empty.textContent = 'No modules match your search.';
                container.appendChild(empty);
                return;
            }
    
            filtered.forEach(m => {
                const on = Modules.isEnabled(m.id);
                const row = document.createElement('div');
                row.className = 'sc-mod' + (on ? ' is-on' : '');
                row.dataset.modId = m.id;
    
                const icon = document.createElement('div');
                icon.className = 'sc-mod-icon';
                icon.textContent = iconFor(m);
    
                const info = document.createElement('div');
                info.className = 'sc-mod-info';
                const nameEl = document.createElement('div');
                nameEl.className = 'sc-mod-name';
                nameEl.textContent = m.title || m.id;
                const descEl = document.createElement('div');
                descEl.className = 'sc-mod-desc';
                descEl.textContent = m.description || '';
                info.appendChild(nameEl);
                info.appendChild(descEl);
    
                const badge = document.createElement('div');
                badge.className = 'sc-mod-badge';
                badge.textContent = on ? 'Enabled' : 'Disabled';
    
                row.appendChild(icon);
                row.appendChild(info);
                row.appendChild(badge);
    
                row.addEventListener('click', () => {
                    Modules.toggle(m.id);
                    const nowOn = Modules.isEnabled(m.id);
                    row.classList.toggle('is-on', nowOn);
                    badge.textContent = nowOn ? 'Enabled' : 'Disabled';
    
                    // Update stat cards
                    const e = allMods.filter(x => Modules.isEnabled(x.id)).length;
                    const t = allMods.length;
                    const stats = document.querySelector('#kes-panel .sc-stats');
                    if (stats) {
                        stats.querySelector('.sc-stat.enabled .sc-stat-value').textContent = e;
                        stats.querySelector('.sc-stat.disabled .sc-stat-value').textContent = t - e;
                    }
    
                    Modules.runAll(buildContext());
                });
    
                container.appendChild(row);
            });
        },
    });
// ═══════════════════════════════════════════════════════════
// src/ui/chapters/market-presets.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    Object.assign(UI, {
        _renderMarketPresets(chapter, updateCbs, totalEl) {
            const wrap = document.createElement('div');
            wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';
    
            const book = document.createElement('div');
            book.className = 'sb-book';
    
            const pages = document.createElement('div');
            pages.className = 'sb-pages';
            // Force dark bg regardless of parchment rules
            pages.style.background = '#0b1220';
            pages.style.border = '0';
    
            const page = document.createElement('div');
            page.className = 'sb-page sb-page-l';
            page.style.cssText =
                'display:flex;flex-direction:column;' +
                'background:linear-gradient(180deg,#0b1220 0%,#0a101c 100%);' +
                'padding:24px 28px 32px;border:0;color:#e5edf8;';
    
            // ── Topbar ─────────────────────────────────────────────
            const topbar = document.createElement('div');
            topbar.className = 'mp-topbar';
            topbar.innerHTML = `
            <div class="mp-logo">🛒</div>
            <div class="mp-title-block">
                <div class="mp-title">Market Presets</div>
                <div class="mp-subtitle">Configure · One-click dispatch</div>
            </div>
        `;
            page.appendChild(topbar);
    
            // ── Section label ──────────────────────────────────────
            const sectionLabel = document.createElement('div');
            sectionLabel.className = 'mp-section-label';
            sectionLabel.textContent = 'Active presets — each appears as a button on the Market page';
            page.appendChild(sectionLabel);
    
            // ── Editor (produces .mp-page + .mp-scroll internally) ──
            const editorHost = document.createElement('div');
            editorHost.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0;';
            page.appendChild(editorHost);
    
            const domain = Core.Features.createMarketPresetsDomain({
                kv: window.localStorage,
                emit: () => {
                    window.dispatchEvent(new CustomEvent("seed-market-presets-changed"));
                },
            });
    
            Core.Features.renderMarketPresetsEditor(editorHost, { domain, css: null });
    
            pages.appendChild(page);
            book.appendChild(pages);
            wrap.appendChild(book);
    
            // ── Nav (uses existing BookShell) ──────────────────────
            const nav = BookShell.nav({
                page: "Chapter II — Market Presets · Page iii",
                prev: MODULE_CHAPTER,
                next: BOB_CHAPTER,
            });
            wrap.appendChild(nav);
    
            return wrap;
        },
    });
// ═══════════════════════════════════════════════════════════
// src/ui/chapters/bob-builder.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    Object.assign(UI, {
        _renderBobBuilder(chapter, updateCbs, totalEl) {
            const Bob = window.__SEED_BobBuilder_Opts;
            const opts = Bob ? Bob.load() : null;
            const langList = Bob && opts ? Bob.getLanguageList() : { "-": "Auto-detect" };
    
            // ── Shell ────────────────────────────────────────────────
            const wrap = document.createElement('div');
            wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';
    
            const book = document.createElement('div');
            book.className = 'sb-book';
    
            const pages = document.createElement('div');
            pages.className = 'sb-pages';
            pages.style.background = '#0b1220';
            pages.style.border = '0';
    
            const page = document.createElement('div');
            page.className = 'sb-page sb-page-l';
            page.style.cssText =
                'display:flex;flex-direction:column;' +
                'background:linear-gradient(180deg,#0b1220 0%,#0a101c 100%);' +
                'padding:24px 28px 32px;border:0;color:#e5edf8;';
    
            // ── Topbar ───────────────────────────────────────────────
            const topbar = document.createElement('div');
            topbar.className = 'bob-topbar';
            topbar.innerHTML = `
            <div class="bob-logo">⚒</div>
            <div class="bob-title-block">
                <div class="bob-title">Bob the Builder</div>
                <div class="bob-subtitle">Auto-build queue · Settings</div>
            </div>
        `;
            page.appendChild(topbar);
    
            // ── Empty state ──────────────────────────────────────────
            if (!Bob || !opts) {
                const empty = document.createElement('div');
                empty.className = 'bob-empty';
                empty.style.flex = '1';
                empty.innerHTML = `
                <div class="bob-empty-icon">⚒</div>
                <div class="bob-empty-title">Bob the Builder is sleeping.</div>
                <div class="bob-empty-hint">
                    Enable him in <strong style="color:#7dd3fc;">Chapter I → Other</strong>,
                    then return to wake the mason's settings.
                </div>
            `;
                page.appendChild(empty);
    
                pages.appendChild(page);
                book.appendChild(pages);
                wrap.appendChild(book);
    
                wrap.appendChild(BookShell.nav({
                    page: 'Chapter III — Bob the Builder',
                    prev: MARKET_CHAPTER,
                    next: DATA_CHAPTER,
                }));
                return wrap;
            }
    
            // ── Scroll body ──────────────────────────────────────────
            const scroll = document.createElement('div');
            scroll.className = 'bob-scroll';
            const persist = () => Bob.save(opts);
    
            const makeSection = (title, rune) => {
                const section = document.createElement('div');
                section.className = 'bob-section';
                const h = document.createElement('div');
                h.className = 'bob-section-title';
                h.innerHTML = `<span class="bob-section-rune">${rune || '✦'}</span> ${title}`;
                section.appendChild(h);
                return section;
            };
    
            const addToggleRow = (section, key, label) => {
                const row = document.createElement('div');
                row.className = 'bob-row';
    
                const seal = document.createElement('div');
                seal.className = 'bob-seal' + (opts[key] ? ' on' : '');
                seal.textContent = opts[key] ? '✓' : '';
                seal.title = opts[key] ? 'Disable' : 'Enable';
    
                const lbl = document.createElement('div');
                lbl.className = 'bob-label';
                lbl.textContent = label;
    
                const flip = () => {
                    opts[key] = !opts[key];
                    persist();
                    seal.className = 'bob-seal' + (opts[key] ? ' on' : '');
                    seal.textContent = opts[key] ? '✓' : '';
                    seal.title = opts[key] ? 'Disable' : 'Enable';
                };
                seal.addEventListener('click', flip);
                lbl.addEventListener('click', flip);
    
                row.appendChild(seal);
                row.appendChild(lbl);
                section.appendChild(row);
            };
    
            const addNumberRow = (section, key, label, suffix, min, max) => {
                const row = document.createElement('div');
                row.className = 'bob-row';
    
                const lbl = document.createElement('div');
                lbl.className = 'bob-label';
                lbl.textContent = label;
    
                const inp = document.createElement('input');
                inp.type = 'number';
                inp.className = 'bob-num';
                inp.value = opts[key];
                if (typeof min === 'number') inp.min = String(min);
                if (typeof max === 'number') inp.max = String(max);
                inp.addEventListener('input', () => {
                    const v = parseInt(inp.value, 10);
                    opts[key] = isNaN(v) ? 0 : v;
                    persist();
                });
    
                row.appendChild(lbl);
                row.appendChild(inp);
                if (suffix) {
                    const sfx = document.createElement('span');
                    sfx.className = 'bob-suffix';
                    sfx.textContent = suffix;
                    row.appendChild(sfx);
                }
                section.appendChild(row);
            };
    
            const addSelectRow = (section, key, label, optionsMap) => {
                const row = document.createElement('div');
                row.className = 'bob-row';
    
                const lbl = document.createElement('div');
                lbl.className = 'bob-label';
                lbl.textContent = label;
    
                const sel = document.createElement('select');
                sel.className = 'bob-sel';
                for (const v in optionsMap) {
                    const o = document.createElement('option');
                    o.value = v;
                    o.textContent = optionsMap[v];
                    if (String(opts[key]) === v) o.selected = true;
                    sel.appendChild(o);
                }
                sel.addEventListener('change', () => {
                    opts[key] = sel.value;
                    persist();
                });
    
                row.appendChild(lbl);
                row.appendChild(sel);
                section.appendChild(row);
            };
    
            // ── Sections ─────────────────────────────────────────────
            const sDisplay = makeSection('Display & Layout', '✧');
            addToggleRow(sDisplay, 'showAllBuildings', 'Show all buildings in list');
            addToggleRow(sDisplay, 'hideMaxLevelBuilding', 'Hide buildings of maximum level');
            addToggleRow(sDisplay, 'highlightRow', 'Highlight queue row under cursor');
            addToggleRow(sDisplay, 'showNumberOfDays', 'Display number of days in "Completion" column instead of exact date');
            addToggleRow(sDisplay, 'showNumberInsteadOfTomorrow', "Display '+1' instead of 'tomorrow'");
            addToggleRow(sDisplay, 'showMissingResourcesIncrementaly', 'Summarize missing resources cumulatively');
            addToggleRow(sDisplay, 'shiftWindow', 'Shift browser window up to hide page header');
            scroll.appendChild(sDisplay);
    
            const sQueue = makeSection('Queue Behaviour', '⚒');
            addToggleRow(sQueue, 'automaticallyAddMiller', 'Auto-add Miller when settlers are needed');
            addToggleRow(sQueue, 'showAllLinksInPA', 'Allow adding to queue while Premium Account is active');
            addToggleRow(sQueue, 'removeAwesomePremiumButtons', 'Remove "awesome" Premium buttons');
            addToggleRow(sQueue, 'changeNotification', 'Notify of queue changes (! mark in page title)');
            addToggleRow(sQueue, 'dontRefreshOnFullQueue', "Don't refresh page when queue is full");
            addNumberRow(sQueue, 'limitPremiumQueue', 'Limit Premium queue depth', '(0 = no limit)', 0, 99);
            scroll.appendChild(sQueue);
    
            const sTime = makeSection('Time & Refresh', '⏳');
            addNumberRow(sTime, 'delayForRefresh', 'Auto-refresh interval', 'minutes', 1, 60);
            scroll.appendChild(sTime);
    
            const sLang = makeSection('Language', '✦');
            const langOptions = { '-': 'Auto-detect from server domain' };
            for (const code in langList) {
                if (code === '-') continue;
                langOptions[code] = langList[code];
            }
            addSelectRow(sLang, 'forcedLanguage', 'Display language', langOptions);
            scroll.appendChild(sLang);
    
            page.appendChild(scroll);
    
            // ── Footer ──────────────────────────────────────────────
            const footerNote = document.createElement('div');
            footerNote.className = 'bob-footer-note';
            footerNote.textContent = 'Settings apply to the next page load. Open a building page to see them in effect.';
            page.appendChild(footerNote);
    
            // ── Assemble ────────────────────────────────────────────
            pages.appendChild(page);
            book.appendChild(pages);
            wrap.appendChild(book);
    
            wrap.appendChild(BookShell.nav({
                page: 'Chapter III — Bob the Builder',
                prev: MARKET_CHAPTER,
                next: DATA_CHAPTER,
            }));
    
            return wrap;
        },
    });
// ═══════════════════════════════════════════════════════════
// src/ui/chapters/data-management.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    Object.assign(UI, {
        _renderDataManagement(chapter, updateCbs, totalEl) {
            const importData = (json) => {
                try {
                    const data = typeof json === 'string' ? JSON.parse(json) : json;
                    if (typeof data !== 'object' || data === null) throw new Error('Invalid data');
                    Storage.import(data);
                    return true;
                } catch (e) {
                    alert('Import failed: ' + e.message);
                    return false;
                }
            };
    
            const clearAllData = () => {
                if (!confirm('Delete ALL Seed data? This cannot be undone.')) return;
                Storage.clear();
                alert('All Seed data cleared. The page will reload.');
                setTimeout(() => location.reload(), 100);
            };
    
            const createNewProfile = () => {
                if (!confirm('Create a new profile? All current data will be lost (unless exported first).')) return;
                Storage.clear();
                localStorage.removeItem('SEED:gamePlayerId');
                localStorage.removeItem('SEED:deviceSecret');
                Identity._syncNamespace = null;
                Identity._deviceUid = null;
                alert('New profile created. The page will reload.');
                location.reload();
            };
    
            const allKeys = Storage.keys();
            const groups = {};
            allKeys.forEach(k => {
                const mod = Storage.moduleOf(k);
                if (!groups[mod]) groups[mod] = [];
                groups[mod].push(k);
            });
            const sortedModules = Object.keys(groups).sort();
    
            // ── Shell ──────────────────────────────────────────────
            const wrap = document.createElement('div');
            wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';
    
            const book = document.createElement('div');
            book.className = 'sb-book';
    
            const pages = document.createElement('div');
            pages.className = 'sb-pages';
            pages.style.background = '#0b1220';
            pages.style.border = '0';
    
            const page = document.createElement('div');
            page.className = 'sb-page sb-page-l';
            page.style.cssText =
                'display:flex;flex-direction:column;' +
                'background:linear-gradient(180deg,#0b1220 0%,#0a101c 100%);' +
                'padding:24px 28px 32px;border:0;color:#e5edf8;';
    
            // ── Topbar ──────────────────────────────────────────────
            const topbar = document.createElement('div');
            topbar.className = 'dm-topbar';
            topbar.innerHTML = `
            <div class="dm-logo">🗄</div>
            <div class="dm-title-block">
                <div class="dm-title">Data Management</div>
                <div class="dm-subtitle">Inspect · Export · Sync</div>
            </div>
        `;
            page.appendChild(topbar);
    
            // ── Scroll body ─────────────────────────────────────────
            const body = document.createElement('div');
            body.className = 'dm-scroll';
            body.style.flex = '1';
            body.style.minHeight = '0';
            page.appendChild(body);
    
            // ═══════════════════════════════════════════════════════
            // Player Identity
            // ═══════════════════════════════════════════════════════
            const idDetails = document.createElement('details');
            idDetails.className = 'dm-collapse';
            idDetails.open = !Identity.storedPlayerId();
    
            const ns = Identity.syncNamespace();
            const isAnon = ns.endsWith(':anon');
    
            const idSummary = document.createElement('summary');
            idSummary.innerHTML =
                '🪪 Player Identity' +
                `<span class="dm-badge ${isAnon ? 'err' : 'ok'}">${isAnon ? 'anon — not set' : ns.split(':')[1]}</span>`;
            idDetails.appendChild(idSummary);
    
            const idBody = document.createElement('div');
            idBody.className = 'dm-collapse-body';
    
            const idNote = document.createElement('div');
            idNote.className = 'dm-note';
            idNote.textContent =
                'Set your in-game player ID to namespace your data correctly. ' +
                'You can find it on your profile page in the URL (id=123456).';
            idBody.appendChild(idNote);
    
            const idRow = document.createElement('div');
            idRow.className = 'dm-field';
    
            const idLbl = document.createElement('span');
            idLbl.className = 'dm-field-lbl';
            idLbl.textContent = 'Player ID';
            idRow.appendChild(idLbl);
    
            const idInput = document.createElement('input');
            idInput.type = 'text';
            idInput.inputMode = 'numeric';
            idInput.pattern = '\\d*';
            idInput.placeholder = 'e.g. 123456';
            const stored = Identity.storedPlayerId();
            if (stored) idInput.value = stored;
            idRow.appendChild(idInput);
            idBody.appendChild(idRow);
    
            const idBtnRow = document.createElement('div');
            idBtnRow.className = 'dm-btn-row';
    
            const idSaveBtn = document.createElement('button');
            idSaveBtn.className = 'sb-btn is-primary';
            idSaveBtn.textContent = '💾 Save & Reload';
            idSaveBtn.addEventListener('click', () => {
                const raw = idInput.value.trim();
                if (!/^\d+$/.test(raw)) { alert('Player ID must be a positive integer (digits only).'); return; }
                if (raw.length < 3 || raw.length > 12) { alert('Player ID should be between 3 and 12 digits.'); return; }
                const result = Identity.setPlayerId(raw);
                if (!result) { alert('Failed to set player ID.'); return; }
                alert(
                    `Player ID set to ${raw}.\n` +
                    `Migrated ${result.migrated} keys from "${result.oldNs}" to "${result.newNs}".\n\n` +
                    'The page will now reload.'
                );
                setTimeout(() => location.reload(), 150);
            });
    
            const idClearBtn = document.createElement('button');
            idClearBtn.className = 'sb-btn';
            idClearBtn.textContent = '✖ Clear';
            idClearBtn.title = 'Remove the manual player ID and fall back to "anon"';
            idClearBtn.addEventListener('click', () => {
                if (!confirm(
                    'Clear the manual player ID?\n\n' +
                    'Your current data will stay under its current namespace, but new ' +
                    'writes will go to the "anon" namespace until you set an ID again.'
                )) return;
                Identity.clearPlayerId();
                idInput.value = '';
                idNote.textContent = 'Manual player ID cleared. Reloading…';
                setTimeout(() => location.reload(), 150);
            });
    
            idBtnRow.appendChild(idSaveBtn);
            idBtnRow.appendChild(idClearBtn);
            idBody.appendChild(idBtnRow);
            idDetails.appendChild(idBody);
            body.appendChild(idDetails);
    
            // ═══════════════════════════════════════════════════════
            // Cloud Sync
            // ═══════════════════════════════════════════════════════
            const cloudDetails = document.createElement('details');
            cloudDetails.className = 'dm-collapse';
            cloudDetails.open = false;
    
            const cloudSummary = document.createElement('summary');
            const cloudSt = SyncService.status();
            cloudSummary.innerHTML =
                '☁ Cloud Sync' +
                `<span class="dm-badge ${cloudSt.state === 'ok' ? 'ok' : cloudSt.state === 'err' ? 'err' : ''}">${cloudSt.text}</span>`;
            cloudDetails.appendChild(cloudSummary);
    
            const cloudBody = document.createElement('div');
            cloudBody.className = 'dm-collapse-body';
    
            const cfg = SyncService.cfg();
            const fields = {};
    
            function fieldRow(name, label, value, placeholder) {
                const row = document.createElement('div');
                row.className = 'dm-field';
    
                const lbl = document.createElement('span');
                lbl.className = 'dm-field-lbl';
                lbl.textContent = label;
    
                const inp = document.createElement('input');
                inp.type = 'text';
                inp.value = value || '';
                inp.placeholder = placeholder || '';
    
                let debounceTimer = null;
                inp.addEventListener('input', () => {
                    if (debounceTimer) clearTimeout(debounceTimer);
                    debounceTimer = setTimeout(() => {
                        SyncService.setCfg({ [name]: inp.value.trim() });
                        debounceTimer = null;
                    }, 300);
                });
                inp.addEventListener('blur', () => {
                    if (debounceTimer) {
                        clearTimeout(debounceTimer);
                        debounceTimer = null;
                        SyncService.setCfg({ [name]: inp.value.trim() });
                    }
                });
    
                fields[name] = inp;
                row.appendChild(lbl);
                row.appendChild(inp);
                return row;
            }
    
            cloudBody.appendChild(fieldRow('server', 'Server URL', cfg.server, 'https://seed.example.com'));
            cloudBody.appendChild(fieldRow('token', 'Bearer token', cfg.token, '(auto after register)'));
            const worldRow = fieldRow('world', 'World', cfg.world, '');
            worldRow.querySelector('input').readOnly = true;
            cloudBody.appendChild(worldRow);
    
            const flushFields = () => {
                SyncService.setCfg({
                    server: fields.server.value.trim(),
                    token: fields.token.value.trim(),
                    world: fields.world.value.trim(),
                });
            };
    
            const mkBtn = (text, title, handler) => {
                const b = document.createElement('button');
                b.className = 'sb-btn';
                b.textContent = text;
                b.title = title || '';
                b.addEventListener('click', async () => {
                    flushFields();
                    try {
                        b.disabled = true;
                        const prev = b.textContent;
                        b.textContent = '…';
                        await handler();
                        b.textContent = prev;
                    } catch (e) {
                        alert('Sync error: ' + e.message);
                        b.textContent = text;
                    } finally {
                        b.disabled = false;
                        this._refreshDataManagementList();
                    }
                });
                return b;
            };
    
            const statusEl = document.createElement('div');
            statusEl.id = 'seed-dm-cloud-status';
            statusEl.className = 'dm-note';
            statusEl.style.margin = '12px 0 0 0';
            statusEl.style.color =
                cloudSt.state === 'ok' ? '#4ade80'
                    : cloudSt.state === 'err' ? '#f87171'
                        : '#94a3b8';
            statusEl.textContent = cloudSt.text;
            cloudBody.appendChild(statusEl);
    
            const cloudBtns = document.createElement('div');
            cloudBtns.className = 'dm-btn-row';
    
            cloudBtns.appendChild(mkBtn('🔗 Register', 'Register this device with the server',
                () => SyncService.register()));
            cloudBtns.appendChild(mkBtn('⬆ Push', 'Send full local snapshot to server',
                () => SyncService.push()));
            cloudBtns.appendChild(mkBtn('⬇ Pull', 'Fetch latest snapshot from server',
                () => SyncService.pull()));
            cloudBtns.appendChild(mkBtn('➕ Link code', 'Generate a code to link another device',
                async () => {
                    const code = await SyncService.createLinkCode();
                    await navigator.clipboard.writeText(code).catch(() => { });
                    alert('Link code: ' + code + '\n\n(Copied to clipboard. Paste it on the other device.)');
                }));
            cloudBtns.appendChild(mkBtn('🔓 Claim code', 'Claim a code from another device',
                async () => {
                    const code = prompt('Enter link code:');
                    if (!code) return;
                    await SyncService.claimLinkCode(code.trim().toUpperCase());
                    alert('Device linked to same account.');
                }));
    
            cloudBody.appendChild(cloudBtns);
    
            const autoRow = document.createElement('label');
            autoRow.className = 'dm-check';
            const autoCb = document.createElement('input');
            autoCb.type = 'checkbox';
            autoCb.checked = Storage.get('sync.auto', true);
            autoCb.addEventListener('change', () => {
                Storage.set('sync.auto', autoCb.checked);
                if (autoCb.checked) SyncScheduler.start();
                else SyncScheduler.stop();
                this._refreshDataManagementList();
            });
            const autoLabel = document.createElement('span');
            autoLabel.textContent = 'Auto-sync (push on edit, pull every 5 min)';
            autoRow.appendChild(autoCb);
            autoRow.appendChild(autoLabel);
            cloudBody.appendChild(autoRow);
    
            const entityRow = document.createElement('label');
            entityRow.className = 'dm-check';
            const entityCb = document.createElement('input');
            entityCb.type = 'checkbox';
            entityCb.checked = Storage.get('sync.entitySyncEnabled', true);
            entityCb.addEventListener('change', () => {
                Storage.set('sync.entitySyncEnabled', entityCb.checked);
            });
            const entityLabel = document.createElement('span');
            entityLabel.textContent = 'Structured entity sync (villages, buildings, …)';
            entityRow.appendChild(entityCb);
            entityRow.appendChild(entityLabel);
            cloudBody.appendChild(entityRow);
    
            const entityStatusEl = document.createElement('div');
            const cursors = Storage.get('sync.entityCursors', {}) || {};
            const entityCount = Object.keys(cursors).length;
            entityStatusEl.id = 'seed-dm-entity-status';
            entityStatusEl.className = 'dm-note';
            entityStatusEl.style.margin = '10px 0 0 0';
            entityStatusEl.textContent = entityCount
                ? `${entityCount} entit${entityCount === 1 ? 'y' : 'ies'} tracking cursors`
                : 'No entities synced yet';
            cloudBody.appendChild(entityStatusEl);
    
            const resetLink = document.createElement('span');
            resetLink.style.cssText =
                "font:500 11px Inter,sans-serif; color:#7dd3fc;" +
                "text-decoration:underline;cursor:pointer;margin-left:8px;";
            resetLink.textContent = 'reset sync state';
            resetLink.title = 'Zero out the client version counter. Use if pushes fail with 409.';
            resetLink.addEventListener('click', () => {
                if (!confirm('Reset client sync version to 0? Only do this if push is failing with a version conflict.')) return;
                Storage.set('sync.version', 0);
                Storage.set('sync.entityCursors', {});
                alert('Client version reset to 0. Try Push now.');
                this._refreshDataManagementList();
            });
    
            const resetRow = document.createElement('div');
            resetRow.style.cssText = 'text-align:right;margin-top:10px;';
            resetRow.appendChild(resetLink);
            cloudBody.appendChild(resetRow);
    
            cloudDetails.appendChild(cloudBody);
            body.appendChild(cloudDetails);
    
            // ═══════════════════════════════════════════════════════
            // Advanced section (search + key list + export + actions)
            // ═══════════════════════════════════════════════════════
            const advDetails = document.createElement('details');
            advDetails.className = 'dm-collapse';
            advDetails.open = false;
    
            const advSummary = document.createElement('summary');
            advSummary.innerHTML =
                '🔧 Advanced' +
                `<span class="dm-badge">${allKeys.length} key${allKeys.length !== 1 ? 's' : ''}</span>`;
            advDetails.appendChild(advSummary);
    
            const advBody = document.createElement('div');
            advBody.className = 'dm-collapse-body dm-advanced';
            advDetails.appendChild(advBody);
    
            // ─── Search / filter bar ────────────────────────────────
            const headerControls = document.createElement('div');
            headerControls.className = 'dm-header';
    
            const searchInput = document.createElement('input');
            searchInput.type = 'text';
            searchInput.className = 'dm-search';
            searchInput.placeholder = 'Search keys or values…';
            searchInput.value = this._dmSearch || '';
            searchInput.addEventListener('input', () => {
                this._dmSearch = searchInput.value.toLowerCase();
                this._refreshDataManagementList();
            });
    
            const filterSelect = document.createElement('select');
            filterSelect.className = 'dm-filter';
            const allOpt = document.createElement('option');
            allOpt.value = 'all';
            allOpt.textContent = 'All modules';
            filterSelect.appendChild(allOpt);
            sortedModules.forEach(mod => {
                const opt = document.createElement('option');
                opt.value = mod;
                opt.textContent = mod;
                filterSelect.appendChild(opt);
            });
            filterSelect.value = this._dmFilter || 'all';
            filterSelect.addEventListener('change', () => {
                this._dmFilter = filterSelect.value;
                this._refreshDataManagementList();
            });
    
            const stats = document.createElement('div');
            stats.className = 'dm-stats';
            stats.id = 'seed-dm-stats';
            const totalKeys = allKeys.length;
            stats.textContent = `${totalKeys} key${totalKeys !== 1 ? 's' : ''}`;
    
            headerControls.appendChild(searchInput);
            headerControls.appendChild(filterSelect);
            headerControls.appendChild(stats);
            advBody.appendChild(headerControls);
    
            // ─── Key list ──────────────────────────────────────────
            const groupsContainer = document.createElement('div');
            groupsContainer.id = 'seed-dm-groups';
            groupsContainer.style.cssText =
                'max-height:380px;overflow-y:auto;padding-right:4px;margin-top:4px;';
            advBody.appendChild(groupsContainer);
            this._renderDataManagementKeys(groupsContainer);
    
            // ─── Full state export ─────────────────────────────────
            const fullDetails = document.createElement('details');
            fullDetails.className = 'dm-collapse dm-subcollapse';
            fullDetails.open = false;
    
            const fullSummary = document.createElement('summary');
            fullSummary.textContent = '📦 Full Seed State';
            fullDetails.appendChild(fullSummary);
    
            const fullBody = document.createElement('div');
            fullBody.className = 'dm-collapse-body';
    
            const jsonPreview = document.createElement('div');
            jsonPreview.className = 'dm-full-json';
            jsonPreview.textContent = 'Click "Show Export" to preview.';
    
            const fullBtnRow = document.createElement('div');
            fullBtnRow.className = 'dm-btn-row';
    
            const showExportBtn = document.createElement('button');
            showExportBtn.className = 'sb-btn';
            showExportBtn.textContent = '📋 Show Export';
            showExportBtn.addEventListener('click', () => {
                const data = Storage.export();
                const jsonStr = JSON.stringify(data, null, 2);
                jsonPreview.textContent = jsonStr;
                jsonPreview.dataset.fullJson = jsonStr;
            });
    
            const copyFullBtn = document.createElement('button');
            copyFullBtn.className = 'sb-btn';
            copyFullBtn.textContent = '📋 Copy';
            copyFullBtn.addEventListener('click', () => {
                const text = jsonPreview.dataset.fullJson || jsonPreview.textContent;
                if (!text || text === 'Click "Show Export" to preview.') {
                    alert('Please click "Show Export" first.'); return;
                }
                navigator.clipboard.writeText(text).then(() => alert('Copied to clipboard.'))
                    .catch(() => alert('Failed to copy.'));
            });
    
            const downloadBtn = document.createElement('button');
            downloadBtn.className = 'sb-btn';
            downloadBtn.textContent = '⬇ Download';
            downloadBtn.addEventListener('click', () => {
                const text = jsonPreview.dataset.fullJson || jsonPreview.textContent;
                if (!text || text === 'Click "Show Export" to preview.') {
                    alert('Please click "Show Export" first.'); return;
                }
                const blob = new Blob([text], { type: 'application/json' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `seed-full-state-${Identity.syncNamespace().replace(/[^a-z0-9_-]/gi, '_')}.json`;
                a.click();
                URL.revokeObjectURL(a.href);
            });
    
            const importFromTextBtn = document.createElement('button');
            importFromTextBtn.className = 'sb-btn';
            importFromTextBtn.textContent = '⬆ Import from text';
            importFromTextBtn.addEventListener('click', () => {
                const text = jsonPreview.dataset.fullJson || jsonPreview.textContent;
                if (!text || text === 'Click "Show Export" to preview.') {
                    alert('Please paste or load JSON into the preview area first.'); return;
                }
                if (importData(text)) {
                    alert('Import successful.');
                    this._refreshDataManagementList();
                }
            });
    
            jsonPreview.contentEditable = true;
            jsonPreview.addEventListener('input', () => {
                jsonPreview.dataset.fullJson = jsonPreview.textContent;
            });
    
            fullBtnRow.appendChild(showExportBtn);
            fullBtnRow.appendChild(copyFullBtn);
            fullBtnRow.appendChild(downloadBtn);
            fullBtnRow.appendChild(importFromTextBtn);
            fullBody.appendChild(jsonPreview);
            fullBody.appendChild(fullBtnRow);
            fullDetails.appendChild(fullBody);
            advBody.appendChild(fullDetails);
    
            // ─── Bottom actions ────────────────────────────────────
            const actions = document.createElement('div');
            actions.className = 'dm-btn-row';
            actions.style.marginTop = '12px';
    
            const clearBtn = document.createElement('button');
            clearBtn.className = 'sb-btn is-danger';
            clearBtn.textContent = '🗑 Clear All';
            clearBtn.title = 'Delete all Seed data';
            clearBtn.addEventListener('click', clearAllData);
            actions.appendChild(clearBtn);
    
            const newProfileBtn = document.createElement('button');
            newProfileBtn.className = 'sb-btn';
            newProfileBtn.textContent = '➕ New Profile';
            newProfileBtn.title = 'Create a new profile (resets UID and clears data)';
            newProfileBtn.addEventListener('click', createNewProfile);
            actions.appendChild(newProfileBtn);
    
            advBody.appendChild(actions);
    
            // Add Advanced block to the DM scroll body
            body.appendChild(advDetails);
    
            // ── Assemble ────────────────────────────────────────────
            pages.appendChild(page);
            book.appendChild(pages);
            wrap.appendChild(book);
    
            wrap.appendChild(BookShell.nav({
                page: 'Chapter IV — Data Management',
                prev: BOB_CHAPTER,
                nextDisabled: true,
                data: false,
            }));
    
            this._dmInitialized = true;
            return wrap;
        },
    
        _renderDataManagementKeys(container) {
            const allKeys = Storage.keys();
            const groups = {};
            allKeys.forEach(k => {
                const mod = Storage.moduleOf(k);
                if (!groups[mod]) groups[mod] = [];
                groups[mod].push(k);
            });
            const sortedModules = Object.keys(groups).sort();
    
            container.innerHTML = '';
    
            const filterModule = this._dmFilter;
            const searchTerm = (this._dmSearch || '').toLowerCase();
    
            let visibleCount = 0;
    
            sortedModules.forEach(mod => {
                if (filterModule !== 'all' && filterModule !== mod) return;
                const keys = groups[mod];
                let filteredKeys = keys;
                if (searchTerm) {
                    filteredKeys = keys.filter(k => {
                        const val = Storage.rawGet(k) || '';
                        return k.toLowerCase().includes(searchTerm) || val.toLowerCase().includes(searchTerm);
                    });
                }
                if (filteredKeys.length === 0) return;
                visibleCount += filteredKeys.length;
    
                const accordion = document.createElement('details');
                accordion.className = 'dm-accordion';
                accordion.open = true;
    
                const summary = document.createElement('summary');
                summary.innerHTML = `${mod} <span>(${filteredKeys.length} key${filteredKeys.length !== 1 ? 's' : ''})</span>`;
                accordion.appendChild(summary);
    
                const list = document.createElement('div');
                list.className = 'dm-key-list';
    
                filteredKeys.forEach(key => {
                    const raw = Storage.rawGet(key) || '';
                    let type = 'string';
                    let displayValue = raw;
                    let isJson = false;
                    try {
                        const parsed = JSON.parse(raw);
                        isJson = true;
                        type = Array.isArray(parsed) ? 'array' : (parsed === null ? 'null' : typeof parsed);
                        displayValue = JSON.stringify(parsed, null, 2);
                    } catch (e) {
                        if (raw === 'null') type = 'null';
                        else if (raw === 'true' || raw === 'false') type = 'boolean';
                        else if (!isNaN(raw) && raw.trim() !== '') type = 'number';
                        else type = 'string';
                        displayValue = raw;
                    }
    
                    const row = document.createElement('div');
                    row.className = 'dm-key-row';
    
                    const nameSpan = document.createElement('span');
                    nameSpan.className = 'dm-key-name';
                    nameSpan.textContent = key;
                    nameSpan.title = key;
    
                    const valSpan = document.createElement('span');
                    valSpan.className = 'dm-key-value';
                    const badge = document.createElement('span');
                    badge.className = 'dm-type-badge';
                    badge.textContent = type;
                    valSpan.appendChild(badge);
    
                    let valueText = displayValue;
                    if (valueText.length > 80) valueText = valueText.slice(0, 80) + '…';
                    valSpan.appendChild(document.createTextNode(valueText));
    
                    const actions = document.createElement('span');
                    actions.className = 'dm-key-actions';
    
                    const copyBtn = document.createElement('button');
                    copyBtn.textContent = '📋';
                    copyBtn.title = 'Copy value';
                    copyBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        navigator.clipboard.writeText(raw).then(() => {
                            copyBtn.textContent = '✅';
                            setTimeout(() => copyBtn.textContent = '📋', 800);
                        }).catch(() => {
                            alert('Failed to copy');
                        });
                    });
    
                    const editBtn = document.createElement('button');
                    editBtn.textContent = '✏️';
                    editBtn.title = 'Edit value';
                    editBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const newVal = prompt('Edit value for key:', raw);
                        if (newVal === null) return;
                        try {
                            if (isJson) JSON.parse(newVal);
                            Storage.rawSet(key, newVal);
                            this._refreshDataManagementList();
                        } catch (err) {
                            alert('Invalid JSON. Please enter a valid JSON string.');
                        }
                    });
    
                    const delBtn = document.createElement('button');
                    delBtn.className = 'dm-del';
                    delBtn.textContent = '🗑️';
                    delBtn.title = 'Delete this key';
                    delBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        if (confirm(`Delete key "${key}"?`)) {
                            Storage.rawDel(key);
                            this._refreshDataManagementList();
                        }
                    });
    
                    actions.appendChild(copyBtn);
                    actions.appendChild(editBtn);
                    actions.appendChild(delBtn);
    
                    row.appendChild(nameSpan);
                    row.appendChild(valSpan);
                    row.appendChild(actions);
                    list.appendChild(row);
                });
    
                accordion.appendChild(list);
                container.appendChild(accordion);
            });
    
            if (visibleCount === 0) {
                const empty = document.createElement('div');
                empty.className = 'dm-empty';
                empty.textContent = 'No matching keys found.';
                container.appendChild(empty);
            }
        },
    
        _refreshDataManagementList() {
            // Cloud badge in collapsed summary
            const cloudBadge = document.querySelector('.dm-collapse .dm-badge');
            if (cloudBadge) {
                const st = SyncService.status();
                cloudBadge.textContent = st.text;
                cloudBadge.className = 'dm-badge ' + (st.state === 'ok' ? 'ok' : st.state === 'err' ? 'err' : '');
            }
    
            // Cloud status line (inside the open panel)
            const statusEl = document.getElementById('seed-dm-cloud-status');
            if (statusEl) {
                const st = SyncService.status();
                statusEl.textContent = st.text;
                statusEl.style.color =
                    st.state === 'ok' ? '#4a7a2a'
                        : st.state === 'err' ? '#a04020'
                            : '#8a6030';
            }
    
            const entityStatusEl = document.getElementById('seed-dm-entity-status');
            if (entityStatusEl) {
                const cursors = Storage.get('sync.entityCursors', {}) || {};
                const n = Object.keys(cursors).length;
                entityStatusEl.textContent = n
                    ? `${n} entit${n === 1 ? 'y' : 'ies'} tracking cursors`
                    : 'No entities synced yet';
            }
    
            const container = document.getElementById('seed-dm-groups');
            if (!container) {
                this._dmInitialized = false;
                this.render();
                return;
            }
            this._renderDataManagementKeys(container);
        },
    });
// ═══════════════════════════════════════════════════════════
// src/ui/chapters/coming-soon.js
// ═══════════════════════════════════════════════════════════


// ═══════════════════════════════════════════════════════════
// src/ui/ui-chapters-mixin.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    UI._renderChapter = function (chapter, updateCbs, totalEl) {
        if (chapter === MARKET_CHAPTER)
            return this._renderMarketPresets(chapter, updateCbs, totalEl);
        if (chapter === BOB_CHAPTER)
            return this._renderBobBuilder(chapter, updateCbs, totalEl);
        if (chapter === DATA_CHAPTER)
            return this._renderDataManagement(chapter, updateCbs, totalEl);
        return this._renderComingSoon(chapter, updateCbs, totalEl);
    };
// ═══════════════════════════════════════════════════════════
// src/events.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    window.addEventListener("seed:sync-pulled", () => {
        if (UI.currentChapter === DATA_CHAPTER && UI._dmInitialized) {
            UI._refreshDataManagementList();
        }
    });
    
    window.addEventListener("seed:storage-cleared", () => {
        Modules._cachedSettings = null;
    });
    // ════════════════════════════════════════════════════════════
    // §main
    // ════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// src/router.js
// ═══════════════════════════════════════════════════════════

    "use strict";
    
    const Router = (() => {
        let observer = null;
        let lastKey = "";
        let _scheduledRun = false;
    
        function ctxKey(ctx) {
            return `${ctx.s || ""}|${ctx.m || ""}|${ctx.inta || ""}|${ctx.id || ""}`;
        }
    
        function isOurOwnMutation(mutations) {
            for (const m of mutations) {
                const nodes = [
                    m.target,
                    ...(m.addedNodes || []),
                    ...(m.removedNodes || []),
                ];
                for (const node of nodes) {
                    if (!node || node.nodeType !== 1) continue;
                    const el = /** @type {HTMLElement} */ (node);
                    const id = el.id || "";
                    const cls = el.className || "";
                    if (
                        id.startsWith("kes_") ||
                        id.startsWith("kes-") ||
                        id.startsWith("seed_") ||
                        id.startsWith("seed-") ||
                        String(cls).includes("kes-") ||
                        String(cls).includes("seed-")
                    )
                        return true;
                    if (el.closest?.("#kes-root, #seed-root, .kes-ui, .seed-ui"))
                        return true;
                }
            }
            return false;
        }
    
        function scheduleRun() {
            if (!_scheduledRun) {
                _scheduledRun = true;
                requestAnimationFrame(() => {
                    _scheduledRun = false;
                    Modules.runAll(buildContext());
                });
            }
        }
    
        function handleChange(mutations) {
            if (mutations && isOurOwnMutation(mutations)) return;
    
            const ctx = buildContext();
            const key = ctxKey(ctx);
            if (key !== lastKey) {
                lastKey = key;
                scheduleRun();
            }
        }
    
        return {
            start() {
                if (observer) return;
                lastKey = ctxKey(buildContext());
    
                const target =
                    document.getElementById("content_value") || document.body;
                observer = new MutationObserver((mutations) => handleChange(mutations));
                observer.observe(target, { childList: true, subtree: true });
            },
    
            stop() {
                if (observer) {
                    observer.disconnect();
                    observer = null;
                }
            }
        };
    })();
// ═══════════════════════════════════════════════════════════
// src/boot.js
// ═══════════════════════════════════════════════════════════

    // src/boot.js
    "use strict";
    
    async function boot() {
        injectAllCSS();
        try {
            for (let i = localStorage.length - 1; i >= 0; i--) {
                const k = localStorage.key(i);
                if (!k) continue;
                if (k.endsWith(":marketPresets.data") || k === "SEED:marketPresets.data") {
                    localStorage.removeItem(k);
                }
            }
        } catch { }
    
        UI.mount();
        Tower.mount();
        Modules.initAll();
        Modules.runAll(buildContext());
        Router.start();
    
        if (SyncService.isConfigured()) {
            SyncScheduler.start();
            SyncService.pullNow().catch(err => SEED.warn('Auto-pull failed:', err.message));
        }
    
        SEED.log("Booted successfully");
    }
    
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();

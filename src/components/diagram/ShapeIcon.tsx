"use client";

import React from "react";

/**
 * SVG icon library for diagram shapes.
 * Each icon is a self-contained SVG path/group designed to render inside a
 * 24x24 viewBox, scaled to fit within the shape's interior.
 *
 * Style: line + fill icons in white/brand colors, matching the professional
 * Visio/enterprise diagram aesthetic (no emoji).
 */

export type IconName =
  | "server"
  | "server-rack"
  | "database"
  | "cloud"
  | "firewall"
  | "brick"
  | "shield"
  | "shield-check"
  | "network"
  | "router"
  | "switch"
  | "load-balancer"
  | "vpn"
  | "wireless"
  | "user"
  | "users"
  | "process"
  | "gear"
  | "decision"
  | "document"
  | "queue"
  | "api"
  | "plug"
  | "magnifier"
  | "chart"
  | "bar-chart"
  | "bell"
  | "key"
  | "lock"
  | "globe"
  | "alert"
  | "robot"
  | "broadcast"
  | "satellite"
  | "cube"
  | "hexagon"
  | "diamond"
  | "triangle"
  | "parallelogram"
  | "cylinder"
  | "lightning"
  | "arrow-flow"
  | "microsoft"
  | "azure"
  | "aws"
  | "gcp"
  | "splunk"
  | "qradar"
  | "sentinel"
  | "paloalto"
  | "cisco"
  | "checkpoint"
  | "elk"
  | "crowdstrike"
  | "fortinet"
  // Azure architecture service icons
  | "azure-monitor"
  | "azure-log-analytics"
  | "azure-data-collection"
  | "azure-sentinel"
  | "azure-firewall"
  | "azure-vpn-gateway"
  | "azure-expressroute"
  | "azure-load-balancer"
  | "azure-app-gateway"
  | "azure-key-vault"
  | "azure-storage"
  | "azure-sql"
  | "azure-cosmos-db"
  | "azure-event-hub"
  | "azure-service-bus"
  | "azure-api-management"
  | "azure-functions"
  | "azure-app-service"
  | "azure-vm"
  | "azure-ad"
  | "azure-defender"
  | "azure-policy"
  | "azure-logic-apps"
  | "azure-automation"
  | "azure-front-door"
  | "azure-ddos"
  | "azure-bastion"
  | "azure-nsg"
  | "azure-udr"
  | "azure-vnet"
  | "azure-subnet"
  | "azure-peering"
  | "azure-data-factory"
  | "azure-synapse"
  | "azure-stream-analytics"
  | "azure-event-grid"
  | "azure-container-instances"
  | "azure-aks"
  | "azure-arc"
  | "azure-backup"
  | "azure-site-recovery"
  | "azure-cache-redis"
  | "azure-cdn"
  | "azure-dns"
  | "azure-advisor"
  | "azure-cost-management"
  | "azure-monitor-metrics"
  | "azure-workbook";

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  className?: string;
}

const PATHS: Record<IconName, React.ReactNode> = {
  // ── Generic infrastructure ─────────────────────────────
  server: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="6" rx="1" />
      <rect x="3" y="14" width="18" height="6" rx="1" />
      <circle cx="6" cy="7" r="0.6" fill="currentColor" />
      <circle cx="6" cy="17" r="0.6" fill="currentColor" />
      <line x1="9" y1="7" x2="18" y2="7" />
      <line x1="9" y1="17" x2="18" y2="17" />
    </g>
  ),
  "server-rack": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="1" />
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="20" y2="17" />
      <circle cx="7" cy="4.5" r="0.5" fill="currentColor" />
      <circle cx="7" cy="9.5" r="0.5" fill="currentColor" />
      <circle cx="7" cy="14.5" r="0.5" fill="currentColor" />
      <circle cx="7" cy="19.5" r="0.5" fill="currentColor" />
    </g>
  ),
  database: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="8" ry="2.5" />
      <path d="M4 5v6c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5V5" />
      <path d="M4 11v6c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5v-6" />
    </g>
  ),
  cloud: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 18a4 4 0 010-8 5 5 0 019.6-1.5A3.5 3.5 0 0117 18H6z" />
    </g>
  ),
  firewall: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="0.5" />
      <line x1="2" y1="9" x2="22" y2="9" />
      <line x1="2" y1="13" x2="22" y2="13" />
      <line x1="6" y1="5" x2="6" y2="9" />
      <line x1="14" y1="5" x2="14" y2="9" />
      <line x1="10" y1="9" x2="10" y2="13" />
      <line x1="18" y1="9" x2="18" y2="13" />
      <line x1="6" y1="13" x2="6" y2="19" />
      <line x1="14" y1="13" x2="14" y2="19" />
    </g>
  ),
  brick: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="6" width="20" height="12" rx="0.5" />
      <line x1="2" y1="10" x2="22" y2="10" />
      <line x1="2" y1="14" x2="22" y2="14" />
      <line x1="7" y1="6" x2="7" y2="10" />
      <line x1="17" y1="6" x2="17" y2="10" />
      <line x1="12" y1="10" x2="12" y2="14" />
      <line x1="7" y1="14" x2="7" y2="18" />
      <line x1="17" y1="14" x2="17" y2="18" />
    </g>
  ),
  shield: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" />
    </g>
  ),
  "shield-check": (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" />
      <polyline points="9 11 11 13 15 9" />
    </g>
  ),
  network: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <circle cx="4" cy="6" r="2" />
      <circle cx="20" cy="6" r="2" />
      <circle cx="4" cy="18" r="2" />
      <circle cx="20" cy="18" r="2" />
      <line x1="6" y1="6" x2="10" y2="11" />
      <line x1="18" y1="6" x2="14" y2="11" />
      <line x1="6" y1="18" x2="10" y2="13" />
      <line x1="18" y1="18" x2="14" y2="13" />
    </g>
  ),
  router: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="10" width="20" height="8" rx="1" />
      <circle cx="6" cy="14" r="0.8" fill="currentColor" />
      <circle cx="9" cy="14" r="0.8" fill="currentColor" />
      <line x1="5" y1="10" x2="5" y2="6" />
      <line x1="12" y1="10" x2="12" y2="4" />
      <line x1="19" y1="10" x2="19" y2="6" />
      <path d="M3 4l2-2 2 2M10 2l2-2 2 2M17 4l2-2 2 2" />
    </g>
  ),
  switch: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="9" width="20" height="6" rx="1" />
      <line x1="5" y1="9" x2="5" y2="5" />
      <line x1="9" y1="9" x2="9" y2="5" />
      <line x1="13" y1="9" x2="13" y2="5" />
      <line x1="17" y1="9" x2="17" y2="5" />
      <line x1="5" y1="15" x2="5" y2="19" />
      <line x1="9" y1="15" x2="9" y2="19" />
      <line x1="13" y1="15" x2="13" y2="19" />
      <line x1="17" y1="15" x2="17" y2="19" />
    </g>
  ),
  "load-balancer": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <rect x="2" y="17" width="6" height="4" rx="1" />
      <rect x="9" y="17" width="6" height="4" rx="1" />
      <rect x="16" y="17" width="6" height="4" rx="1" />
      <line x1="12" y1="7" x2="5" y2="17" />
      <line x1="12" y1="7" x2="12" y2="17" />
      <line x1="12" y1="7" x2="19" y2="17" />
    </g>
  ),
  vpn: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" />
      <rect x="8" y="9" width="8" height="6" rx="1" />
      <line x1="12" y1="9" x2="12" y2="7" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </g>
  ),
  wireless: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12a10 10 0 0114 0" />
      <path d="M8 15a6 6 0 018 0" />
      <circle cx="12" cy="18" r="1.5" fill="currentColor" />
      <line x1="2" y1="9" x2="22" y2="9" />
    </g>
  ),
  user: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6" />
    </g>
  ),
  users: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19c0-3 2.5-5 6-5s6 2 6 5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M14 19c0-2.5 2-4.5 4.5-4.5S23 16.5 23 19" />
    </g>
  ),
  process: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
    </g>
  ),
  gear: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.6 1.6 0 00-1-1.5 1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00.3-1.8 1.6 1.6 0 00-1.5-1H3a2 2 0 110-4h.1a1.6 1.6 0 001.5-1 1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 001.8.3H9a1.6 1.6 0 001-1.5V3a2 2 0 114 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z" />
    </g>
  ),
  decision: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l10 10-10 10L2 12 12 2z" />
      <text x="12" y="14" textAnchor="middle" fontSize="7" fill="currentColor" stroke="none">?</text>
    </g>
  ),
  document: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2h8l4 4v16H6V2z" />
      <polyline points="14 2 14 6 18 6" />
      <line x1="9" y1="12" x2="15" y2="12" />
      <line x1="9" y1="16" x2="15" y2="16" />
    </g>
  ),
  queue: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h6l-3-3M3 12l3 3M21 12h-6l3-3M21 12l-3 3" />
      <rect x="9" y="9" width="6" height="6" rx="0.5" />
    </g>
  ),
  api: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="10" rx="2" />
      <text x="12" y="14" textAnchor="middle" fontSize="6" fontWeight="700" fill="currentColor" stroke="none">API</text>
    </g>
  ),
  plug: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 2v6M15 2v6" />
      <path d="M6 8h12v3a6 6 0 01-12 0V8z" />
      <line x1="12" y1="17" x2="12" y2="22" />
    </g>
  ),
  magnifier: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <line x1="16" y1="16" x2="21" y2="21" />
    </g>
  ),
  chart: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="21" x2="21" y2="21" />
      <rect x="5" y="13" width="3" height="6" />
      <rect x="11" y="9" width="3" height="10" />
      <rect x="17" y="5" width="3" height="14" />
    </g>
  ),
  "bar-chart": (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="21" x2="21" y2="21" />
      <rect x="5" y="13" width="3" height="6" />
      <rect x="11" y="9" width="3" height="10" />
      <rect x="17" y="5" width="3" height="14" />
    </g>
  ),
  bell: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 16v-5a6 6 0 10-12 0v5l-2 2h16l-2-2z" />
      <path d="M10 21a2 2 0 004 0" />
    </g>
  ),
  key: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="12" r="4" />
      <line x1="11" y1="12" x2="22" y2="12" />
      <line x1="18" y1="12" x2="18" y2="16" />
      <line x1="22" y1="12" x2="22" y2="15" />
    </g>
  ),
  lock: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="11" width="14" height="10" rx="1" />
      <path d="M8 11V7a4 4 0 018 0v4" />
    </g>
  ),
  globe: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
    </g>
  ),
  alert: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 21h20L12 2z" />
      <line x1="12" y1="9" x2="12" y2="14" />
      <circle cx="12" cy="18" r="0.8" fill="currentColor" />
    </g>
  ),
  robot: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="8" width="16" height="12" rx="2" />
      <circle cx="9" cy="13" r="1.2" fill="currentColor" />
      <circle cx="15" cy="13" r="1.2" fill="currentColor" />
      <line x1="9" y1="17" x2="15" y2="17" />
      <line x1="12" y1="4" x2="12" y2="8" />
      <circle cx="12" cy="3" r="1" fill="currentColor" />
    </g>
  ),
  broadcast: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="2" fill="currentColor" />
      <path d="M7 7a7 7 0 000 10M17 7a7 7 0 010 10M4 4a11 11 0 000 16M20 4a11 11 0 010 16" />
    </g>
  ),
  satellite: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 5l4 4-2 2-4-4 2-2zM14 14l4 4-2 2-4-4 2-2z" />
      <line x1="9" y1="9" x2="14" y2="14" />
      <path d="M2 22c0-3 3-6 6-6M22 22c0-3-3-6-6-6" />
    </g>
  ),
  cube: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l9 5v10l-9 5-9-5V7l9-5z" />
      <path d="M3 7l9 5 9-5M12 12v10" />
    </g>
  ),
  hexagon: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l9 5v10l-9 5-9-5V7l9-5z" />
    </g>
  ),
  diamond: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l10 10-10 10L2 12 12 2z" />
    </g>
  ),
  triangle: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L22 21H2L12 2z" />
    </g>
  ),
  parallelogram: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 4h14l-4 16H1L5 4z" />
    </g>
  ),
  cylinder: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="8" ry="2.5" />
      <path d="M4 5v14c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5V5" />
    </g>
  ),
  lightning: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2L4 14h7l-2 8 9-12h-7l2-8z" />
    </g>
  ),
  "arrow-flow": (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </g>
  ),

  // ── Vendor brand icons (stylized representations, not actual logos) ──
  microsoft: (
    <g fill="currentColor">
      <rect x="3" y="3" width="8" height="8" />
      <rect x="13" y="3" width="8" height="8" />
      <rect x="3" y="13" width="8" height="8" />
      <rect x="13" y="13" width="8" height="8" />
    </g>
  ),
  azure: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 18a4 4 0 010-8 5 5 0 019.6-1.5A3.5 3.5 0 0117 18H6z" />
      <text x="12" y="14" textAnchor="middle" fontSize="6" fontWeight="700" fill="currentColor" stroke="none">A</text>
    </g>
  ),
  aws: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 14c2 2 6 3 10 3s8-1 10-3" />
      <path d="M5 11l3-6 4 8 3-6 4 4" />
      <text x="12" y="20" textAnchor="middle" fontSize="4" fontWeight="700" fill="currentColor" stroke="none">AWS</text>
    </g>
  ),
  gcp: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a10 10 0 00-8.6 15l1.6-3A7 7 0 0112 5a7 7 0 016 3.4L21 7A10 10 0 0012 2z" />
      <path d="M21 8l-3 4 3 4-5-1-3 4-1-5-5-1 4-3-1-5 5 1 3-4 1 5z" fill="currentColor" stroke="none" />
    </g>
  ),
  splunk: (
    <g fill="currentColor" stroke="none">
      <rect x="3" y="10" width="3" height="4" rx="0.5" />
      <rect x="8" y="8" width="3" height="8" rx="0.5" />
      <rect x="13" y="5" width="3" height="14" rx="0.5" />
      <rect x="18" y="9" width="3" height="6" rx="0.5" />
    </g>
  ),
  qradar: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      <line x1="12" y1="3" x2="12" y2="7" />
      <line x1="12" y1="17" x2="12" y2="21" />
      <line x1="3" y1="12" x2="7" y2="12" />
      <line x1="17" y1="12" x2="21" y2="12" />
    </g>
  ),
  sentinel: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" />
      <path d="M8 11l4 4 4-4" />
      <line x1="12" y1="5" x2="12" y2="14" />
    </g>
  ),
  paloalto: (
    <g fill="currentColor" stroke="none">
      <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 3l6 3v8l-6 3-6-3V8l6-3z" />
      <text x="12" y="15" textAnchor="middle" fontSize="5" fontWeight="700" fill="currentColor">PA</text>
    </g>
  ),
  cisco: (
    <g fill="currentColor" stroke="none">
      <rect x="2" y="10" width="3" height="4" />
      <rect x="6.5" y="7" width="3" height="10" />
      <rect x="11" y="4" width="3" height="16" />
      <rect x="15.5" y="7" width="3" height="10" />
      <rect x="20" y="10" width="3" height="4" />
      <text x="12" y="23" textAnchor="middle" fontSize="3.5" fontWeight="700">CISCO</text>
    </g>
  ),
  checkpoint: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 6h20v12H2z" />
      <line x1="2" y1="10" x2="22" y2="10" />
      <line x1="2" y1="14" x2="22" y2="14" />
      <line x1="7" y1="6" x2="7" y2="10" />
      <line x1="17" y1="6" x2="17" y2="10" />
      <line x1="12" y1="10" x2="12" y2="14" />
      <line x1="7" y1="14" x2="7" y2="18" />
      <line x1="17" y1="14" x2="17" y2="18" />
    </g>
  ),
  elk: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="6" r="3" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="18" r="3" />
      <line x1="9" y1="6" x2="15" y2="6" />
      <line x1="6" y1="9" x2="6" y2="15" />
      <line x1="18" y1="9" x2="18" y2="15" />
      <line x1="9" y1="18" x2="15" y2="18" />
      <line x1="9" y1="9" x2="15" y2="15" />
      <line x1="15" y1="9" x2="9" y2="15" />
    </g>
  ),
  crowdstrike: (
    <g fill="currentColor" stroke="none">
      <path d="M12 2L4 20l4-2 4-8 4 8 4 2L12 2z" />
    </g>
  ),
  fortinet: (
    <g fill="currentColor" stroke="none">
      <rect x="2" y="6" width="20" height="3" />
      <rect x="2" y="11" width="6" height="3" />
      <rect x="11" y="11" width="6" height="3" />
      <rect x="2" y="16" width="6" height="3" />
      <rect x="11" y="16" width="6" height="3" />
      <rect x="20" y="11" width="2" height="3" />
      <rect x="20" y="16" width="2" height="3" />
    </g>
  ),

  // ── Azure architecture service icons ──────────────────────────
  // All use the Azure blue (#0078D4) style with service-specific symbols
  "azure-monitor": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="14" rx="1" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <circle cx="6" cy="6.5" r="0.5" fill="currentColor" />
      <circle cx="8" cy="6.5" r="0.5" fill="currentColor" />
      <polyline points="6,14 9,11 12,13 16,9 19,12" />
      <line x1="9" y1="20" x2="15" y2="20" />
      <line x1="12" y1="18" x2="12" y2="20" />
    </g>
  ),
  "azure-log-analytics": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="1" />
      <line x1="3" y1="8" x2="21" y2="8" />
      <rect x="6" y="11" width="3" height="7" fill="currentColor" stroke="none" />
      <rect x="11" y="13" width="3" height="5" fill="currentColor" stroke="none" />
      <rect x="16" y="10" width="3" height="8" fill="currentColor" stroke="none" />
    </g>
  ),
  "azure-data-collection": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="8" ry="2.5" />
      <path d="M4 5v14c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5V5" />
      <path d="M4 12c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5" />
    </g>
  ),
  "azure-sentinel": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" />
      <path d="M8 12c2-2 6-2 8 0" />
      <circle cx="12" cy="14" r="1.5" fill="currentColor" />
    </g>
  ),
  "azure-firewall": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="0.5" />
      <line x1="2" y1="9" x2="22" y2="9" />
      <line x1="2" y1="13" x2="22" y2="13" />
      <line x1="6" y1="5" x2="6" y2="9" />
      <line x1="14" y1="5" x2="14" y2="9" />
      <line x1="10" y1="9" x2="10" y2="13" />
      <line x1="18" y1="9" x2="18" y2="13" />
      <line x1="6" y1="13" x2="6" y2="19" />
      <line x1="14" y1="13" x2="14" y2="19" />
      <text x="12" y="22" textAnchor="middle" fontSize="3" fill="currentColor" stroke="none">FW</text>
    </g>
  ),
  "azure-vpn-gateway": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="9" width="18" height="9" rx="1" />
      <path d="M8 9V6a4 4 0 018 0v3" />
      <circle cx="12" cy="13.5" r="1.5" fill="currentColor" />
      <line x1="12" y1="15" x2="12" y2="18" />
    </g>
  ),
  "azure-expressroute": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
    </g>
  ),
  "azure-load-balancer": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="3" width="6" height="4" rx="0.5" />
      <rect x="2" y="17" width="6" height="4" rx="0.5" />
      <rect x="9" y="17" width="6" height="4" rx="0.5" />
      <rect x="16" y="17" width="6" height="4" rx="0.5" />
      <line x1="12" y1="7" x2="5" y2="17" />
      <line x1="12" y1="7" x2="12" y2="17" />
      <line x1="12" y1="7" x2="19" y2="17" />
      <path d="M3 10l3-3 3 3" />
    </g>
  ),
  "azure-app-gateway": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12h6l-3-3M2 12l3 3M22 12h-6l3-3M22 12l-3 3" />
      <rect x="9" y="9" width="6" height="6" rx="0.5" />
    </g>
  ),
  "azure-key-vault": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="9" width="18" height="12" rx="1" />
      <path d="M7 9V6a5 5 0 0110 0v3" />
      <circle cx="12" cy="15" r="2" />
      <line x1="12" y1="17" x2="12" y2="19" />
    </g>
  ),
  "azure-storage": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <circle cx="6" cy="7.5" r="0.5" fill="currentColor" />
      <rect x="6" y="13" width="4" height="4" fill="currentColor" stroke="none" />
    </g>
  ),
  "azure-sql": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="8" ry="2.5" />
      <path d="M4 5v6c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5V5" />
      <path d="M4 11v6c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5v-6" />
      <text x="12" y="15" textAnchor="middle" fontSize="4" fill="currentColor" stroke="none">SQL</text>
    </g>
  ),
  "azure-cosmos-db": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="9" ry="4" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </g>
  ),
  "azure-event-hub": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="3" y1="14" x2="21" y2="14" />
      <circle cx="7" cy="7.5" r="0.6" fill="currentColor" />
      <circle cx="7" cy="12" r="0.6" fill="currentColor" />
      <circle cx="7" cy="16.5" r="0.6" fill="currentColor" />
      <line x1="10" y1="7.5" x2="18" y2="7.5" />
      <line x1="10" y1="12" x2="18" y2="12" />
      <line x1="10" y1="16.5" x2="18" y2="16.5" />
    </g>
  ),
  "azure-service-bus": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="8" width="18" height="8" rx="1" />
      <circle cx="7" cy="12" r="1.5" />
      <line x1="11" y1="12" x2="17" y2="12" />
      <polyline points="14,9 17,12 14,15" />
    </g>
  ),
  "azure-api-management": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="10" rx="2" />
      <text x="12" y="14" textAnchor="middle" fontSize="5" fontWeight="700" fill="currentColor" stroke="none">API</text>
    </g>
  ),
  "azure-functions": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2L4 14h7l-2 8 9-12h-7l2-8z" fill="currentColor" />
    </g>
  ),
  "azure-app-service": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="1" />
      <line x1="2" y1="8" x2="22" y2="8" />
      <circle cx="4.5" cy="6" r="0.5" fill="currentColor" />
      <circle cx="6.5" cy="6" r="0.5" fill="currentColor" />
      <path d="M6 14l3-3 3 2 4-4 3 3" />
    </g>
  ),
  "azure-vm": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="6" rx="1" />
      <rect x="3" y="14" width="18" height="6" rx="1" />
      <circle cx="6" cy="7" r="0.6" fill="currentColor" />
      <circle cx="6" cy="17" r="0.6" fill="currentColor" />
      <line x1="9" y1="7" x2="18" y2="7" />
      <line x1="9" y1="17" x2="18" y2="17" />
    </g>
  ),
  "azure-ad": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="8" height="8" fill="currentColor" stroke="none" />
      <rect x="13" y="4" width="8" height="8" fill="currentColor" stroke="none" />
      <rect x="3" y="14" width="8" height="8" fill="currentColor" stroke="none" />
      <rect x="13" y="14" width="8" height="8" fill="currentColor" stroke="none" />
    </g>
  ),
  "azure-defender": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" />
      <polyline points="9,11 11,13 15,9" />
    </g>
  ),
  "azure-policy": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="3" width="16" height="18" rx="1" />
      <line x1="8" y1="8" x2="16" y2="8" />
      <line x1="8" y1="12" x2="16" y2="12" />
      <line x1="8" y1="16" x2="13" y2="16" />
      <circle cx="17" cy="17" r="2.5" fill="currentColor" stroke="none" />
    </g>
  ),
  "azure-logic-apps": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 4h6v6H5z" />
      <path d="M13 14h6v6h-6z" />
      <path d="M8 10v4a2 2 0 002 2h3" />
    </g>
  ),
  "azure-automation": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
    </g>
  ),
  "azure-front-door": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h18M12 3v18M5 5l14 14M19 5L5 19" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
    </g>
  ),
  "azure-ddos": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 21h20L12 2z" />
      <line x1="12" y1="9" x2="12" y2="14" />
      <circle cx="12" cy="18" r="0.8" fill="currentColor" />
    </g>
  ),
  "azure-bastion": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="8" width="18" height="12" rx="1" />
      <path d="M3 8l9-5 9 5" />
      <rect x="10" y="12" width="4" height="8" fill="currentColor" stroke="none" />
    </g>
  ),
  "azure-nsg": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <line x1="3" y1="13" x2="21" y2="13" />
      <line x1="3" y1="17" x2="21" y2="17" />
      <circle cx="6" cy="7" r="0.5" fill="currentColor" />
      <circle cx="6" cy="11" r="0.5" fill="currentColor" />
      <circle cx="6" cy="15" r="0.5" fill="currentColor" />
    </g>
  ),
  "azure-udr": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h12M15 12l-3-3M15 12l-3 3" />
      <rect x="17" y="9" width="4" height="6" rx="0.5" />
      <text x="19" y="13" textAnchor="middle" fontSize="3" fill="currentColor" stroke="none">R</text>
    </g>
  ),
  "azure-vnet": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12,2 22,12 12,22 2,12" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <line x1="12" y1="2" x2="12" y2="22" />
    </g>
  ),
  "azure-subnet": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="1" strokeDasharray="3,2" />
      <circle cx="7" cy="10" r="1.5" />
      <circle cx="17" cy="10" r="1.5" />
      <circle cx="12" cy="15" r="1.5" />
      <line x1="7" y1="10" x2="17" y2="10" />
      <line x1="7" y1="10" x2="12" y2="15" />
      <line x1="17" y1="10" x2="12" y2="15" />
    </g>
  ),
  "azure-peering": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="12" r="3" />
      <line x1="9" y1="12" x2="15" y2="12" />
      <polyline points="12,9 15,12 12,15" />
      <polyline points="12,9 9,12 12,15" />
    </g>
  ),
  "azure-data-factory": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="1" />
      <path d="M3 9h18M9 3v18" />
      <circle cx="6" cy="6" r="0.8" fill="currentColor" />
      <circle cx="6" cy="15" r="0.8" fill="currentColor" />
      <circle cx="15" cy="6" r="0.8" fill="currentColor" />
      <circle cx="15" cy="15" r="0.8" fill="currentColor" />
    </g>
  ),
  "azure-synapse": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="8" ry="2.5" />
      <path d="M4 5v14c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5V5" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="12" y1="5" x2="12" y2="19" strokeDasharray="2,1" />
    </g>
  ),
  "azure-stream-analytics": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8c3-2 6-2 9 0s6 2 9 0" />
      <path d="M3 13c3-2 6-2 9 0s6 2 9 0" />
      <path d="M3 18c3-2 6-2 9 0s6 2 9 0" />
    </g>
  ),
  "azure-event-grid": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="6" height="6" rx="0.5" />
      <rect x="15" y="3" width="6" height="6" rx="0.5" />
      <rect x="3" y="15" width="6" height="6" rx="0.5" />
      <rect x="15" y="15" width="6" height="6" rx="0.5" />
      <line x1="9" y1="6" x2="15" y2="6" />
      <line x1="6" y1="9" x2="6" y2="15" />
      <line x1="18" y1="9" x2="18" y2="15" />
      <line x1="9" y1="18" x2="15" y2="18" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </g>
  ),
  "azure-container-instances": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l9 5v10l-9 5-9-5V7l9-5z" />
      <rect x="9" y="10" width="6" height="6" fill="currentColor" stroke="none" />
    </g>
  ),
  "azure-aks": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l9 5v10l-9 5-9-5V7l9-5z" />
      <path d="M12 7v10M7 10l10 4M17 10L7 14" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </g>
  ),
  "azure-arc": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 0118 0" />
      <path d="M21 12a9 9 0 01-18 0" strokeDasharray="2,2" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
    </g>
  ),
  "azure-backup": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a4 4 0 00-4 4v3H6v12h12V10h-2V7a4 4 0 00-4-4z" />
      <rect x="10" y="14" width="4" height="4" fill="currentColor" stroke="none" />
    </g>
  ),
  "azure-site-recovery": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 21h20L12 2z" />
      <path d="M12 8v6" />
      <circle cx="12" cy="17" r="0.8" fill="currentColor" />
    </g>
  ),
  "azure-cache-redis": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="8" ry="2.5" />
      <path d="M4 5v14c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5V5" />
      <path d="M4 12c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5" />
    </g>
  ),
  "azure-cdn": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
    </g>
  ),
  "azure-dns": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <text x="12" y="14" textAnchor="middle" fontSize="6" fontWeight="700" fill="currentColor" stroke="none">DNS</text>
    </g>
  ),
  "azure-advisor": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
    </g>
  ),
  "azure-cost-management": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <text x="12" y="15" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor" stroke="none">$</text>
    </g>
  ),
  "azure-monitor-metrics": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="21" x2="21" y2="21" />
      <rect x="5" y="13" width="3" height="6" fill="currentColor" stroke="none" />
      <rect x="11" y="9" width="3" height="10" fill="currentColor" stroke="none" />
      <rect x="17" y="5" width="3" height="14" fill="currentColor" stroke="none" />
    </g>
  ),
  "azure-workbook": (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2h8l4 4v16H6V2z" />
      <polyline points="14 2 14 6 18 6" />
      <line x1="9" y1="12" x2="15" y2="12" />
      <line x1="9" y1="16" x2="15" y2="16" />
    </g>
  ),
};

export function ShapeIcon({ name, size = 24, color = "#1F2937", className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      style={{ color, display: "block" }}
      aria-hidden
    >
      {PATHS[name] ?? PATHS.server}
    </svg>
  );
}

export default ShapeIcon;

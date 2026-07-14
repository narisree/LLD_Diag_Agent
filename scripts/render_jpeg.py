#!/usr/bin/env python3
"""
Render a DiagramSpec JSON to a high-resolution JPEG / PNG.
Pure-Python rendering using Pillow so output matches the on-screen Visio-classic
look (light fills, dark strokes, rounded rects, arrows, grid background, title).

Usage:
    python3 render_jpeg.py <input.json> <output.jpg> [--scale 2.0] [--format jpeg|png]
"""

import argparse
import json
import math
import sys
import os
from typing import Dict, List, Tuple, Optional

from PIL import Image, ImageDraw, ImageFont

# ─── Palette ─────────────────────────────────────────────────────────────
PALETTE = {
    "blue_fill":   (214, 229, 244),
    "blue_stroke": (47, 85, 151),
    "gray_fill":   (231, 230, 230),
    "gray_stroke": (89, 89, 89),
    "green_fill":  (226, 239, 218),
    "green_stroke":(84, 130, 53),
    "orange_fill": (252, 228, 214),
    "orange_stroke":(198, 89, 17),
    "red_fill":    (251, 229, 225),
    "red_stroke":  (192, 0, 0),
    "purple_fill": (230, 218, 240),
    "purple_stroke":(112, 48, 160),
    "teal_fill":   (217, 240, 238),
    "teal_stroke": (31, 138, 138),
    "yellow_fill": (255, 242, 204),
    "yellow_stroke":(191, 144, 0),
    "text":        (31, 41, 55),
    "subtext":     (89, 89, 89),
    "white":       (255, 255, 255),
    "edge":        (64, 64, 64),
    "bg":          (250, 250, 250),
    "grid":        (207, 207, 207),
    "title_bar":   (47, 85, 151),
}

# ─── Shape defs (mirrors src/lib/diagram/shapes.ts) ─────────────────────
SHAPES: Dict[str, Dict] = {}

def _init_shapes():
    raw = [
        # generic
        ("generic.server",       "rect",          "blue",   "server",      ["server","host","vm","machine","node","windows server","linux server"]),
        ("generic.server-rack",  "rect",          "gray",   "server-rack", ["rack","server rack","blade","chassis"]),
        ("generic.database",     "cylinder",      "green",  "database",    ["database","db","sql","datastore","storage","postgres","mysql","mongo"]),
        ("generic.cloud",        "cloud",         "gray",   "cloud",       ["cloud","internet","external","web","saas"]),
        ("generic.user",         "circle",        "yellow", "user",        ["user","client","person","admin","analyst","operator"]),
        ("generic.users",        "circle",        "yellow", "users",       ["users","group","team","soc team"]),
        ("generic.process",      "rect",          "purple", "gear",        ["process","service","application","app","worker"]),
        ("generic.decision",     "diamond",       "orange", "decision",    ["decision","branch","if","condition","gateway"]),
        ("generic.document",     "parallelogram", "gray",   "document",    ["document","report","file","log"]),
        ("generic.queue",        "hexagon",       "teal",   "queue",       ["queue","buffer","message","kafka","mq","bus"]),
        ("generic.api",          "rect",          "purple", "api",         ["api","endpoint","rest","graphql","interface"]),
        ("generic.firewall",     "rect",          "red",    "firewall",    ["firewall","waf","gateway","filter","edge firewall"]),
        ("generic.globe",        "cloud",         "gray",   "globe",       ["internet","wan","outside","worldwide"]),
        ("generic.vpn",          "shield",        "purple", "vpn",         ["vpn","ipsec","tunnel","gateway","expressroute"]),
        # security
        ("security.siem",        "rect",          "blue",   "shield-check", ["siem","security information","event management","sentinel","splunk","qradar","arcsight","log analytics"]),
        ("security.soar",        "rect",          "purple", "robot",       ["soar","playbook","automation","response","orchestration","resilient"]),
        ("security.edr",         "shield",        "green",  "shield-check", ["edr","endpoint","carbon black","crowdstrike","defender","falcon"]),
        ("security.ids",         "shield",        "red",    "magnifier",   ["ids","ips","intrusion","snort","suricata","detection"]),
        ("security.collector",   "rect",          "teal",   "server",      ["collector","forwarder","agent","filebeat","winlogbeat","logstash","fluentd","syslog","ama","azure monitor agent"]),
        ("security.threat_intel","cloud",         "orange", "globe",       ["threat","intelligence","ti","ioc","feed","stix","taxii"]),
        ("security.dlp",         "shield",        "yellow", "lock",        ["dlp","data loss","prevention"]),
        ("security.auth",        "circle",        "blue",   "key",         ["auth","iam","sso","okta","ad","ldap","active directory","authentication"]),
        ("security.analyst",     "circle",        "yellow", "user",        ["analyst","soc","operator","reviewer"]),
        ("security.dashboard",   "rect",          "purple", "bar-chart",   ["dashboard","console","ui","portal","grafana","log analytics workspace","workspace"]),
        ("security.alert",       "triangle",      "red",    "alert",       ["alert","incident","ticket","notification"]),
        ("security.vuln_scan",   "shield",        "orange", "magnifier",   ["nessus","qualys","vulnerability","scanner"]),
        ("security.data_endpoint","cylinder",     "blue",   "cylinder",    ["data collection","dce","endpoint","regional","ingestion"]),
        # network
        ("network.router",       "circle",        "blue",   "router",      ["router","gateway","l3"]),
        ("network.switch",       "rect",          "green",  "switch",      ["switch","l2","hub","network device"]),
        ("network.load_balancer","diamond",       "teal",   "load-balancer",["load balancer","lb","f5","haproxy"]),
        ("network.vpn",          "shield",        "purple", "vpn",         ["vpn","ipsec","tunnel","gateway","expressroute"]),
        ("network.wireless",     "circle",        "yellow", "wireless",    ["ap","wireless","wifi"]),
        ("network.subnet",       "rect",          "gray",   "hexagon",     ["subnet","vlan","segment","cidr","network","zone"]),
        ("network.internet",     "cloud",         "gray",   "globe",       ["internet","wan","outside"]),
        ("network.proxy",        "rect",          "teal",   "arrow-flow",  ["proxy","reverse proxy","squid"]),
        ("network.firewall",     "rect",          "red",    "firewall",    ["firewall","network firewall","fortinet","fortigate","edge firewall"]),
        # vendor
        ("vendor.splunk",        "rect",          "green",  "splunk",      ["splunk"]),
        ("vendor.qradar",        "rect",          "blue",   "qradar",      ["qradar","ibm qradar"]),
        ("vendor.sentinel",      "rect",          "blue",   "sentinel",    ["sentinel","microsoft sentinel","azure sentinel"]),
        ("vendor.paloalto",      "rect",          "orange", "paloalto",    ["palo alto","palo","pan-os","palo alto firewall"]),
        ("vendor.cisco",         "circle",        "blue",   "cisco",       ["cisco","asa","cisco asa"]),
        ("vendor.checkpoint",    "rect",          "orange", "checkpoint",  ["check point","checkpoint","check point firewall"]),
        ("vendor.fortinet",      "rect",          "red",    "fortinet",    ["fortinet","fortigate","forti"]),
        ("vendor.aws",           "cloud",         "orange", "aws",         ["aws","amazon","ec2","s3","cloudwatch"]),
        ("vendor.azure",         "cloud",         "blue",   "azure",       ["azure","microsoft cloud","azure cloud"]),
        ("vendor.gcp",           "cloud",         "gray",   "gcp",         ["gcp","google cloud","gcp cloud"]),
        ("vendor.elk",           "rect",          "yellow", "elk",         ["elk","elasticsearch","kibana","logstash","elastic"]),
        ("vendor.crowdstrike",   "shield",        "red",    "crowdstrike", ["crowdstrike","falcon"]),
        ("vendor.microsoft",     "rect",          "blue",   "microsoft",   ["microsoft","windows","microsoft windows"]),
        # Azure architecture service icons
        ("azure.monitor",            "rect",      "blue", "azure-monitor",           ["azure monitor","monitor","ama","azure monitor agent"]),
        ("azure.log-analytics",      "rect",      "blue", "azure-log-analytics",     ["log analytics","log analytics workspace","workspace","law"]),
        ("azure.data-collection",    "cylinder",  "blue", "azure-data-collection",   ["data collection","dce","data collection endpoint","regional","ingestion"]),
        ("azure.sentinel",           "shield",    "blue", "azure-sentinel",          ["sentinel","microsoft sentinel","azure sentinel","siem","security information"]),
        ("azure.firewall",           "rect",      "blue", "azure-firewall",          ["azure firewall","azfw"]),
        ("azure.vpn-gateway",        "rect",      "blue", "azure-vpn-gateway",       ["vpn gateway","azure vpn","vpngw"]),
        ("azure.expressroute",       "circle",    "blue", "azure-expressroute",      ["expressroute","er","express route"]),
        ("azure.load-balancer",      "diamond",   "blue", "azure-load-balancer",     ["load balancer","lb","alb","ilb","azure lb"]),
        ("azure.app-gateway",        "rect",      "blue", "azure-app-gateway",       ["application gateway","app gateway","appgw","waf"]),
        ("azure.key-vault",          "rect",      "blue", "azure-key-vault",         ["key vault","secrets","certificates","keys"]),
        ("azure.storage",            "rect",      "blue", "azure-storage",           ["storage","storage account","blob","blob storage"]),
        ("azure.sql",                "cylinder",  "blue", "azure-sql",               ["sql","azure sql","sql database","sql server","mssql"]),
        ("azure.cosmos-db",          "circle",    "blue", "azure-cosmos-db",         ["cosmos","cosmos db","cosmosdb"]),
        ("azure.event-hub",          "rect",      "blue", "azure-event-hub",         ["event hub","eventhub","events"]),
        ("azure.service-bus",        "rect",      "blue", "azure-service-bus",       ["service bus","servicebus","sb","queue"]),
        ("azure.api-management",     "rect",      "blue", "azure-api-management",    ["api management","apim","api mgmt"]),
        ("azure.functions",          "rect",      "blue", "azure-functions",         ["functions","azure functions","serverless","lambda"]),
        ("azure.app-service",        "rect",      "blue", "azure-app-service",       ["app service","web app","webapp"]),
        ("azure.vm",                 "rect",      "blue", "azure-vm",                ["vm","virtual machine","azure vm","compute"]),
        ("azure.ad",                 "rect",      "blue", "azure-ad",                ["entra","entra id","azure ad","aad","active directory","identity"]),
        ("azure.defender",           "shield",    "blue", "azure-defender",          ["defender","microsoft defender","azure defender","cloud security"]),
        ("azure.policy",             "rect",      "blue", "azure-policy",            ["policy","azure policy","governance","compliance"]),
        ("azure.logic-apps",         "rect",      "blue", "azure-logic-apps",        ["logic apps","logic app","workflow","soar"]),
        ("azure.automation",         "circle",    "blue", "azure-automation",        ["automation","runbook","azure automation"]),
        ("azure.front-door",         "rect",      "blue", "azure-front-door",        ["front door","frontdoor","afd","cdn","waf"]),
        ("azure.ddos",               "triangle",  "blue", "azure-ddos",              ["ddos","ddos protection"]),
        ("azure.bastion",            "rect",      "blue", "azure-bastion",           ["bastion","azure bastion","jump box"]),
        ("azure.nsg",                "rect",      "blue", "azure-nsg",               ["nsg","network security group","security group"]),
        ("azure.udr",                "rect",      "blue", "azure-udr",               ["udr","route table","user defined route"]),
        ("azure.vnet",               "diamond",   "blue", "azure-vnet",              ["vnet","virtual network","azure vnet"]),
        ("azure.subnet",             "rect",      "blue", "azure-subnet",            ["subnet","azure subnet","cidr"]),
        ("azure.peering",            "circle",    "blue", "azure-peering",           ["peering","vnet peering"]),
        ("azure.data-factory",       "rect",      "blue", "azure-data-factory",      ["data factory","adf","etl","pipeline"]),
        ("azure.synapse",            "cylinder",  "blue", "azure-synapse",           ["synapse","synapse analytics","data warehouse","dw"]),
        ("azure.stream-analytics",   "rect",      "blue", "azure-stream-analytics",  ["stream analytics","streaming","asa"]),
        ("azure.event-grid",         "rect",      "blue", "azure-event-grid",        ["event grid","eventgrid","pub sub"]),
        ("azure.container-instances","rect",      "blue", "azure-container-instances",["container instances","aci","container"]),
        ("azure.aks",                "hexagon",   "blue", "azure-aks",               ["aks","kubernetes","k8s"]),
        ("azure.arc",                "circle",    "blue", "azure-arc",               ["arc","azure arc","hybrid"]),
        ("azure.backup",             "shield",    "blue", "azure-backup",            ["backup","azure backup"]),
        ("azure.site-recovery",      "triangle",  "blue", "azure-site-recovery",     ["site recovery","asr","dr","disaster recovery"]),
        ("azure.cache-redis",        "cylinder",  "blue", "azure-cache-redis",       ["redis","cache","azure cache for redis"]),
        ("azure.cdn",                "cloud",     "blue", "azure-cdn",               ["cdn","azure cdn","content delivery"]),
        ("azure.dns",                "circle",    "blue", "azure-dns",               ["dns","azure dns","domain","zone"]),
        ("azure.advisor",            "circle",    "blue", "azure-advisor",           ["advisor","azure advisor"]),
        ("azure.cost-management",    "circle",    "blue", "azure-cost-management",   ["cost management","billing","azure cost"]),
        ("azure.workbook",           "rect",      "blue", "azure-workbook",          ["workbook","azure workbook","dashboard","report"]),
    ]
    defaults = {
        "rect":          (130, 70),
        "cylinder":      (120, 80),
        "cloud":         (150, 80),
        "circle":        (90, 90),
        "diamond":       (120, 90),
        "hexagon":       (130, 70),
        "shield":        (110, 110),
        "triangle":      (110, 100),
        "parallelogram": (130, 70),
    }
    for sid, stype, color, icon, kw in raw:
        SHAPES[sid] = {
            "type": stype,
            "color": color,
            "icon": icon,
            "default_size": defaults.get(stype, (130, 70)),
            "keywords": kw,
        }

_init_shapes()

# ─── Font helpers ───────────────────────────────────────────────────────
def _find_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    candidates = [
        "/usr/share/fonts/truetype/chinese/NotoSansSC-Regular.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    if bold:
        candidates = [
            "/usr/share/fonts/truetype/chinese/NotoSansSC-Bold.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        ] + candidates
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                continue
    return ImageFont.load_default()

# ─── Drawing primitives ─────────────────────────────────────────────────
def _hex_to_rgb(h: str) -> Tuple[int, int, int]:
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c*2 for c in h)
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))

# ─── Brand color overrides for vendor and Azure shapes ────────────────
BRAND_COLORS = {
    "vendor.splunk":       {"fill": "#DDF3DC", "stroke": "#65A537"},
    "vendor.qradar":       {"fill": "#D6E5F4", "stroke": "#1F4D8C"},
    "vendor.sentinel":     {"fill": "#DCEEFA", "stroke": "#0078D4"},
    "vendor.paloalto":     {"fill": "#FCE4D6", "stroke": "#FA582C"},
    "vendor.cisco":        {"fill": "#D6E5F4", "stroke": "#1BA0D7"},
    "vendor.checkpoint":   {"fill": "#FCE4D6", "stroke": "#E36F1E"},
    "vendor.fortinet":     {"fill": "#FBE5E1", "stroke": "#DC1E34"},
    "vendor.aws":          {"fill": "#FCE4D6", "stroke": "#FF9900"},
    "vendor.azure":        {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "vendor.gcp":          {"fill": "#D6E5F4", "stroke": "#4285F4"},
    "vendor.elk":          {"fill": "#FFF2CC", "stroke": "#FEC514"},
    "vendor.crowdstrike":  {"fill": "#FBE5E1", "stroke": "#FC1D1D"},
    "vendor.microsoft":    {"fill": "#E0EFFA", "stroke": "#0078D4"},
    # Azure service icons — all use Azure blue
    "azure.monitor":           {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.log-analytics":     {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.data-collection":   {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.sentinel":          {"fill": "#DCEEFA", "stroke": "#0078D4"},
    "azure.firewall":          {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.vpn-gateway":       {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.expressroute":      {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.load-balancer":     {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.app-gateway":       {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.key-vault":         {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.storage":           {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.sql":               {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.cosmos-db":         {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.event-hub":         {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.service-bus":       {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.api-management":    {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.functions":         {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.app-service":       {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.vm":                {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.ad":                {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.defender":          {"fill": "#DCEEFA", "stroke": "#0078D4"},
    "azure.policy":            {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.logic-apps":        {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.automation":        {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.front-door":        {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.ddos":              {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.bastion":           {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.nsg":               {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.udr":               {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.vnet":              {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.subnet":            {"fill": "#F2F7FC", "stroke": "#0078D4"},
    "azure.peering":           {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.data-factory":      {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.synapse":           {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.stream-analytics":  {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.event-grid":        {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.container-instances":{"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.aks":               {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.arc":               {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.backup":            {"fill": "#DCEEFA", "stroke": "#0078D4"},
    "azure.site-recovery":     {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.cache-redis":       {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.cdn":               {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.dns":               {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.advisor":           {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.cost-management":   {"fill": "#E0EFFA", "stroke": "#0078D4"},
    "azure.workbook":          {"fill": "#E0EFFA", "stroke": "#0078D4"},
}


def _fill_stroke(node: Dict, shape_meta: Dict):
    # Brand overrides take precedence
    brand = BRAND_COLORS.get(node.get("shape_id", ""))
    if brand:
        fill = node.get("fill") or brand["fill"]
        stroke = node.get("stroke") or brand["stroke"]
    elif not node.get("fill"):
        fill = PALETTE[f"{shape_meta['color']}_fill"]
        stroke = PALETTE[f"{shape_meta['color']}_stroke"]
    else:
        fill = _hex_to_rgb(node["fill"])
        stroke = _hex_to_rgb(node["stroke"])
    if isinstance(fill, str):
        fill = _hex_to_rgb(fill)
    if isinstance(stroke, str):
        stroke = _hex_to_rgb(stroke)
    return fill, stroke

def draw_shape(draw: ImageDraw.ImageDraw, node: Dict, shape_meta: Dict, ox: float, oy: float, scale: float):
    x = node["x"] * scale + ox
    y = node["y"] * scale + oy
    w = node["width"] * scale
    h = node["height"] * scale
    stype = shape_meta["type"]
    fill, stroke = _fill_stroke(node, shape_meta)
    sw = max(1.2, 1.6 * scale)

    if stype == "rect":
        draw.rounded_rectangle([x, y, x + w, y + h], radius=6 * scale, fill=fill, outline=stroke, width=int(sw))
    elif stype == "circle":
        draw.ellipse([x, y, x + w, y + h], fill=fill, outline=stroke, width=int(sw))
    elif stype == "diamond":
        pts = [(x + w/2, y), (x + w, y + h/2), (x + w/2, y + h), (x, y + h/2)]
        draw.polygon(pts, fill=fill, outline=stroke, width=int(sw))
    elif stype == "hexagon":
        ix = w * 0.15
        pts = [(x + ix, y), (x + w - ix, y), (x + w, y + h/2), (x + w - ix, y + h), (x + ix, y + h), (x, y + h/2)]
        draw.polygon(pts, fill=fill, outline=stroke, width=int(sw))
    elif stype == "triangle":
        pts = [(x + w/2, y), (x + w, y + h), (x, y + h)]
        draw.polygon(pts, fill=fill, outline=stroke, width=int(sw))
    elif stype == "parallelogram":
        sk = w * 0.18
        pts = [(x + sk, y), (x + w, y), (x + w - sk, y + h), (x, y + h)]
        draw.polygon(pts, fill=fill, outline=stroke, width=int(sw))
    elif stype == "shield":
        # Approx shield: rectangle with rounded top + pointed bottom
        path_pts = []
        path_pts.append((x + w/2, y))
        path_pts.append((x + w, y + h * 0.22))
        path_pts.append((x + w, y + h * 0.55))
        # bottom curve via quadratic approximation
        path_pts.append((x + w, y + h * 0.85))
        path_pts.append((x + w/2, y + h))
        path_pts.append((x, y + h * 0.85))
        path_pts.append((x, y + h * 0.55))
        path_pts.append((x, y + h * 0.22))
        draw.polygon(path_pts, fill=fill, outline=stroke, width=int(sw))
    elif stype == "cylinder":
        ry = 10 * scale
        draw.rectangle([x, y + ry, x + w, y + h - ry], fill=fill, outline=fill)
        draw.line([(x, y + ry), (x, y + h - ry)], fill=stroke, width=int(sw))
        draw.line([(x + w, y + ry), (x + w, y + h - ry)], fill=stroke, width=int(sw))
        # bottom arc
        draw.arc([x, y + h - 2 * ry, x + w, y + h], start=0, end=180, fill=stroke, width=int(sw))
        # top ellipse
        draw.ellipse([x, y, x + w, y + 2 * ry], fill=fill, outline=stroke, width=int(sw))
    elif stype == "cloud":
        # Approx cloud via overlapping ellipses
        cx, cy = x + w / 2, y + h / 2
        ellipses = [
            (x + w * 0.15, y + h * 0.30, x + w * 0.55, y + h * 0.85),
            (x + w * 0.40, y + h * 0.15, x + w * 0.80, y + h * 0.75),
            (x + w * 0.55, y + h * 0.30, x + w * 0.95, y + h * 0.85),
            (x + w * 0.25, y + h * 0.45, x + w * 0.85, y + h * 0.95),
        ]
        for e in ellipses:
            draw.ellipse(e, fill=fill, outline=fill)
        # outline by tracing top arc segments
        draw.arc([x + w * 0.05, y + h * 0.20, x + w * 0.55, y + h * 0.80], start=20, end=160, fill=stroke, width=int(sw))
        draw.arc([x + w * 0.35, y + h * 0.05, x + w * 0.80, y + h * 0.70], start=200, end=380, fill=stroke, width=int(sw))
        draw.arc([x + w * 0.55, y + h * 0.20, x + w * 1.00, y + h * 0.80], start=20, end=160, fill=stroke, width=int(sw))
        draw.arc([x + w * 0.20, y + h * 0.55, x + w * 0.85, y + h * 1.05], start=0, end=180, fill=stroke, width=int(sw))
    else:
        draw.rounded_rectangle([x, y, x + w, y + h], radius=6 * scale, fill=fill, outline=stroke, width=int(sw))

    # Icon + labels
    label = node.get("label", "")
    sub = node.get("sublabel", "")
    icon_name = shape_meta.get("icon", "")
    icon_size = min(28 * scale, h * 0.32, w * 0.22)

    # Draw vector icon (centered, above label)
    if icon_name and icon_size > 6:
        icon_x = x + w / 2 - icon_size / 2
        icon_y = y + h * 0.18
        _draw_icon(draw, icon_name, icon_x, icon_y, icon_size, stroke, scale)

    # Label
    font_label = _find_font(max(10, int(12 * scale)), bold=True)
    font_sub = _find_font(max(9, int(10 * scale)), bold=False)
    try:
        bbox = draw.textbbox((0, 0), label, font=font_label)
        tw = bbox[2] - bbox[0]; th = bbox[3] - bbox[1]
    except Exception:
        tw, th = len(label) * 7, 12
    ly = y + h * 0.70 if icon_name else y + h / 2 - (th / 2)
    draw.text((x + w / 2 - tw / 2, ly), label, fill=PALETTE["text"], font=font_label)
    if sub:
        try:
            bbox2 = draw.textbbox((0, 0), sub, font=font_sub)
            sw2 = bbox2[2] - bbox2[0]
        except Exception:
            sw2 = len(sub) * 6
        draw.text((x + w / 2 - sw2 / 2, ly + th + 2 * scale), sub, fill=PALETTE["subtext"], font=font_sub)


# ─── Vector icon drawing (mirrors ShapeIcon.tsx SVG paths) ────────────
def _draw_icon(draw: ImageDraw.ImageDraw, name: str, x: float, y: float, size: float, color: Tuple, scale: float):
    """Draw a simplified vector icon in a size×size box at (x, y)."""
    s = size
    sw = max(1.0, 1.6 * scale)
    # All icons drawn in a normalized 24x24 grid, scaled to `size`
    def px(rx, ry):
        return (x + rx * s / 24, y + ry * s / 24)

    if name == "server":
        # Two stacked rectangles
        draw.rounded_rectangle([px(3,4), px(21,10)], radius=1*scale, outline=color, width=int(sw))
        draw.rounded_rectangle([px(3,14), px(21,20)], radius=1*scale, outline=color, width=int(sw))
        draw.ellipse([px(5.4,6.4), px(6.6,7.6)], fill=color)
        draw.ellipse([px(5.4,16.4), px(6.6,17.6)], fill=color)
        draw.line([px(9,7), px(18,7)], fill=color, width=int(sw))
        draw.line([px(9,17), px(18,17)], fill=color, width=int(sw))
    elif name == "server-rack":
        draw.rectangle([px(4,2), px(20,22)], outline=color, width=int(sw))
        for ry in [7, 12, 17]:
            draw.line([px(4,ry), px(20,ry)], fill=color, width=int(sw))
    elif name == "database" or name == "cylinder":
        draw.ellipse([px(4,2.5), px(20,7.5)], outline=color, width=int(sw))
        draw.line([px(4,5), px(4,19)], fill=color, width=int(sw))
        draw.line([px(20,5), px(20,19)], fill=color, width=int(sw))
        draw.arc([px(4,16.5), px(20,21.5)], start=180, end=360, fill=color, width=int(sw))
        draw.arc([px(4,11), px(20,16)], start=180, end=360, fill=color, width=int(sw))
    elif name == "cloud":
        draw.ellipse([px(4,12), px(13,20)], fill=None, outline=color, width=int(sw))
        draw.ellipse([px(9,9), px(17,17)], fill=None, outline=color, width=int(sw))
        draw.ellipse([px(13,12), px(21,20)], fill=None, outline=color, width=int(sw))
        draw.arc([px(4,15), px(21,22)], start=0, end=180, fill=color, width=int(sw))
    elif name == "globe":
        draw.ellipse([px(3,3), px(21,21)], outline=color, width=int(sw))
        draw.line([px(3,12), px(21,12)], fill=color, width=int(sw))
        draw.arc([px(7,3), px(17,21)], start=270, end=90, fill=color, width=int(sw))
        draw.arc([px(7,3), px(17,21)], start=90, end=270, fill=color, width=int(sw))
    elif name == "firewall" or name == "checkpoint":
        draw.rectangle([px(2,5), px(22,19)], outline=color, width=int(sw))
        draw.line([px(2,10), px(22,10)], fill=color, width=int(sw))
        draw.line([px(2,14), px(22,14)], fill=color, width=int(sw))
        draw.line([px(7,5), px(7,10)], fill=color, width=int(sw))
        draw.line([px(17,5), px(17,10)], fill=color, width=int(sw))
        draw.line([px(12,10), px(12,14)], fill=color, width=int(sw))
        draw.line([px(7,14), px(7,19)], fill=color, width=int(sw))
        draw.line([px(17,14), px(17,19)], fill=color, width=int(sw))
    elif name == "shield" or name == "shield-check" or name == "vpn" or name == "sentinel" or name == "crowdstrike":
        # Shield outline
        pts = [px(12,2), px(20,5), px(20,12), px(20,16), px(12,21), px(4,16), px(4,12), px(4,5)]
        draw.polygon(pts, outline=color, width=int(sw))
        if name == "shield-check":
            # Check mark inside
            draw.line([px(8,12), px(11,15), px(16,9)], fill=color, width=int(sw))
        elif name == "vpn":
            # Lock inside
            draw.rectangle([px(8,11), px(16,17)], outline=color, width=int(sw))
            draw.arc([px(9,8), px(15,13)], start=180, end=360, fill=color, width=int(sw))
        elif name == "sentinel":
            # Arrow down inside
            draw.line([px(8,10), px(12,14), px(16,10)], fill=color, width=int(sw))
            draw.line([px(12,6), px(12,14)], fill=color, width=int(sw))
        elif name == "crowdstrike":
            # Triangle inside
            draw.polygon([px(12,8), px(15,16), px(9,16)], fill=color)
    elif name == "magnifier":
        draw.ellipse([px(4,4), px(18,18)], outline=color, width=int(sw))
        draw.line([px(16,16), px(21,21)], fill=color, width=int(sw))
    elif name == "user":
        draw.ellipse([px(8.5,4.5), px(15.5,11.5)], outline=color, width=int(sw))
        draw.arc([px(5,12), px(19,22)], start=180, end=360, fill=color, width=int(sw))
    elif name == "users":
        draw.ellipse([px(6,5), px(12,11)], outline=color, width=int(sw))
        draw.arc([px(3,11), px(15,21)], start=180, end=360, fill=color, width=int(sw))
        draw.ellipse([px(14.5,6), px(19.5,11)], outline=color, width=int(sw))
        draw.arc([px(12,11), px(22,21)], start=180, end=360, fill=color, width=int(sw))
    elif name == "lock":
        draw.rectangle([px(5,11), px(19,21)], outline=color, width=int(sw))
        draw.arc([px(8,7), px(16,14)], start=180, end=360, fill=color, width=int(sw))
    elif name == "key":
        draw.ellipse([px(3,8), px(11,16)], outline=color, width=int(sw))
        draw.line([px(11,12), px(22,12)], fill=color, width=int(sw))
        draw.line([px(18,12), px(18,16)], fill=color, width=int(sw))
        draw.line([px(22,12), px(22,15)], fill=color, width=int(sw))
    elif name == "bar-chart" or name == "chart":
        draw.line([px(3,21), px(21,21)], fill=color, width=int(sw))
        draw.rectangle([px(5,13), px(8,21)], outline=color, width=int(sw))
        draw.rectangle([px(11,9), px(14,21)], outline=color, width=int(sw))
        draw.rectangle([px(17,5), px(20,21)], outline=color, width=int(sw))
    elif name == "alert" or name == "triangle":
        pts = [px(12,2), px(22,21), px(2,21)]
        draw.polygon(pts, outline=color, width=int(sw))
        draw.line([px(12,9), px(12,14)], fill=color, width=int(sw))
        draw.ellipse([px(11.2,17), px(12.8,18.8)], fill=color)
    elif name == "robot":
        draw.rectangle([px(4,8), px(20,20)], outline=color, width=int(sw))
        draw.ellipse([px(7.8,12.2), px(10.2,14.6)], fill=color)
        draw.ellipse([px(13.8,12.2), px(16.2,14.6)], fill=color)
        draw.line([px(9,17), px(15,17)], fill=color, width=int(sw))
        draw.line([px(12,4), px(12,8)], fill=color, width=int(sw))
        draw.ellipse([px(11,2), px(13,4)], fill=color)
    elif name == "gear" or name == "process":
        draw.ellipse([px(9,9), px(15,15)], outline=color, width=int(sw))
        for ang in range(0, 360, 45):
            import math as m
            x1 = 12 + 4 * m.cos(m.radians(ang))
            y1 = 12 + 4 * m.sin(m.radians(ang))
            x2 = 12 + 6 * m.cos(m.radians(ang))
            y2 = 12 + 6 * m.sin(m.radians(ang))
            draw.line([px(x1,y1), px(x2,y2)], fill=color, width=int(sw))
    elif name == "router":
        draw.rectangle([px(2,10), px(22,18)], outline=color, width=int(sw))
        draw.ellipse([px(5,13), px(7,15)], fill=color)
        draw.ellipse([px(8,13), px(10,15)], fill=color)
        for rx in [5, 12, 19]:
            draw.line([px(rx,10), px(rx,6)], fill=color, width=int(sw))
    elif name == "switch":
        draw.rectangle([px(2,9), px(22,15)], outline=color, width=int(sw))
        for rx in [5, 9, 13, 17]:
            draw.line([px(rx,9), px(rx,5)], fill=color, width=int(sw))
            draw.line([px(rx,15), px(rx,19)], fill=color, width=int(sw))
    elif name == "load-balancer":
        draw.rectangle([px(9,3), px(15,7)], outline=color, width=int(sw))
        for cx in [5, 12, 19]:
            draw.rectangle([px(cx-3,17), px(cx+3,21)], outline=color, width=int(sw))
            draw.line([px(12,7), px(cx,17)], fill=color, width=int(sw))
    elif name == "wireless":
        draw.arc([px(5,7), px(19,21)], start=220, end=320, fill=color, width=int(sw))
        draw.arc([px(8,11), px(16,19)], start=220, end=320, fill=color, width=int(sw))
        draw.ellipse([px(10.5,16.5), px(13.5,19.5)], fill=color)
        draw.line([px(2,9), px(22,9)], fill=color, width=int(sw))
    elif name == "queue" or name == "hexagon":
        ix = 3.6
        pts = [px(ix,2), px(24-ix,2), px(24,12), px(24-ix,22), px(ix,22), px(0,12)]
        draw.polygon(pts, outline=color, width=int(sw))
    elif name == "decision" or name == "diamond":
        pts = [px(12,2), px(22,12), px(12,22), px(2,12)]
        draw.polygon(pts, outline=color, width=int(sw))
    elif name == "document":
        draw.polygon([px(6,2), px(14,2), px(18,6), px(18,22), px(6,22)], outline=color, width=int(sw))
        draw.line([px(14,2), px(14,6), px(18,6)], fill=color, width=int(sw))
        draw.line([px(9,12), px(15,12)], fill=color, width=int(sw))
        draw.line([px(9,16), px(15,16)], fill=color, width=int(sw))
    elif name == "api":
        draw.rounded_rectangle([px(2,7), px(22,17)], radius=2*scale, outline=color, width=int(sw))
        font = _find_font(max(6, int(6 * scale)), bold=True)
        draw.text((x + s/2 - 6, y + s/2 - 4), "API", fill=color, font=font)
    elif name == "arrow-flow":
        draw.line([px(3,12), px(19,12)], fill=color, width=int(sw))
        draw.polygon([px(13,6), px(19,12), px(13,18)], fill=color)
    # Vendor brand icons — simplified brand marks
    elif name == "microsoft":
        # 4-square window
        draw.rectangle([px(3,3), px(10.5,10.5)], fill=color)
        draw.rectangle([px(13.5,3), px(21,10.5)], fill=color)
        draw.rectangle([px(3,13.5), px(10.5,21)], fill=color)
        draw.rectangle([px(13.5,13.5), px(21,21)], fill=color)
    elif name == "azure":
        # Cloud with A
        draw.ellipse([px(4,12), px(13,20)], outline=color, width=int(sw))
        draw.ellipse([px(9,9), px(17,17)], outline=color, width=int(sw))
        draw.ellipse([px(13,12), px(21,20)], outline=color, width=int(sw))
        draw.arc([px(4,15), px(21,22)], start=0, end=180, fill=color, width=int(sw))
        font = _find_font(max(6, int(6 * scale)), bold=True)
        draw.text((x + s/2 - 3, y + s/2 - 4), "A", fill=color, font=font)
    elif name == "aws":
        # Cloud + AWS text
        draw.ellipse([px(4,9), px(13,17)], outline=color, width=int(sw))
        draw.ellipse([px(9,6), px(17,14)], outline=color, width=int(sw))
        draw.ellipse([px(13,9), px(21,17)], outline=color, width=int(sw))
        draw.arc([px(4,12), px(21,19)], start=0, end=180, fill=color, width=int(sw))
        font = _find_font(max(5, int(5 * scale)), bold=True)
        draw.text((x + s/2 - 7, y + s/2 + 4), "AWS", fill=color, font=font)
    elif name == "gcp":
        # Hexagon + star
        pts = [px(3,12), px(12,2), px(21,12), px(12,22)]
        draw.polygon(pts, outline=color, width=int(sw))
        draw.polygon([px(12,5), px(13.5,10), px(18,10), px(14.5,13), px(16,18), px(12,15), px(8,18), px(9.5,13), px(6,10), px(10.5,10)], fill=color)
    elif name == "splunk":
        # 4 bars (rising)
        draw.rectangle([px(3,10), px(6,14)], fill=color)
        draw.rectangle([px(8,8), px(11,16)], fill=color)
        draw.rectangle([px(13,5), px(16,19)], fill=color)
        draw.rectangle([px(18,9), px(21,15)], fill=color)
    elif name == "qradar":
        # Radar circles + cross
        for r in [9, 6, 3]:
            draw.ellipse([px(12-r,12-r), px(12+r,12+r)], outline=color, width=int(sw))
        draw.line([px(12,3), px(12,21)], fill=color, width=int(sw))
        draw.line([px(3,12), px(21,12)], fill=color, width=int(sw))
        draw.ellipse([px(11,11), px(13,13)], fill=color)
    elif name == "paloalto":
        # Hexagon + PA text
        pts = [px(2,12), px(12,2), px(22,12), px(12,22)]
        draw.polygon(pts, outline=color, width=int(sw))
        font = _find_font(max(5, int(5 * scale)), bold=True)
        draw.text((x + s/2 - 5, y + s/2 - 3), "PA", fill=color, font=font)
    elif name == "cisco":
        # 5 bars (Cisco bridge)
        for i, (cx, ht) in enumerate([(2,4), (6.5,7), (11,10), (15.5,7), (20,4)]):
            draw.rectangle([px(cx-1.5,12-ht/2), px(cx+1.5,12+ht/2)], fill=color)
        font = _find_font(max(3, int(3.5 * scale)), bold=True)
        draw.text((x + s/2 - 8, y + s - 4), "CISCO", fill=color, font=font)
    elif name == "fortinet":
        # Brick pattern
        draw.rectangle([px(2,6), px(22,9)], fill=color)
        draw.rectangle([px(2,11), px(8,14)], fill=color)
        draw.rectangle([px(11,11), px(17,14)], fill=color)
        draw.rectangle([px(20,11), px(22,14)], fill=color)
        draw.rectangle([px(2,16), px(8,19)], fill=color)
        draw.rectangle([px(11,16), px(17,19)], fill=color)
        draw.rectangle([px(20,16), px(22,19)], fill=color)
    elif name == "elk":
        # 4 connected circles
        for cx, cy in [(6,6), (18,6), (6,18), (18,18)]:
            draw.ellipse([px(cx-3,cy-3), px(cx+3,cy+3)], outline=color, width=int(sw))
        draw.line([px(9,6), px(15,6)], fill=color, width=int(sw))
        draw.line([px(6,9), px(6,15)], fill=color, width=int(sw))
        draw.line([px(18,9), px(18,15)], fill=color, width=int(sw))
        draw.line([px(9,18), px(15,18)], fill=color, width=int(sw))
        draw.line([px(9,9), px(15,15)], fill=color, width=int(sw))
        draw.line([px(15,9), px(9,15)], fill=color, width=int(sw))
    # ── Azure architecture service icons ──────────────────────
    elif name == "azure-monitor":
        draw.rounded_rectangle([px(3,4), px(21,18)], radius=1*scale, outline=color, width=int(sw))
        draw.line([px(3,9), px(21,9)], fill=color, width=int(sw))
        draw.line([px(6,14), px(9,11), px(12,13), px(16,9), px(19,12)], fill=color, width=int(sw))
        draw.line([px(9,20), px(15,20)], fill=color, width=int(sw))
        draw.line([px(12,18), px(12,20)], fill=color, width=int(sw))
    elif name == "azure-log-analytics":
        draw.rectangle([px(3,3), px(21,21)], outline=color, width=int(sw))
        draw.line([px(3,8), px(21,8)], fill=color, width=int(sw))
        draw.rectangle([px(6,11), px(9,18)], fill=color)
        draw.rectangle([px(11,13), px(14,18)], fill=color)
        draw.rectangle([px(16,10), px(19,18)], fill=color)
    elif name == "azure-data-collection":
        draw.ellipse([px(4,2.5), px(20,7.5)], outline=color, width=int(sw))
        draw.line([px(4,5), px(4,19)], fill=color, width=int(sw))
        draw.line([px(20,5), px(20,19)], fill=color, width=int(sw))
        draw.arc([px(4,16.5), px(20,21.5)], start=180, end=360, fill=color, width=int(sw))
        draw.arc([px(4,11), px(20,16)], start=180, end=360, fill=color, width=int(sw))
    elif name == "azure-sentinel":
        pts = [px(12,2), px(20,5), px(20,12), px(20,16), px(12,21), px(4,16), px(4,12), px(4,5)]
        draw.polygon(pts, outline=color, width=int(sw))
        draw.arc([px(7,10), px(17,16)], start=0, end=180, fill=color, width=int(sw))
        draw.ellipse([px(11,13), px(13,15)], fill=color)
    elif name == "azure-firewall":
        draw.rectangle([px(2,5), px(22,19)], outline=color, width=int(sw))
        for ry in [9, 13]:
            draw.line([px(2,ry), px(22,ry)], fill=color, width=int(sw))
        draw.line([px(6,5), px(6,9)], fill=color, width=int(sw))
        draw.line([px(14,5), px(14,9)], fill=color, width=int(sw))
        draw.line([px(10,9), px(10,13)], fill=color, width=int(sw))
        draw.line([px(18,9), px(18,13)], fill=color, width=int(sw))
        draw.line([px(6,13), px(6,19)], fill=color, width=int(sw))
        draw.line([px(14,13), px(14,19)], fill=color, width=int(sw))
    elif name == "azure-vpn-gateway":
        draw.rectangle([px(3,9), px(21,18)], outline=color, width=int(sw))
        draw.arc([px(7,5), px(17,13)], start=180, end=360, fill=color, width=int(sw))
        draw.ellipse([px(11,13), px(13,15)], fill=color)
        draw.line([px(12,15), px(12,18)], fill=color, width=int(sw))
    elif name == "azure-expressroute":
        draw.ellipse([px(3,3), px(21,21)], outline=color, width=int(sw))
        draw.line([px(3,12), px(21,12)], fill=color, width=int(sw))
        draw.ellipse([px(11,11), px(13,13)], fill=color)
    elif name == "azure-load-balancer":
        draw.rectangle([px(9,3), px(15,7)], outline=color, width=int(sw))
        for cx in [5, 12, 19]:
            draw.rectangle([px(cx-3,17), px(cx+3,21)], outline=color, width=int(sw))
            draw.line([px(12,7), px(cx,17)], fill=color, width=int(sw))
    elif name == "azure-app-gateway":
        draw.line([px(2,12), px(8,12)], fill=color, width=int(sw))
        draw.line([px(5,9), px(8,12), px(5,15)], fill=color, width=int(sw))
        draw.line([px(22,12), px(16,12)], fill=color, width=int(sw))
        draw.line([px(19,9), px(16,12), px(19,15)], fill=color, width=int(sw))
        draw.rectangle([px(9,9), px(15,15)], outline=color, width=int(sw))
    elif name == "azure-key-vault":
        draw.rectangle([px(3,9), px(21,21)], outline=color, width=int(sw))
        draw.arc([px(7,5), px(17,14)], start=180, end=360, fill=color, width=int(sw))
        draw.ellipse([px(10,13), px(14,17)], outline=color, width=int(sw))
        draw.line([px(12,17), px(12,19)], fill=color, width=int(sw))
    elif name == "azure-storage":
        draw.rectangle([px(3,5), px(21,19)], outline=color, width=int(sw))
        draw.line([px(3,10), px(21,10)], fill=color, width=int(sw))
        draw.rectangle([px(6,13), px(10,17)], fill=color)
    elif name == "azure-sql":
        draw.ellipse([px(4,2.5), px(20,7.5)], outline=color, width=int(sw))
        draw.line([px(4,5), px(4,19)], fill=color, width=int(sw))
        draw.line([px(20,5), px(20,19)], fill=color, width=int(sw))
        draw.arc([px(4,16.5), px(20,21.5)], start=180, end=360, fill=color, width=int(sw))
        font = _find_font(max(4, int(4 * scale)), bold=True)
        draw.text((x + s/2 - 5, y + s/2 - 2), "SQL", fill=color, font=font)
    elif name == "azure-cosmos-db":
        draw.ellipse([px(3,3), px(21,21)], outline=color, width=int(sw))
        draw.arc([px(3,9), px(21,15)], start=180, end=360, fill=color, width=int(sw))
        draw.arc([px(9,3), px(15,21)], start=270, end=90, fill=color, width=int(sw))
        draw.ellipse([px(11,11), px(13,13)], fill=color)
    elif name == "azure-event-hub" or name == "azure-service-bus":
        draw.rectangle([px(3,5), px(21,19)], outline=color, width=int(sw))
        for ry in [10, 14]:
            draw.line([px(3,ry), px(21,ry)], fill=color, width=int(sw))
        for cy in [7.5, 12, 16.5]:
            draw.ellipse([px(6.4,cy-0.6), px(7.6,cy+0.6)], fill=color)
            draw.line([px(10,cy), px(18,cy)], fill=color, width=int(sw))
    elif name == "azure-api-management":
        draw.rounded_rectangle([px(2,7), px(22,17)], radius=2*scale, outline=color, width=int(sw))
        font = _find_font(max(5, int(5 * scale)), bold=True)
        draw.text((x + s/2 - 6, y + s/2 - 4), "API", fill=color, font=font)
    elif name == "azure-functions":
        draw.polygon([px(13,2), px(4,14), px(11,14), px(9,22), px(18,10), px(11,10), px(13,2)], fill=color)
    elif name == "azure-app-service":
        draw.rectangle([px(2,4), px(22,20)], outline=color, width=int(sw))
        draw.line([px(2,8), px(22,8)], fill=color, width=int(sw))
        draw.line([px(6,14), px(9,11), px(12,13), px(16,9), px(19,12)], fill=color, width=int(sw))
    elif name == "azure-vm":
        draw.rounded_rectangle([px(3,4), px(21,10)], radius=1*scale, outline=color, width=int(sw))
        draw.rounded_rectangle([px(3,14), px(21,20)], radius=1*scale, outline=color, width=int(sw))
        draw.ellipse([px(5.4,6.4), px(6.6,7.6)], fill=color)
        draw.ellipse([px(5.4,16.4), px(6.6,17.6)], fill=color)
        draw.line([px(9,7), px(18,7)], fill=color, width=int(sw))
        draw.line([px(9,17), px(18,17)], fill=color, width=int(sw))
    elif name == "azure-ad" or name == "azure-advisor":
        if name == "azure-ad":
            draw.rectangle([px(3,4), px(10,11)], fill=color)
            draw.rectangle([px(13,4), px(20,11)], fill=color)
            draw.rectangle([px(3,14), px(10,21)], fill=color)
            draw.rectangle([px(13,14), px(20,21)], fill=color)
        else:
            draw.ellipse([px(9,9), px(15,15)], outline=color, width=int(sw))
            for ang_deg in range(0, 360, 45):
                import math as m2
                x1 = 12 + 4 * m2.cos(m2.radians(ang_deg))
                y1 = 12 + 4 * m2.sin(m2.radians(ang_deg))
                x2 = 12 + 6 * m2.cos(m2.radians(ang_deg))
                y2 = 12 + 6 * m2.sin(m2.radians(ang_deg))
                draw.line([px(x1,y1), px(x2,y2)], fill=color, width=int(sw))
    elif name == "azure-defender":
        pts = [px(12,2), px(20,5), px(20,12), px(20,16), px(12,21), px(4,16), px(4,12), px(4,5)]
        draw.polygon(pts, outline=color, width=int(sw))
        draw.line([px(8,12), px(11,15), px(16,9)], fill=color, width=int(sw))
    elif name == "azure-policy":
        draw.rectangle([px(4,3), px(20,21)], outline=color, width=int(sw))
        draw.line([px(8,8), px(16,8)], fill=color, width=int(sw))
        draw.line([px(8,12), px(16,12)], fill=color, width=int(sw))
        draw.ellipse([px(15,15), px(20,20)], fill=color)
    elif name == "azure-logic-apps":
        draw.rectangle([px(5,4), px(11,10)], outline=color, width=int(sw))
        draw.rectangle([px(13,14), px(19,20)], outline=color, width=int(sw))
        draw.line([px(8,10), px(8,14), px(13,16)], fill=color, width=int(sw))
    elif name == "azure-automation":
        draw.ellipse([px(9,9), px(15,15)], outline=color, width=int(sw))
        for ang_deg in range(0, 360, 45):
            import math as m2
            x1 = 12 + 4 * m2.cos(m2.radians(ang_deg))
            y1 = 12 + 4 * m2.sin(m2.radians(ang_deg))
            x2 = 12 + 6 * m2.cos(m2.radians(ang_deg))
            y2 = 12 + 6 * m2.sin(m2.radians(ang_deg))
            draw.line([px(x1,y1), px(x2,y2)], fill=color, width=int(sw))
    elif name == "azure-front-door":
        draw.line([px(3,12), px(21,12)], fill=color, width=int(sw))
        draw.line([px(12,3), px(12,21)], fill=color, width=int(sw))
        draw.ellipse([px(10,10), px(14,14)], fill=color)
    elif name == "azure-ddos" or name == "azure-site-recovery":
        draw.polygon([px(12,2), px(22,21), px(2,21)], outline=color, width=int(sw))
        draw.line([px(12,9), px(12,14)], fill=color, width=int(sw))
        draw.ellipse([px(11,17), px(13,19)], fill=color)
    elif name == "azure-bastion":
        draw.rectangle([px(3,8), px(21,20)], outline=color, width=int(sw))
        draw.line([px(3,8), px(12,3), px(21,8)], fill=color, width=int(sw))
        draw.rectangle([px(10,12), px(14,20)], fill=color)
    elif name == "azure-nsg":
        draw.rectangle([px(3,5), px(21,19)], outline=color, width=int(sw))
        for ry in [9, 13, 17]:
            draw.line([px(3,ry), px(21,ry)], fill=color, width=int(sw))
        for cy in [7, 11, 15]:
            draw.ellipse([px(5.5,cy-0.5), px(6.5,cy+0.5)], fill=color)
    elif name == "azure-udr":
        draw.line([px(3,12), px(15,12)], fill=color, width=int(sw))
        draw.line([px(12,9), px(15,12), px(12,15)], fill=color, width=int(sw))
        draw.rectangle([px(17,9), px(21,15)], outline=color, width=int(sw))
    elif name == "azure-vnet":
        draw.polygon([px(12,2), px(22,12), px(12,22), px(2,12)], outline=color, width=int(sw))
        draw.line([px(2,12), px(22,12)], fill=color, width=int(sw))
        draw.line([px(12,2), px(12,22)], fill=color, width=int(sw))
    elif name == "azure-subnet":
        draw.rectangle([px(2,5), px(22,19)], outline=color, width=int(sw))
        # dashed border effect (skip — draw inner nodes)
        for cx, cy in [(7,10), (17,10), (12,15)]:
            draw.ellipse([px(cx-1.5,cy-1.5), px(cx+1.5,cy+1.5)], outline=color, width=int(sw))
        draw.line([px(7,10), px(17,10)], fill=color, width=int(sw))
        draw.line([px(7,10), px(12,15)], fill=color, width=int(sw))
        draw.line([px(17,10), px(12,15)], fill=color, width=int(sw))
    elif name == "azure-peering":
        draw.ellipse([px(3,9), px(9,15)], outline=color, width=int(sw))
        draw.ellipse([px(15,9), px(21,15)], outline=color, width=int(sw))
        draw.line([px(9,12), px(15,12)], fill=color, width=int(sw))
    elif name == "azure-data-factory":
        draw.rectangle([px(3,3), px(21,21)], outline=color, width=int(sw))
        draw.line([px(3,9), px(21,9)], fill=color, width=int(sw))
        draw.line([px(9,3), px(9,21)], fill=color, width=int(sw))
        for cx, cy in [(6,6), (6,15), (15,6), (15,15)]:
            draw.ellipse([px(cx-0.8,cy-0.8), px(cx+0.8,cy+0.8)], fill=color)
    elif name == "azure-synapse":
        draw.ellipse([px(4,2.5), px(20,7.5)], outline=color, width=int(sw))
        draw.line([px(4,5), px(4,19)], fill=color, width=int(sw))
        draw.line([px(20,5), px(20,19)], fill=color, width=int(sw))
        draw.arc([px(4,16.5), px(20,21.5)], start=180, end=360, fill=color, width=int(sw))
        draw.line([px(4,12), px(20,12)], fill=color, width=int(sw))
    elif name == "azure-stream-analytics":
        for ry in [8, 13, 18]:
            draw.arc([px(3,ry-2), px(21,ry+4)], start=200, end=340, fill=color, width=int(sw))
    elif name == "azure-event-grid":
        for cx, cy in [(6,6), (18,6), (6,18), (18,18)]:
            draw.rectangle([px(cx-3,cy-3), px(cx+3,cy+3)], outline=color, width=int(sw))
        draw.line([px(9,6), px(15,6)], fill=color, width=int(sw))
        draw.line([px(6,9), px(6,15)], fill=color, width=int(sw))
        draw.line([px(18,9), px(18,15)], fill=color, width=int(sw))
        draw.line([px(9,18), px(15,18)], fill=color, width=int(sw))
    elif name == "azure-container-instances" or name == "azure-aks":
        draw.polygon([px(12,2), px(21,7), px(21,17), px(12,22), px(3,17), px(3,7)], outline=color, width=int(sw))
        if name == "azure-aks":
            draw.line([px(12,7), px(12,17)], fill=color, width=int(sw))
            draw.line([px(7,10), px(17,14)], fill=color, width=int(sw))
            draw.line([px(17,10), px(7,14)], fill=color, width=int(sw))
            draw.ellipse([px(11,11), px(13,13)], fill=color)
        else:
            draw.rectangle([px(9,10), px(15,16)], fill=color)
    elif name == "azure-arc":
        draw.arc([px(3,3), px(21,21)], start=90, end=270, fill=color, width=int(sw))
        # dashed second half — approximate with dots
        for t in range(0, 180, 20):
            import math as m2
            ang = m2.radians(270 + t)
            cx = 12 + 9 * m2.cos(ang)
            cy = 12 + 9 * m2.sin(ang)
            draw.ellipse([px(cx-0.3,cy-0.3), px(cx+0.3,cy+0.3)], fill=color)
        draw.ellipse([px(10,10), px(14,14)], fill=color)
    elif name == "azure-backup":
        draw.rectangle([px(6,10), px(18,21)], outline=color, width=int(sw))
        draw.arc([px(7,5), px(17,13)], start=180, end=360, fill=color, width=int(sw))
        draw.rectangle([px(10,14), px(14,18)], fill=color)
    elif name == "azure-cache-redis":
        draw.ellipse([px(4,2.5), px(20,7.5)], outline=color, width=int(sw))
        draw.line([px(4,5), px(4,19)], fill=color, width=int(sw))
        draw.line([px(20,5), px(20,19)], fill=color, width=int(sw))
        draw.arc([px(4,16.5), px(20,21.5)], start=180, end=360, fill=color, width=int(sw))
        draw.arc([px(4,11), px(20,16)], start=180, end=360, fill=color, width=int(sw))
    elif name == "azure-cdn":
        draw.ellipse([px(3,3), px(21,21)], outline=color, width=int(sw))
        draw.line([px(3,12), px(21,12)], fill=color, width=int(sw))
    elif name == "azure-dns":
        draw.ellipse([px(3,3), px(21,21)], outline=color, width=int(sw))
        font = _find_font(max(5, int(5 * scale)), bold=True)
        draw.text((x + s/2 - 8, y + s/2 - 3), "DNS", fill=color, font=font)
    elif name == "azure-cost-management":
        draw.ellipse([px(3,3), px(21,21)], outline=color, width=int(sw))
        font = _find_font(max(8, int(8 * scale)), bold=True)
        draw.text((x + s/2 - 4, y + s/2 - 5), "$", fill=color, font=font)
    elif name == "azure-workbook":
        draw.polygon([px(6,2), px(14,2), px(18,6), px(18,22), px(6,22)], outline=color, width=int(sw))
        draw.line([px(14,2), px(14,6), px(18,6)], fill=color, width=int(sw))
        draw.line([px(9,12), px(15,12)], fill=color, width=int(sw))
        draw.line([px(9,16), px(15,16)], fill=color, width=int(sw))
    else:
        # Fallback: small dot
        draw.ellipse([px(8,8), px(16,16)], outline=color, width=int(sw))


def _node_center(node: Dict) -> Tuple[float, float]:
    return (node["x"] + node["width"] / 2, node["y"] + node["height"] / 2)

def _node_anchor(node: Dict, target: Tuple[float, float]) -> Tuple[float, float]:
    """Compute a point on the node's border closest to target."""
    cx, cy = _node_center(node)
    w, h = node["width"], node["height"]
    dx = target[0] - cx
    dy = target[1] - cy
    if dx == 0 and dy == 0:
        return (cx, cy)
    # Determine which side of the rect
    half_w = w / 2
    half_h = h / 2
    # parametric: find t where edge intersected
    if abs(dx) * half_h > abs(dy) * half_w:
        # exits left/right
        t = half_w / abs(dx) if dx != 0 else 1
        ix = cx + dx * t
        iy = cy + dy * t
    else:
        t = half_h / abs(dy) if dy != 0 else 1
        ix = cx + dx * t
        iy = cy + dy * t
    return (ix, iy)

def _draw_arrow(draw: ImageDraw.ImageDraw, x: float, y: float, dx: float, dy: float, color: Tuple, scale: float, kind: str = "arrow"):
    """Draw an arrow head at (x,y) pointing in direction (dx,dy)."""
    L = 10 * scale
    ang = math.atan2(dy, dx)
    if kind == "arrow":
        pts = [
            (x, y),
            (x - L * math.cos(ang - math.pi / 7), y - L * math.sin(ang - math.pi / 7)),
            (x - L * math.cos(ang + math.pi / 7), y - L * math.sin(ang + math.pi / 7)),
        ]
        draw.polygon(pts, fill=color, outline=color)
    elif kind == "open-arrow":
        draw.line([(x - L * math.cos(ang - math.pi / 7), y - L * math.sin(ang - math.pi / 7)), (x, y),
                   (x - L * math.cos(ang + math.pi / 7), y - L * math.sin(ang + math.pi / 7))],
                  fill=color, width=max(1, int(1.5 * scale)))
    elif kind == "diamond":
        L2 = L * 1.2
        pts = [
            (x, y),
            (x - L2 * 0.6 * math.cos(ang - math.pi / 2), y - L2 * 0.6 * math.sin(ang - math.pi / 2)),
            (x - L2 * math.cos(ang), y - L2 * math.sin(ang)),
            (x - L2 * 0.6 * math.cos(ang + math.pi / 2), y - L2 * 0.6 * math.sin(ang + math.pi / 2)),
        ]
        draw.polygon(pts, fill=color, outline=color)

def draw_edge(draw: ImageDraw.ImageDraw, edge: Dict, nodes_by_id: Dict, ox: float, oy: float, scale: float):
    src = nodes_by_id.get(edge["source"])
    tgt = nodes_by_id.get(edge["target"])
    if not src or not tgt:
        return
    s_center = _node_center(src)
    t_center = _node_center(tgt)
    s_anchor = _node_anchor(src, t_center)
    t_anchor = _node_anchor(tgt, s_center)

    sx = s_anchor[0] * scale + ox
    sy = s_anchor[1] * scale + oy
    tx = t_anchor[0] * scale + ox
    ty = t_anchor[1] * scale + oy

    color = _hex_to_rgb(edge.get("color", "#404040"))
    width = max(1, int(1.6 * scale))
    kind = edge.get("kind", "solid")
    if kind == "dashed":
        # PIL line dash via manual segments
        _draw_dashed_line(draw, sx, sy, tx, ty, color, width, dash=8 * scale, gap=4 * scale)
    elif kind == "dotted":
        _draw_dashed_line(draw, sx, sy, tx, ty, color, width, dash=2 * scale, gap=4 * scale)
    else:
        draw.line([(sx, sy), (tx, ty)], fill=color, width=width)

    # arrows
    t_end = edge.get("targetEnd", "arrow")
    s_end = edge.get("sourceEnd", "none")
    if t_end != "none":
        dx = tx - sx; dy = ty - sy
        _draw_arrow(draw, tx, ty, dx, dy, color, scale, t_end)
    if s_end != "none":
        dx = sx - tx; dy = sy - ty
        _draw_arrow(draw, sx, sy, dx, dy, color, scale, s_end)

    # label
    label = edge.get("label", "")
    if label:
        mx = (sx + tx) / 2
        my = (sy + ty) / 2
        font = _find_font(max(9, int(11 * scale)), bold=True)
        try:
            bbox = draw.textbbox((0, 0), label, font=font)
            tw = bbox[2] - bbox[0]; th = bbox[3] - bbox[1]
        except Exception:
            tw, th = len(label) * 6, 11
        pad = 3 * scale
        draw.rectangle([mx - tw / 2 - pad, my - th / 2 - pad, mx + tw / 2 + pad, my + th / 2 + pad],
                       fill=PALETTE["white"], outline=(212, 212, 212), width=1)
        draw.text((mx - tw / 2, my - th / 2 - 1), label, fill=PALETTE["text"], font=font)

def _draw_dashed_line(draw, x1, y1, x2, y2, color, width, dash=8, gap=4):
    dx = x2 - x1; dy = y2 - y1
    dist = math.sqrt(dx * dx + dy * dy)
    if dist == 0: return
    ux, uy = dx / dist, dy / dist
    pos = 0
    while pos < dist:
        end = min(pos + dash, dist)
        draw.line([(x1 + ux * pos, y1 + uy * pos), (x1 + ux * end, y1 + uy * end)], fill=color, width=width)
        pos = end + gap


def render(spec: Dict, out_path: str, scale: float = 2.0, fmt: str = "jpeg"):
    title = spec.get("title", "Diagram")
    canvas_w = max(spec.get("width", 1400), 800)
    canvas_h = max(spec.get("height", 900), 600)
    # Title bar height
    title_h = 50
    pad = 40
    W = int((canvas_w + pad * 2) * scale)
    H = int((canvas_h + pad * 2 + title_h) * scale)

    img = Image.new("RGB", (W, H), PALETTE["bg"])
    draw = ImageDraw.Draw(img, "RGBA")

    # Grid background
    grid_gap = 20 * scale
    grid_color = PALETTE["grid"]
    gx = 0
    while gx < W:
        draw.line([(gx, 0), (gx, H)], fill=grid_color, width=1)
        gx += grid_gap
    gy = 0
    while gy < H:
        draw.line([(0, gy), (W, gy)], fill=grid_color, width=1)
        gy += grid_gap

    # Title bar
    draw.rectangle([0, 0, W, title_h * scale], fill=PALETTE["title_bar"])
    font_title = _find_font(max(14, int(20 * scale)), bold=True)
    draw.text((pad * scale, (title_h * scale - 22 * scale) / 2), title, fill=PALETTE["white"], font=font_title)
    if spec.get("meta", {}).get("score"):
        score_txt = f"Accuracy: {spec['meta']['score']}%"
        font_score = _find_font(max(10, int(12 * scale)), bold=False)
        try:
            bbox = draw.textbbox((0, 0), score_txt, font=font_score)
            sw = bbox[2] - bbox[0]
        except Exception:
            sw = len(score_txt) * 7
        draw.text((W - pad * scale - sw, (title_h * scale - 14 * scale) / 2), score_txt, fill=PALETTE["white"], font=font_score)

    ox = pad * scale
    oy = (title_h + pad) * scale

    nodes_by_id = {n["id"]: n for n in spec.get("nodes", [])}

    # Draw groups (background bands) — currently empty but reserved
    for grp in spec.get("groups", []):
        gx = grp["x"] * scale + ox
        gy = grp["y"] * scale + oy
        gw = grp["width"] * scale
        gh = grp["height"] * scale
        fill = _hex_to_rgb(grp.get("fill", "#F5F5F5"))
        stroke = _hex_to_rgb(grp.get("stroke", "#A6A6A6"))
        draw.rounded_rectangle([gx, gy, gx + gw, gy + gh], radius=8 * scale, fill=fill + (180,), outline=stroke, width=int(1.2 * scale))
        font_grp = _find_font(max(10, int(12 * scale)), bold=True)
        draw.text((gx + 6 * scale, gy + 4 * scale), grp.get("label", ""), fill=PALETTE["text"], font=font_grp)

    # Edges first (so they render under nodes)
    for edge in spec.get("edges", []):
        draw_edge(draw, edge, nodes_by_id, ox, oy, scale)

    # Nodes
    for node in spec.get("nodes", []):
        shape_meta = SHAPES.get(node["shapeId"], SHAPES["generic.server"])
        draw_shape(draw, node, shape_meta, ox, oy, scale)

    # Save
    if fmt.lower() == "png":
        img.save(out_path, "PNG")
    else:
        # JPEG, white background already
        img.save(out_path, "JPEG", quality=92)
    print(f"Rendered {W}x{H} -> {out_path}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input", help="Path to DiagramSpec JSON")
    ap.add_argument("output", help="Output file path")
    ap.add_argument("--scale", type=float, default=2.0)
    ap.add_argument("--format", choices=["jpeg", "png"], default="jpeg")
    args = ap.parse_args()

    with open(args.input) as f:
        spec = json.load(f)
    render(spec, args.output, scale=args.scale, fmt=args.format)

if __name__ == "__main__":
    main()

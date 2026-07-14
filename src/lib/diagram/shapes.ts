// Visio-classic shape library with brand-accurate vendor colors and SVG icons.
// Colors are tuned to match real vendor branding (Microsoft blue, Palo Alto orange,
// Cisco blue, Splunk green, etc.) while keeping a consistent Visio-classic aesthetic.

import type { ShapeDef, ShapeCategory, DiagramCategory } from "./types";
import type { IconName } from "@/components/diagram/ShapeIcon";

// Visio-classic palette (for generic shapes)
export const VISIO = {
  blueFill: "#D6E5F4",
  blueStroke: "#2F5597",
  grayFill: "#E7E6E6",
  grayStroke: "#595959",
  greenFill: "#E2EFDA",
  greenStroke: "#548235",
  orangeFill: "#FCE4D6",
  orangeStroke: "#C65911",
  redFill: "#FBE5E1",
  redStroke: "#C00000",
  purpleFill: "#E6DAF0",
  purpleStroke: "#7030A0",
  tealFill: "#D9F0EE",
  tealStroke: "#1F8A8A",
  yellowFill: "#FFF2CC",
  yellowStroke: "#BF9000",
  textColor: "#1F2937",
  white: "#FFFFFF",
} as const;

// ── Brand colors (vendor-accurate) ────────────────────────────
const BRAND = {
  // Microsoft / Azure
  microsoft: { fill: "#E0EFFA", stroke: "#0078D4", icon: "#0078D4" },
  azure:     { fill: "#E0EFFA", stroke: "#0078D4", icon: "#0078D4" },
  sentinel:  { fill: "#DCEEFA", stroke: "#0078D4", icon: "#0078D4" },
  // Splunk
  splunk:    { fill: "#DDF3DC", stroke: "#65A537", icon: "#65A537" },
  // IBM QRadar
  qradar:    { fill: "#D6E5F4", stroke: "#1F4D8C", icon: "#1F4D8C" },
  // Palo Alto Networks (orange)
  paloalto:  { fill: "#FCE4D6", stroke: "#FA582C", icon: "#FA582C" },
  // Cisco (blue)
  cisco:     { fill: "#D6E5F4", stroke: "#1BA0D7", icon: "#1BA0D7" },
  // Check Point (orange/red)
  checkpoint:{ fill: "#FCE4D6", stroke: "#E36F1E", icon: "#E36F1E" },
  // Fortinet (red)
  fortinet:  { fill: "#FBE5E1", stroke: "#DC1E34", icon: "#DC1E34" },
  // AWS (orange)
  aws:       { fill: "#FCE4D6", stroke: "#FF9900", icon: "#FF9900" },
  // GCP (multi-color, simplified to blue/green)
  gcp:       { fill: "#D6E5F4", stroke: "#4285F4", icon: "#4285F4" },
  // ELK (yellow/teal)
  elk:       { fill: "#FFF2CC", stroke: "#FEC514", icon: "#FEC514" },
  // CrowdStrike (red)
  crowdstrike:{ fill: "#FBE5E1", stroke: "#FC1D1D", icon: "#FC1D1D" },
};

function vendorShape(
  id: string,
  label: string,
  brand: keyof typeof BRAND,
  icon: IconName,
  keywords: string[],
  type = "rect",
  defaultSize = { w: 160, h: 80 },
): ShapeDef {
  const b = BRAND[brand];
  return {
    id,
    category: "vendor",
    label,
    type,
    defaultSize,
    fill: b.fill,
    stroke: b.stroke,
    textColor: "#1F2937",
    icon: icon as unknown as string, // store icon name as string for type compat
    keywords,
  };
}

export const SHAPES: ShapeDef[] = [
  // ── Generic infrastructure ────────────────────────────────────
  { id: "generic.server",       category: "generic", label: "Server",         type: "rect",           defaultSize: { w: 140, h: 70 }, fill: VISIO.blueFill,   stroke: VISIO.blueStroke,   textColor: VISIO.textColor, icon: "server" as any,       keywords: ["server","host","vm","machine","node","windows server","linux server"] },
  { id: "generic.server-rack",  category: "generic", label: "Server Rack",    type: "rect",           defaultSize: { w: 120, h: 100 }, fill: VISIO.grayFill,  stroke: VISIO.grayStroke,   textColor: VISIO.textColor, icon: "server-rack" as any, keywords: ["rack","server rack","blade","chassis"] },
  { id: "generic.database",     category: "generic", label: "Database",       type: "cylinder",       defaultSize: { w: 120, h: 90 }, fill: VISIO.greenFill,  stroke: VISIO.greenStroke,  textColor: VISIO.textColor, icon: "database" as any,    keywords: ["database","db","sql","datastore","storage","postgres","mysql","mongo"] },
  { id: "generic.cloud",        category: "generic", label: "Cloud",          type: "cloud",          defaultSize: { w: 150, h: 80 }, fill: VISIO.grayFill,   stroke: VISIO.grayStroke,   textColor: VISIO.textColor, icon: "cloud" as any,       keywords: ["cloud","internet","external","web","saas"] },
  { id: "generic.user",         category: "generic", label: "User",           type: "circle",         defaultSize: { w: 90,  h: 90 },  fill: VISIO.yellowFill, stroke: VISIO.yellowStroke, textColor: VISIO.textColor, icon: "user" as any,        keywords: ["user","client","person","admin","analyst","operator"] },
  { id: "generic.users",        category: "generic", label: "Users / Group",  type: "circle",         defaultSize: { w: 100, h: 90 },  fill: VISIO.yellowFill, stroke: VISIO.yellowStroke, textColor: VISIO.textColor, icon: "users" as any,       keywords: ["users","group","team","soc team"] },
  { id: "generic.process",      category: "generic", label: "Process",        type: "rect",           defaultSize: { w: 130, h: 60 }, fill: VISIO.purpleFill, stroke: VISIO.purpleStroke, textColor: VISIO.textColor, icon: "gear" as any,        keywords: ["process","service","application","app","worker"] },
  { id: "generic.decision",     category: "generic", label: "Decision",       type: "diamond",        defaultSize: { w: 110, h: 90 }, fill: VISIO.orangeFill, stroke: VISIO.orangeStroke, textColor: VISIO.textColor, icon: "decision" as any,    keywords: ["decision","branch","if","condition","gateway"] },
  { id: "generic.document",     category: "generic", label: "Document",       type: "parallelogram",  defaultSize: { w: 130, h: 70 }, fill: VISIO.grayFill,   stroke: VISIO.grayStroke,   textColor: VISIO.textColor, icon: "document" as any,    keywords: ["document","report","file","log"] },
  { id: "generic.queue",        category: "generic", label: "Queue",          type: "hexagon",        defaultSize: { w: 130, h: 70 }, fill: VISIO.tealFill,   stroke: VISIO.tealStroke,   textColor: VISIO.textColor, icon: "queue" as any,       keywords: ["queue","buffer","message","kafka","mq","bus"] },
  { id: "generic.api",          category: "generic", label: "API",            type: "rect",           defaultSize: { w: 120, h: 60 }, fill: VISIO.purpleFill, stroke: VISIO.purpleStroke, textColor: VISIO.textColor, icon: "api" as any,         keywords: ["api","endpoint","rest","graphql","interface"] },
  { id: "generic.firewall",     category: "generic", label: "Firewall",       type: "rect",           defaultSize: { w: 140, h: 70 }, fill: VISIO.redFill,    stroke: VISIO.redStroke,    textColor: VISIO.textColor, icon: "firewall" as any,    keywords: ["firewall","waf","gateway","filter","edge firewall"] },
  { id: "generic.globe",        category: "generic", label: "Internet",       type: "cloud",          defaultSize: { w: 150, h: 80 }, fill: VISIO.grayFill,   stroke: VISIO.grayStroke,   textColor: VISIO.textColor, icon: "globe" as any,       keywords: ["internet","wan","outside","worldwide"] },
  { id: "generic.vpn",          category: "generic", label: "VPN Gateway",    type: "shield",         defaultSize: { w: 110, h: 110 }, fill: VISIO.purpleFill, stroke: VISIO.purpleStroke, textColor: VISIO.textColor, icon: "vpn" as any,         keywords: ["vpn","ipsec","tunnel","gateway","expressroute"] },

  // ── Security / SIEM ───────────────────────────────────────────
  { id: "security.siem",        category: "security", label: "SIEM Platform", type: "rect",           defaultSize: { w: 170, h: 80 }, fill: VISIO.blueFill,   stroke: VISIO.blueStroke,   textColor: VISIO.textColor, icon: "shield-check" as any, keywords: ["siem","security information","event management","sentinel","splunk","qradar","arcsight","log analytics"] },
  { id: "security.soar",        category: "security", label: "SOAR",          type: "rect",           defaultSize: { w: 140, h: 70 }, fill: VISIO.purpleFill, stroke: VISIO.purpleStroke, textColor: VISIO.textColor, icon: "robot" as any,       keywords: ["soar","playbook","automation","response","orchestration","resilient"] },
  { id: "security.edr",         category: "security", label: "EDR Agent",     type: "shield",         defaultSize: { w: 110, h: 110 }, fill: VISIO.greenFill, stroke: VISIO.greenStroke,  textColor: VISIO.textColor, icon: "shield-check" as any, keywords: ["edr","endpoint","carbon black","crowdstrike","defender","falcon"] },
  { id: "security.ids",         category: "security", label: "IDS / IPS",     type: "shield",         defaultSize: { w: 110, h: 110 }, fill: VISIO.redFill,    stroke: VISIO.redStroke,    textColor: VISIO.textColor, icon: "magnifier" as any,    keywords: ["ids","ips","intrusion","snort","suricata","detection"] },
  { id: "security.collector",   category: "security", label: "Log Collector", type: "rect",           defaultSize: { w: 150, h: 70 }, fill: VISIO.tealFill,   stroke: VISIO.tealStroke,   textColor: VISIO.textColor, icon: "server" as any,      keywords: ["collector","forwarder","agent","filebeat","winlogbeat","logstash","fluentd","syslog","ama","azure monitor agent"] },
  { id: "security.threat_intel",category: "security", label: "Threat Intel",  type: "cloud",          defaultSize: { w: 140, h: 80 }, fill: VISIO.orangeFill, stroke: VISIO.orangeStroke, textColor: VISIO.textColor, icon: "globe" as any,       keywords: ["threat","intelligence","ti","ioc","feed","stix","taxii"] },
  { id: "security.dlp",         category: "security", label: "DLP",           type: "shield",         defaultSize: { w: 110, h: 110 }, fill: VISIO.yellowFill, stroke: VISIO.yellowStroke, textColor: VISIO.textColor, icon: "lock" as any,        keywords: ["dlp","data loss","prevention"] },
  { id: "security.auth",        category: "security", label: "Auth Provider", type: "circle",         defaultSize: { w: 100, h: 100 }, fill: VISIO.blueFill,  stroke: VISIO.blueStroke,   textColor: VISIO.textColor, icon: "key" as any,         keywords: ["auth","iam","sso","okta","ad","ldap","active directory","authentication"] },
  { id: "security.analyst",     category: "security", label: "SOC Analyst",   type: "circle",         defaultSize: { w: 90,  h: 90 },  fill: VISIO.yellowFill, stroke: VISIO.yellowStroke, textColor: VISIO.textColor, icon: "user" as any,        keywords: ["analyst","soc","operator","reviewer"] },
  { id: "security.dashboard",   category: "security", label: "Dashboard",     type: "rect",           defaultSize: { w: 150, h: 80 }, fill: VISIO.purpleFill, stroke: VISIO.purpleStroke, textColor: VISIO.textColor, icon: "bar-chart" as any,   keywords: ["dashboard","console","ui","portal","grafana","log analytics workspace","workspace"] },
  { id: "security.alert",       category: "security", label: "Alert / Incident", type: "triangle",    defaultSize: { w: 110, h: 100 }, fill: VISIO.redFill,   stroke: VISIO.redStroke,    textColor: VISIO.textColor, icon: "alert" as any,       keywords: ["alert","incident","ticket","notification"] },
  { id: "security.vuln_scan",   category: "security", label: "Vuln Scanner",  type: "shield",         defaultSize: { w: 110, h: 110 }, fill: VISIO.orangeFill, stroke: VISIO.orangeStroke, textColor: VISIO.textColor, icon: "magnifier" as any,    keywords: ["nessus","qualys","vulnerability","scanner"] },
  { id: "security.data_endpoint",category: "security", label: "Data Collection Endpoint", type: "cylinder", defaultSize: { w: 130, h: 90 }, fill: VISIO.blueFill, stroke: VISIO.blueStroke, textColor: VISIO.textColor, icon: "cylinder" as any, keywords: ["data collection","dce","endpoint","regional","ingestion"] },

  // ── Network gear ──────────────────────────────────────────────
  { id: "network.router",       category: "network", label: "Router",         type: "circle",         defaultSize: { w: 90,  h: 90 },  fill: VISIO.blueFill,   stroke: VISIO.blueStroke,   textColor: VISIO.textColor, icon: "router" as any,      keywords: ["router","gateway","l3"] },
  { id: "network.switch",       category: "network", label: "Switch",         type: "rect",           defaultSize: { w: 130, h: 60 }, fill: VISIO.greenFill,  stroke: VISIO.greenStroke,  textColor: VISIO.textColor, icon: "switch" as any,      keywords: ["switch","l2","hub","network device"] },
  { id: "network.load_balancer",category: "network", label: "Load Balancer",  type: "diamond",        defaultSize: { w: 130, h: 90 }, fill: VISIO.tealFill,   stroke: VISIO.tealStroke,   textColor: VISIO.textColor, icon: "load-balancer" as any, keywords: ["load balancer","lb","f5","haproxy","nginx","elb","alb"] },
  { id: "network.vpn",          category: "network", label: "VPN Gateway",    type: "shield",         defaultSize: { w: 110, h: 110 }, fill: VISIO.purpleFill, stroke: VISIO.purpleStroke, textColor: VISIO.textColor, icon: "vpn" as any,         keywords: ["vpn","ipsec","tunnel","gateway","expressroute"] },
  { id: "network.wireless",     category: "network", label: "Wireless AP",    type: "circle",         defaultSize: { w: 90,  h: 90 },  fill: VISIO.yellowFill, stroke: VISIO.yellowStroke, textColor: VISIO.textColor, icon: "wireless" as any,    keywords: ["ap","wireless","wifi","wlan"] },
  { id: "network.subnet",       category: "network", label: "Subnet / VLAN",  type: "rect",           defaultSize: { w: 220, h: 120 }, fill: "#F2F2F2", stroke: "#A6A6A6", textColor: VISIO.textColor, icon: "hexagon" as any,    keywords: ["subnet","vlan","segment","cidr","network","zone"] },
  { id: "network.internet",     category: "network", label: "Internet",       type: "cloud",          defaultSize: { w: 160, h: 90 }, fill: VISIO.grayFill,   stroke: VISIO.grayStroke,   textColor: VISIO.textColor, icon: "globe" as any,       keywords: ["internet","wan","outside"] },
  { id: "network.proxy",        category: "network", label: "Proxy",          type: "rect",           defaultSize: { w: 120, h: 60 }, fill: VISIO.tealFill,   stroke: VISIO.tealStroke,   textColor: VISIO.textColor, icon: "arrow-flow" as any,  keywords: ["proxy","reverse proxy","squid","haproxy"] },
  { id: "network.firewall",     category: "network", label: "Network Firewall", type: "rect",         defaultSize: { w: 140, h: 70 }, fill: VISIO.redFill,    stroke: VISIO.redStroke,    textColor: VISIO.textColor, icon: "firewall" as any,    keywords: ["firewall","network firewall","fortinet","fortigate","edge firewall"] },

  // ── Vendor-specific (brand colors + brand-styled icons) ───────
  vendorShape("vendor.splunk",       "Splunk",              "splunk",     "splunk",      ["splunk"]),
  vendorShape("vendor.qradar",       "IBM QRadar",          "qradar",     "qradar",      ["qradar","ibm qradar"]),
  vendorShape("vendor.sentinel",     "Microsoft Sentinel",  "sentinel",   "sentinel",    ["sentinel","microsoft sentinel","azure sentinel"]),
  vendorShape("vendor.paloalto",     "Palo Alto Firewall",  "paloalto",   "paloalto",    ["palo alto","palo","pan-os","palo alto firewall"]),
  vendorShape("vendor.cisco",        "Cisco ASA",           "cisco",      "cisco",       ["cisco","asa","cisco asa"]),
  vendorShape("vendor.checkpoint",   "Check Point",         "checkpoint", "checkpoint",  ["check point","checkpoint","check point firewall"]),
  vendorShape("vendor.fortinet",     "Fortinet FortiGate",  "fortinet",   "fortinet",    ["fortinet","fortigate","forti"]),
  vendorShape("vendor.aws",          "AWS",                 "aws",        "aws",         ["aws","amazon","ec2","s3","cloudwatch"]),
  vendorShape("vendor.azure",        "Azure",               "azure",      "azure",       ["azure","microsoft cloud","azure cloud"]),
  vendorShape("vendor.gcp",          "Google Cloud",        "gcp",        "gcp",         ["gcp","google cloud","gcp cloud"]),
  vendorShape("vendor.elk",          "ELK Stack",           "elk",        "elk",         ["elk","elasticsearch","kibana","logstash","elastic"]),
  vendorShape("vendor.crowdstrike",  "CrowdStrike Falcon",  "crowdstrike","crowdstrike", ["crowdstrike","falcon"]),
  vendorShape("vendor.microsoft",    "Microsoft",           "microsoft",  "microsoft",   ["microsoft","windows","microsoft windows"]),

  // ── Azure architecture service icons (official Microsoft Azure icon set) ──
  // All use Azure blue (#0078D4) with service-specific SVG icons
  { id: "azure.monitor",           category: "azure", label: "Azure Monitor",             type: "rect",     defaultSize: { w: 160, h: 80 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-monitor" as any,          keywords: ["azure monitor","monitor","ama","azure monitor agent"] },
  { id: "azure.log-analytics",     category: "azure", label: "Log Analytics Workspace",   type: "rect",     defaultSize: { w: 170, h: 80 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-log-analytics" as any,    keywords: ["log analytics","log analytics workspace","workspace","law"] },
  { id: "azure.data-collection",   category: "azure", label: "Data Collection Endpoint",  type: "cylinder", defaultSize: { w: 140, h: 90 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-data-collection" as any,  keywords: ["data collection","dce","data collection endpoint","regional","ingestion"] },
  { id: "azure.sentinel",          category: "azure", label: "Microsoft Sentinel",        type: "shield",   defaultSize: { w: 130, h: 110 }, fill: "#DCEEFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-sentinel" as any,         keywords: ["sentinel","microsoft sentinel","azure sentinel","siem","security information"] },
  { id: "azure.firewall",          category: "azure", label: "Azure Firewall",            type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-firewall" as any,         keywords: ["azure firewall","azfw"] },
  { id: "azure.vpn-gateway",       category: "azure", label: "VPN Gateway",               type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-vpn-gateway" as any,      keywords: ["vpn gateway","azure vpn","vpngw"] },
  { id: "azure.expressroute",      category: "azure", label: "ExpressRoute",              type: "circle",   defaultSize: { w: 100, h: 100 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-expressroute" as any,     keywords: ["expressroute","er","express route","expressroute gateway"] },
  { id: "azure.load-balancer",     category: "azure", label: "Load Balancer",             type: "diamond",  defaultSize: { w: 140, h: 90 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-load-balancer" as any,    keywords: ["load balancer","lb","alb","ilb","azure lb"] },
  { id: "azure.app-gateway",       category: "azure", label: "Application Gateway",       type: "rect",     defaultSize: { w: 160, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-app-gateway" as any,      keywords: ["application gateway","app gateway","appgw","waf"] },
  { id: "azure.key-vault",         category: "azure", label: "Key Vault",                 type: "rect",     defaultSize: { w: 140, h: 80 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-key-vault" as any,        keywords: ["key vault","secrets","certificates","keys"] },
  { id: "azure.storage",           category: "azure", label: "Storage Account",           type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-storage" as any,          keywords: ["storage","storage account","blob","blob storage","azure storage"] },
  { id: "azure.sql",               category: "azure", label: "Azure SQL Database",        type: "cylinder", defaultSize: { w: 140, h: 90 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-sql" as any,              keywords: ["sql","azure sql","sql database","sql server","mssql"] },
  { id: "azure.cosmos-db",         category: "azure", label: "Cosmos DB",                 type: "circle",   defaultSize: { w: 110, h: 110 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-cosmos-db" as any,        keywords: ["cosmos","cosmos db","cosmosdb","documentdb"] },
  { id: "azure.event-hub",         category: "azure", label: "Event Hub",                 type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-event-hub" as any,        keywords: ["event hub","eventhub","events"] },
  { id: "azure.service-bus",       category: "azure", label: "Service Bus",               type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-service-bus" as any,      keywords: ["service bus","servicebus","sb","queue"] },
  { id: "azure.api-management",    category: "azure", label: "API Management",            type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-api-management" as any,   keywords: ["api management","apim","api mgmt"] },
  { id: "azure.functions",         category: "azure", label: "Azure Functions",           type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-functions" as any,        keywords: ["functions","azure functions","serverless","lambda"] },
  { id: "azure.app-service",       category: "azure", label: "App Service",               type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-app-service" as any,      keywords: ["app service","web app","webapp","azure app service"] },
  { id: "azure.vm",                category: "azure", label: "Virtual Machine",           type: "rect",     defaultSize: { w: 140, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-vm" as any,               keywords: ["vm","virtual machine","azure vm","ec2","compute"] },
  { id: "azure.ad",                category: "azure", label: "Entra ID / Azure AD",       type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-ad" as any,               keywords: ["entra","entra id","azure ad","aad","active directory","identity"] },
  { id: "azure.defender",          category: "azure", label: "Microsoft Defender",        type: "shield",   defaultSize: { w: 130, h: 110 }, fill: "#DCEEFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-defender" as any,         keywords: ["defender","microsoft defender","azure defender","cloud security","cwp"] },
  { id: "azure.policy",            category: "azure", label: "Azure Policy",              type: "rect",     defaultSize: { w: 140, h: 80 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-policy" as any,           keywords: ["policy","azure policy","governance","compliance"] },
  { id: "azure.logic-apps",        category: "azure", label: "Logic Apps",                type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-logic-apps" as any,       keywords: ["logic apps","logic app","workflow","soar"] },
  { id: "azure.automation",        category: "azure", label: "Azure Automation",          type: "circle",   defaultSize: { w: 100, h: 100 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-automation" as any,       keywords: ["automation","runbook","azure automation"] },
  { id: "azure.front-door",        category: "azure", label: "Azure Front Door",          type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-front-door" as any,       keywords: ["front door","frontdoor","afd","cdn","waf"] },
  { id: "azure.ddos",              category: "azure", label: "DDoS Protection",           type: "triangle", defaultSize: { w: 120, h: 100 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-ddos" as any,             keywords: ["ddos","ddos protection","ddos guard"] },
  { id: "azure.bastion",           category: "azure", label: "Azure Bastion",             type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-bastion" as any,          keywords: ["bastion","azure bastion","jump box","rds"] },
  { id: "azure.nsg",               category: "azure", label: "Network Security Group",    type: "rect",     defaultSize: { w: 160, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-nsg" as any,              keywords: ["nsg","network security group","security group","firewall rules"] },
  { id: "azure.udr",               category: "azure", label: "Route Table / UDR",         type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-udr" as any,              keywords: ["udr","route table","user defined route","routing"] },
  { id: "azure.vnet",              category: "azure", label: "Virtual Network (VNet)",    type: "diamond",  defaultSize: { w: 140, h: 100 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-vnet" as any,             keywords: ["vnet","virtual network","azure vnet","vnets"] },
  { id: "azure.subnet",            category: "azure", label: "Subnet",                    type: "rect",     defaultSize: { w: 200, h: 100 }, fill: "#F2F7FC", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-subnet" as any,           keywords: ["subnet","azure subnet","cidr"] },
  { id: "azure.peering",           category: "azure", label: "VNet Peering",              type: "circle",   defaultSize: { w: 100, h: 100 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-peering" as any,          keywords: ["peering","vnet peering","global peering"] },
  { id: "azure.data-factory",      category: "azure", label: "Data Factory",              type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-data-factory" as any,     keywords: ["data factory","adf","etl","pipeline"] },
  { id: "azure.synapse",           category: "azure", label: "Synapse Analytics",         type: "cylinder", defaultSize: { w: 140, h: 90 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-synapse" as any,          keywords: ["synapse","synapse analytics","data warehouse","dw"] },
  { id: "azure.stream-analytics",  category: "azure", label: "Stream Analytics",          type: "rect",     defaultSize: { w: 160, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-stream-analytics" as any, keywords: ["stream analytics","streaming","asa"] },
  { id: "azure.event-grid",        category: "azure", label: "Event Grid",                type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-event-grid" as any,       keywords: ["event grid","eventgrid","pub sub"] },
  { id: "azure.container-instances",category: "azure",label: "Container Instances",       type: "rect",     defaultSize: { w: 160, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-container-instances" as any, keywords: ["container instances","aci","container"] },
  { id: "azure.aks",               category: "azure", label: "AKS (Kubernetes)",          type: "hexagon",  defaultSize: { w: 160, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-aks" as any,              keywords: ["aks","kubernetes","k8s","azure kubernetes"] },
  { id: "azure.arc",               category: "azure", label: "Azure Arc",                 type: "circle",   defaultSize: { w: 100, h: 100 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-arc" as any,              keywords: ["arc","azure arc","hybrid","multicloud"] },
  { id: "azure.backup",            category: "azure", label: "Azure Backup",              type: "shield",   defaultSize: { w: 130, h: 110 }, fill: "#DCEEFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-backup" as any,           keywords: ["backup","azure backup","recovery services vault"] },
  { id: "azure.site-recovery",     category: "azure", label: "Site Recovery",             type: "triangle", defaultSize: { w: 120, h: 100 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-site-recovery" as any,    keywords: ["site recovery","asr","dr","disaster recovery"] },
  { id: "azure.cache-redis",       category: "azure", label: "Cache for Redis",           type: "cylinder", defaultSize: { w: 140, h: 90 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-cache-redis" as any,      keywords: ["redis","cache","azure cache for redis","redis cache"] },
  { id: "azure.cdn",               category: "azure", label: "Azure CDN",                 type: "cloud",    defaultSize: { w: 140, h: 80 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-cdn" as any,              keywords: ["cdn","azure cdn","content delivery"] },
  { id: "azure.dns",               category: "azure", label: "Azure DNS",                 type: "circle",   defaultSize: { w: 100, h: 100 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-dns" as any,              keywords: ["dns","azure dns","domain","zone"] },
  { id: "azure.advisor",           category: "azure", label: "Azure Advisor",             type: "circle",   defaultSize: { w: 100, h: 100 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-advisor" as any,          keywords: ["advisor","azure advisor","recommendations"] },
  { id: "azure.cost-management",   category: "azure", label: "Cost Management",           type: "circle",   defaultSize: { w: 110, h: 100 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-cost-management" as any,  keywords: ["cost management","billing","azure cost"] },
  { id: "azure.workbook",          category: "azure", label: "Azure Workbook",            type: "rect",     defaultSize: { w: 150, h: 70 }, fill: "#E0EFFA", stroke: "#0078D4", textColor: "#1F2937", icon: "azure-workbook" as any,         keywords: ["workbook","azure workbook","dashboard","report"] },
];

export const SHAPES_BY_ID: Record<string, ShapeDef> = Object.fromEntries(
  SHAPES.map((s) => [s.id, s])
);

export function shapesByCategory(cat: ShapeCategory): ShapeDef[] {
  return SHAPES.filter((s) => s.category === cat);
}

// Best-match shape for a free-text label. Used by AI pipeline + drag-drop fallback.
export function matchShape(text: string, category?: DiagramCategory): ShapeDef {
  const t = text.toLowerCase();
  let best: ShapeDef | null = null;
  let bestScore = -1;

  for (const s of SHAPES) {
    let score = -1;
    for (const kw of s.keywords) {
      if (t.includes(kw)) {
        score = Math.max(score, kw.length);
      }
    }
    // light category preference
    if (category === "siem" && s.category === "security") score += 0.5;
    if (category === "network" && s.category === "network") score += 0.5;
    if (category === "cloud" && (s.id.startsWith("vendor.aws") || s.id.startsWith("vendor.azure") || s.id.startsWith("vendor.gcp") || s.id === "generic.cloud" || s.category === "azure")) score += 1.0;

    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return best ?? SHAPES_BY_ID["generic.server"];
}

import { NextResponse } from "next/server";

export const runtime = "nodejs";

interface SamplePrompt {
  id: string;
  category: "siem" | "network" | "cloud" | "generic";
  title: string;
  prompt: string;
}

const SAMPLES: SamplePrompt[] = [
  {
    id: "siem-enterprise",
    category: "siem",
    title: "Enterprise SIEM with Splunk",
    prompt:
      "Design a low-level diagram of an enterprise SIEM integration. Log sources include Palo Alto firewalls in the DMZ, Windows domain controllers, Linux web servers, and AWS CloudTrail. Logs are forwarded via Filebeat and Winlogbeat to a central Logstash collector. Logstash forwards to Splunk indexers. A Splunk search head provides dashboards for SOC analysts. Threat intelligence feeds (STIX/TAXII) enrich the data. Critical alerts are sent to a SOAR platform for automated response.",
  },
  {
    id: "siem-qradar",
    category: "siem",
    title: "IBM QRadar SIEM",
    prompt:
      "Show a SIEM architecture using IBM QRadar. Network devices (Cisco routers, ASA firewall) send syslog via a QRadar Flow Processor. Endpoint logs come from Windows endpoints via QRadar WinCollect agent. Cloud SaaS logs flow from Microsoft 365 and AWS via QRadar Data Edge. All events are processed by the QRadar Event Processor and stored in the QRadar Data Node. SOC analysts use the QRadar Console for investigation. Offenses are forwarded to IBM Resilient SOAR.",
  },
  {
    id: "network-dmz",
    category: "network",
    title: "DMZ Network Topology",
    prompt:
      "Draw a low-level network diagram with a DMZ segment. Internet connects to an external Palo Alto firewall, then to a load balancer. The load balancer distributes traffic to two web servers in the DMZ subnet (10.0.1.0/24). The DMZ firewall connects to the internal network with a Cisco core switch. Internal subnet (10.0.2.0/24) hosts application servers and a database cluster. A VPN gateway provides remote access for users to the internal network.",
  },
  {
    id: "cloud-aws",
    category: "cloud",
    title: "AWS 3-Tier App",
    prompt:
      "Design an AWS cloud architecture for a 3-tier web application. Users connect via Route53 to a CloudFront distribution. CloudFront forwards to an Application Load Balancer in a public subnet. The ALB routes to ECS Fargate containers running the web app in a private subnet. The app tier connects to an Amazon RDS PostgreSQL Multi-AZ database in an isolated subnet. CloudWatch logs are shipped to a central logging account. AWS WAF protects the edge. Secrets are stored in AWS Secrets Manager.",
  },
  {
    id: "generic-microservices",
    category: "generic",
    title: "Microservices Architecture",
    prompt:
      "Draw a microservices architecture. A web client connects through an API Gateway. The gateway routes to three microservices: User Service, Order Service, and Payment Service. User Service reads/writes to a PostgreSQL database. Order Service publishes events to a Kafka queue. Payment Service consumes from Kafka and writes to a MongoDB database. A Redis cache sits in front of the User Service. All services emit logs to a central ELK stack.",
  },
];

export async function GET() {
  return NextResponse.json({ samples: SAMPLES });
}

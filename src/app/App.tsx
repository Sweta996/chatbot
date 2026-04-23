import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'motion/react';
import { Shield, Send, Trash2, Download, Menu, X } from 'lucide-react';

export default function App() {
  const [showSidebar, setShowSidebar] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [messages, setMessages] = useState<Array<{type: 'user' | 'bot', text: string, time: string}>>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  const [threatCount, setThreatCount] = useState(0);
  const [activities, setActivities] = useState<Array<{text: string, type: 'normal' | 'warn' | 'danger'}>>([
    {text: 'System initialized', type: 'normal'},
    {text: 'AI model loaded', type: 'normal'},
    {text: 'Awaiting query...', type: 'normal'}
  ]);
  const [mouseTrail, setMouseTrail] = useState<Array<{x: number, y: number, id: number}>>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mouse tracking for cursor effects
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const springConfig = { damping: 25, stiffness: 700 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Mouse trail effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);

      const newTrail = {
        x: e.clientX,
        y: e.clientY,
        id: Date.now() + Math.random()
      };
      setMouseTrail(prev => [...prev, newTrail].slice(-15));
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Clean up old trail points
  useEffect(() => {
    const interval = setInterval(() => {
      setMouseTrail(prev => prev.slice(-10));
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const addActivity = (text: string, type: 'normal' | 'warn' | 'danger' = 'normal') => {
    setActivities(prev => [{text, type}, ...prev].slice(0, 8));
  };

  const quickAsk = (question: string) => {
    setInput(question);
    setShowSidebar(false);
    setTimeout(() => sendMessage(question), 100);
  };

  const sendMessage = async (customText?: string) => {
    const text = customText || input.trim();
    if (!text) return;

    setInput('');
    setMessageCount(prev => prev + 1);

    const newUserMsg = {
      type: 'user' as const,
      text,
      time: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, newUserMsg]);
    addActivity(`Query: "${text.substring(0, 20)}..."`, 'warn');
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = getMockResponse(text);
      setMessages(prev => [...prev, {
        type: 'bot',
        text: botResponse,
        time: new Date().toLocaleTimeString()
      }]);
      setIsTyping(false);
      setThreatCount(prev => prev + 1);
      addActivity('Analysis complete', 'normal');
    }, 1500 + Math.random() * 1000);
  };

  const getMockResponse = (query: string) => {
    const responses: { [key: string]: string } = {
      'phishing': "**Phishing Attacks - Threat Analysis**\n\n### Attack Vector:\nPhishing is a social engineering attack where adversaries impersonate legitimate entities to steal credentials, financial information, or deploy malware.\n\n### Common Techniques:\n▸ Spear phishing: Targeted attacks using personal information\n▸ Whaling: High-value targets (executives, administrators)\n▸ Vishing: Voice-based phishing via phone calls\n▸ Smishing: SMS-based phishing attacks\n▸ Clone phishing: Duplicating legitimate emails with malicious links\n\n### Defense Strategies:\n• Implement DMARC, SPF, and DKIM email authentication\n• Deploy advanced email filtering and sandbox analysis\n• Enable multi-factor authentication (MFA) organization-wide\n• Conduct regular security awareness training\n• Use URL filtering and web reputation services\n• Monitor for domain spoofing attempts\n• Implement zero-trust architecture\n\n**Severity:** HIGH - Primary initial access vector for 90% of breaches",

      'ransomware': "**Ransomware - Critical Threat Assessment**\n\n### Attack Chain:\nRansomware is malicious software that encrypts victim data, rendering systems inoperable until ransom payment is made. Modern variants include double-extortion (data exfiltration + encryption).\n\n### Distribution Methods:\n▸ Phishing emails with malicious attachments\n▸ Exploit kits targeting unpatched vulnerabilities\n▸ RDP brute force attacks\n▸ Supply chain compromises\n▸ Malvertising campaigns\n\n### Comprehensive Defense:\n• Implement 3-2-1 backup strategy (3 copies, 2 media types, 1 offsite)\n• Maintain offline/immutable backups\n• Deploy EDR (Endpoint Detection & Response) solutions\n• Apply zero-trust network segmentation\n• Patch management with automated vulnerability scanning\n• Disable unnecessary RDP exposure\n• Implement application whitelisting\n• Regular incident response drills\n\n**Severity:** CRITICAL - Can cause complete operational shutdown",

      'sql injection': "**SQL Injection - Web Application Vulnerability**\n\n### Exploitation Technique:\nSQL injection occurs when attackers insert malicious SQL code into application queries, allowing unauthorized database access, data exfiltration, or system compromise.\n\n### Attack Types:\n▸ In-band SQLi: Direct retrieval via same channel\n▸ Blind SQLi: Inference-based extraction\n▸ Out-of-band SQLi: Alternative data exfiltration channels\n▸ Time-based SQLi: Response delay analysis\n\n### Prevention Measures:\n• Use parameterized queries (prepared statements)\n• Implement input validation and sanitization\n• Apply principle of least privilege for database accounts\n• Deploy Web Application Firewalls (WAF)\n• Regular penetration testing and code review\n• Use ORM frameworks with built-in protections\n• Disable detailed error messages in production\n• Monitor database queries for anomalies\n\n**Severity:** HIGH - OWASP Top 10 critical vulnerability",

      'ddos': "**DDoS Attacks - Distributed Denial of Service**\n\n### Attack Methodology:\nDistributed Denial of Service attacks overwhelm target systems with massive traffic volumes from multiple sources, causing service disruption.\n\n### Attack Vectors:\n▸ Volumetric attacks: UDP/ICMP floods, DNS amplification\n▸ Protocol attacks: SYN floods, fragmented packet attacks\n▸ Application layer attacks: HTTP floods, Slowloris\n▸ Reflection/Amplification: NTP, DNS, memcached exploits\n\n### Mitigation Strategies:\n• Deploy DDoS protection services (Cloudflare, Akamai, AWS Shield)\n• Implement rate limiting and traffic filtering\n• Use anycast network distribution\n• Configure proper firewall rules and ACLs\n• Maintain excess bandwidth capacity\n• Deploy intrusion detection/prevention systems (IDS/IPS)\n• Establish DDoS response playbooks\n• Monitor traffic patterns and anomalies\n\n**Severity:** HIGH - Can cause significant business disruption",

      'malware': "**Malware - Comprehensive Threat Analysis**\n\n### Malware Classifications:\n▸ Viruses: Self-replicating code requiring host files\n▸ Worms: Self-propagating across networks\n▸ Trojans: Disguised malicious software\n▸ Rootkits: Kernel-level persistence mechanisms\n▸ Spyware: Information theft and surveillance\n▸ Adware: Unwanted advertising software\n▸ Cryptominers: Unauthorized resource utilization\n▸ Fileless malware: Memory-resident attacks\n\n### Detection & Prevention:\n• Deploy next-generation antivirus (NGAV)\n• Implement behavioral analysis and heuristics\n• Use sandboxing for suspicious files\n• Enable application whitelisting\n• Regular system and software updates\n• Network segmentation and microsegmentation\n• User activity monitoring (UBA/UEBA)\n• Threat intelligence integration\n\n**Severity:** CRITICAL - Broad category with varying impacts",

      'mitm': "**Man-in-the-Middle Attacks**\n\n### Attack Framework:\nMITM attacks involve intercepting communications between two parties to eavesdrop, modify data, or impersonate participants.\n\n### Common Techniques:\n▸ ARP spoofing/poisoning\n▸ DNS spoofing\n▸ SSL stripping\n▸ Session hijacking\n▸ Wi-Fi eavesdropping (evil twin, rogue AP)\n▸ BGP hijacking\n\n### Protection Mechanisms:\n• Enforce end-to-end encryption (TLS 1.3+)\n• Implement certificate pinning\n• Use VPN for untrusted networks\n• Deploy HSTS (HTTP Strict Transport Security)\n• Enable mutual authentication (mTLS)\n• Monitor for ARP anomalies\n• Implement 802.1X network access control\n• Use encrypted DNS (DoH/DoT)\n\n**Severity:** HIGH - Enables credential theft and data interception",

      'social engineering': "**Social Engineering - Human-Factor Attacks**\n\n### Psychological Exploitation:\nSocial engineering manipulates human psychology to bypass technical security controls through deception and influence.\n\n### Attack Techniques:\n▸ Pretexting: Fabricated scenarios for information extraction\n▸ Baiting: Offering something enticing with malicious payload\n▸ Quid pro quo: Offering service in exchange for information\n▸ Tailgating: Physical unauthorized access\n▸ Impersonation: Assuming false identity\n▸ Urgency/Fear tactics: Creating pressure for hasty decisions\n\n### Defense Framework:\n• Comprehensive security awareness training\n• Establish verification protocols for sensitive requests\n• Implement multi-person authorization for critical actions\n• Create security culture and reporting mechanisms\n• Regular phishing simulation exercises\n• Clear data handling policies\n• Physical security controls\n• Incident reporting without punishment culture\n\n**Severity:** HIGH - Exploits weakest link in security chain",

      'zero-day': "**Zero-Day Vulnerabilities**\n\n### Threat Overview:\nZero-day vulnerabilities are unknown software flaws actively exploited before vendor patches are available.\n\n### Exploitation Cycle:\n▸ Discovery: Vulnerability identified by attacker\n▸ Weaponization: Exploit code development\n▸ Distribution: Targeted or widespread deployment\n▸ Detection: Security community identification\n▸ Patch Development: Vendor remediation efforts\n▸ Patch Deployment: User update process\n\n### Proactive Defense:\n• Implement defense-in-depth strategy\n• Deploy virtual patching via WAF/IPS\n• Use exploit mitigation technologies (ASLR, DEP, CFG)\n• Maintain threat intelligence feeds\n• Enable automatic security updates where possible\n• Network segmentation and least privilege\n• Behavioral analysis and anomaly detection\n• Participate in bug bounty programs\n\n**Severity:** CRITICAL - Unknown vulnerabilities, no immediate patches",

      'xss': "**Cross-Site Scripting (XSS) Attacks**\n\n### Vulnerability Overview:\nXSS allows attackers to inject malicious scripts into web applications, executing in victim browsers to steal data or hijack sessions.\n\n### XSS Types:\n▸ Stored XSS: Persistent malicious code in database\n▸ Reflected XSS: Non-persistent via malicious URLs\n▸ DOM-based XSS: Client-side script manipulation\n▸ Self-XSS: Social engineering user execution\n\n### Prevention Techniques:\n• Input validation and output encoding\n• Content Security Policy (CSP) headers\n• HTTPOnly and Secure cookie flags\n• Use templating engines with auto-escaping\n• Regular security code reviews\n• Implement X-XSS-Protection headers\n• Sanitize user-generated content\n• Deploy WAF with XSS signatures\n\n**Severity:** HIGH - OWASP Top 10 critical risk",

      'brute force': "**Brute Force & Credential Attacks**\n\n### Attack Methodology:\nBrute force attacks systematically attempt password combinations or credentials until successful authentication.\n\n### Attack Variants:\n▸ Dictionary attacks: Common password lists\n▸ Credential stuffing: Breached credential reuse\n▸ Password spraying: Common passwords across accounts\n▸ Rainbow table attacks: Pre-computed hash lookups\n\n### Defense Mechanisms:\n• Implement account lockout policies\n• Deploy rate limiting on authentication endpoints\n• Enforce strong password policies (length, complexity)\n• Multi-factor authentication (MFA) requirement\n• Monitor for failed login attempts\n• Use CAPTCHA for repeated failures\n• Implement password breach detection\n• Geographic access controls\n• Session timeout policies\n\n**Severity:** MEDIUM - Preventable with proper controls",

      'password': "**Password Security Best Practices**\n\n### Enterprise Password Policy:\n▸ Minimum 12-16 character length\n▸ Complexity requirements (uppercase, lowercase, numbers, symbols)\n▸ Password history enforcement (prevent reuse)\n▸ Regular password rotation (90-180 days)\n▸ Prohibit common/breached passwords\n\n### Advanced Security:\n• Implement password managers organization-wide\n• Enforce multi-factor authentication (MFA)\n• Use passwordless authentication where possible (FIDO2, biometrics)\n• Deploy Single Sign-On (SSO) with strong authentication\n• Monitor for password breaches (Have I Been Pwned integration)\n• Use passphrases over complex passwords\n• Implement adaptive authentication based on risk\n• Encrypt passwords with strong hashing (bcrypt, Argon2)\n\n**Recommendation:** Transition to passwordless authentication",

      'mfa': "**Multi-Factor Authentication (MFA)**\n\n### Authentication Factors:\n▸ Knowledge: Something you know (password, PIN)\n▸ Possession: Something you have (token, phone, smart card)\n▸ Inherence: Something you are (biometric)\n▸ Location: Somewhere you are (GPS, IP geolocation)\n▸ Behavior: Something you do (typing patterns, gait)\n\n### MFA Technologies:\n• Time-based One-Time Passwords (TOTP)\n• SMS codes (least secure, avoid if possible)\n• Push notifications (authentication apps)\n• Hardware security keys (FIDO2/U2F)\n• Biometric authentication\n• Certificate-based authentication\n\n### Implementation Best Practices:\n• Enforce MFA for all privileged accounts\n• Use phishing-resistant MFA (FIDO2)\n• Implement adaptive MFA based on risk signals\n• Provide backup authentication methods\n• Monitor MFA bypass attempts\n• User education and enrollment support\n\n**Impact:** Blocks 99.9% of automated attacks",

      'firewall': "**Firewall Architecture & Configuration**\n\n### Firewall Types:\n▸ Packet filtering: Layer 3/4 stateless filtering\n▸ Stateful inspection: Connection state tracking\n▸ Next-Generation Firewall (NGFW): Application awareness, IPS\n▸ Web Application Firewall (WAF): HTTP/HTTPS protection\n▸ Cloud firewalls: Virtual network security\n\n### Best Practices:\n• Implement default-deny policies\n• Use zone-based architectures (DMZ, internal, external)\n• Regular rule review and cleanup\n• Enable logging and monitoring\n• Deploy redundant firewalls for high availability\n• Segment networks by trust level\n• Use application-layer filtering\n• Implement egress filtering (outbound traffic control)\n• Geographic IP blocking where appropriate\n\n### Advanced Capabilities:\n• SSL/TLS inspection\n• Intrusion Prevention System (IPS)\n• Threat intelligence integration\n• Sandboxing for unknown files\n\n**Critical:** Proper configuration is essential",

      'encryption': "**Encryption & Cryptography**\n\n### Encryption Types:\n▸ Symmetric: Same key for encryption/decryption (AES-256)\n▸ Asymmetric: Public/private key pairs (RSA, ECC)\n▸ Hashing: One-way functions (SHA-256, SHA-3)\n▸ Digital signatures: Authentication and integrity\n\n### Use Cases:\n• Data at rest: Full disk encryption, database encryption\n• Data in transit: TLS 1.3, VPN, SSH\n• Email: S/MIME, PGP/GPG\n• File encryption: Container encryption, file-level\n• Messaging: End-to-end encryption\n\n### Implementation Standards:\n• Use industry-standard algorithms (AES-256, RSA-2048+)\n• Proper key management and rotation\n• Hardware Security Modules (HSM) for key storage\n• Certificate lifecycle management\n• Avoid deprecated algorithms (MD5, SHA-1, DES)\n• Implement Perfect Forward Secrecy (PFS)\n• Regular cryptographic reviews\n\n**Foundation:** Encryption is fundamental to data protection",

      'breach': "**System Compromise Detection**\n\n### Indicators of Compromise (IOCs):\n▸ Unusual network traffic patterns or destinations\n▸ Unauthorized account activity or privilege escalation\n▸ Unexpected system crashes or performance degradation\n▸ Modified system files or registry entries\n▸ Unknown processes or scheduled tasks\n▸ Disabled security software or logging\n▸ Data exfiltration attempts\n▸ Unusual login times or locations\n\n### Detection & Response:\n• Deploy Security Information and Event Management (SIEM)\n• Implement Endpoint Detection and Response (EDR)\n• Network traffic analysis and baselines\n• File integrity monitoring (FIM)\n• User and Entity Behavior Analytics (UEBA)\n• Threat hunting programs\n• Regular log review and correlation\n• Incident response plan activation\n\n### Forensics Actions:\n• Isolate affected systems (not shutdown)\n• Preserve evidence and logs\n• Document timeline of events\n• Engage incident response team\n• Contain, eradicate, recover\n\n**Critical:** Early detection minimizes damage",

      'pen testing': "**Penetration Testing Methodology**\n\n### Testing Phases:\n▸ Reconnaissance: Information gathering (passive/active)\n▸ Scanning: Port scanning, vulnerability identification\n▸ Enumeration: Detailed service and user discovery\n▸ Exploitation: Gaining unauthorized access\n▸ Post-exploitation: Privilege escalation, lateral movement\n▸ Reporting: Findings, risk ratings, remediation\n\n### Testing Types:\n• Black box: No prior knowledge\n• White box: Full system knowledge\n• Gray box: Partial knowledge\n• Red team: Adversarial simulation\n• Purple team: Collaborative defense testing\n\n### Tools & Frameworks:\n• Metasploit: Exploitation framework\n• Burp Suite: Web application testing\n• Nmap: Network discovery\n• Wireshark: Packet analysis\n• OWASP ZAP: Web security scanner\n\n### Best Practices:\n• Define clear scope and rules of engagement\n• Obtain written authorization\n• Regular testing cadence (quarterly/annually)\n• Combine automated and manual testing\n• Retest after remediation\n\n**Value:** Proactive vulnerability identification",

      'monitoring': "**Security Monitoring & SIEM**\n\n### Monitoring Objectives:\n▸ Real-time threat detection\n▸ Compliance and audit requirements\n▸ Incident investigation and forensics\n▸ Performance baseline establishment\n▸ Anomaly detection and alerting\n\n### Key Components:\n• Security Information and Event Management (SIEM)\n• Intrusion Detection/Prevention Systems (IDS/IPS)\n• Network Traffic Analysis (NTA)\n• Endpoint Detection and Response (EDR)\n• Log aggregation and correlation\n• Threat intelligence feeds\n\n### Monitoring Sources:\n• Firewall and network device logs\n• Authentication and access logs\n• Application and database logs\n• Endpoint security logs\n• Cloud service logs\n• DNS query logs\n\n### Implementation:\n• Centralized log collection and retention\n• Real-time alerting with defined thresholds\n• Automated response playbooks (SOAR)\n• Regular tuning to reduce false positives\n• 24/7 Security Operations Center (SOC)\n• Compliance reporting and dashboards\n\n**Essential:** Visibility is foundation of security",

      'home network': "**Home Network Security Hardening**\n\n### Router Configuration:\n▸ Change default admin credentials immediately\n▸ Update firmware to latest version\n▸ Disable WPS (Wi-Fi Protected Setup)\n▸ Use WPA3 or WPA2-AES encryption\n▸ Create strong, unique Wi-Fi password\n▸ Change default SSID, disable SSID broadcast\n▸ Disable remote management access\n▸ Enable router firewall\n\n### Network Segmentation:\n• Primary network: Trusted personal devices\n• Guest network: Visitor access (isolated)\n• IoT network: Smart home devices (segmented)\n• Use VLANs if router supports\n\n### Additional Protections:\n• Enable DNS filtering (Pi-hole, OpenDNS)\n• Use VPN for remote access\n• Disable UPnP (Universal Plug and Play)\n• Regular security audits of connected devices\n• MAC address filtering (optional)\n• Monitor connected devices regularly\n• Keep all devices updated\n• Disable unused services and ports\n\n**Impact:** Significantly reduces home attack surface",

      'cia triad': "**CIA Triad - Information Security Principles**\n\n### Confidentiality:\nEnsuring information is accessible only to authorized individuals.\n\n**Controls:**\n• Access control mechanisms (RBAC, ABAC)\n• Encryption at rest and in transit\n• Data classification and handling policies\n• User authentication and authorization\n• Need-to-know principle\n\n### Integrity:\nMaintaining accuracy and completeness of data.\n\n**Controls:**\n• Cryptographic hashing and digital signatures\n• Version control and change management\n• Input validation and sanitization\n• File integrity monitoring (FIM)\n• Access controls preventing unauthorized modification\n\n### Availability:\nEnsuring authorized access to information when needed.\n\n**Controls:**\n• Redundancy and failover systems\n• Backup and disaster recovery plans\n• DDoS protection mechanisms\n• Capacity planning and load balancing\n• Incident response procedures\n• Business continuity planning\n\n### Extended Models:\n• Parkerian Hexad: Adds possession, authenticity, utility\n• AAA: Authentication, Authorization, Accounting\n\n**Foundation:** CIA principles guide all security decisions"
    };

    const lowerQuery = query.toLowerCase();

    // Check for each threat type
    if (lowerQuery.includes('phish')) return responses.phishing;
    if (lowerQuery.includes('ransomware')) return responses.ransomware;
    if (lowerQuery.includes('sql') || lowerQuery.includes('injection')) return responses['sql injection'];
    if (lowerQuery.includes('ddos') || lowerQuery.includes('denial')) return responses.ddos;
    if (lowerQuery.includes('malware') || lowerQuery.includes('virus') || lowerQuery.includes('trojan')) return responses.malware;
    if (lowerQuery.includes('mitm') || lowerQuery.includes('man-in-the-middle') || lowerQuery.includes('man in the middle')) return responses.mitm;
    if (lowerQuery.includes('social eng')) return responses['social engineering'];
    if (lowerQuery.includes('zero-day') || lowerQuery.includes('zero day')) return responses['zero-day'];
    if (lowerQuery.includes('xss') || lowerQuery.includes('cross-site') || lowerQuery.includes('cross site')) return responses.xss;
    if (lowerQuery.includes('brute force') || lowerQuery.includes('brute-force')) return responses['brute force'];
    if (lowerQuery.includes('password')) return responses.password;
    if (lowerQuery.includes('mfa') || lowerQuery.includes('2fa') || lowerQuery.includes('multi-factor') || lowerQuery.includes('two-factor')) return responses.mfa;
    if (lowerQuery.includes('firewall')) return responses.firewall;
    if (lowerQuery.includes('encrypt')) return responses.encryption;
    if (lowerQuery.includes('breach') || lowerQuery.includes('compromise')) return responses.breach;
    if (lowerQuery.includes('pen test') || lowerQuery.includes('penetration')) return responses['pen testing'];
    if (lowerQuery.includes('monitor')) return responses.monitoring;
    if (lowerQuery.includes('home') || lowerQuery.includes('network security')) return responses['home network'];
    if (lowerQuery.includes('cia triad') || lowerQuery.includes('cia')) return responses['cia triad'];

    // Default professional response
    return "**Security Intelligence Query**\n\n### Analysis:\nYour query has been processed by the CyberShield AI security intelligence system.\n\n### Available Intelligence:\n▸ Threat analysis for all major attack vectors\n▸ Defense strategies and implementation guidance\n▸ Best practices for security hardening\n▸ Incident response procedures\n\n### Suggested Topics:\n• **Threats:** Phishing, Ransomware, Malware, DDoS, SQL Injection, XSS, MITM, Social Engineering, Zero-Day\n• **Defenses:** Firewalls, Encryption, MFA, Password Security, Monitoring\n• **Practices:** Penetration Testing, Network Security, Breach Detection\n\n**Action:** Select a specific threat category or security topic for detailed analysis.";
  };

  const clearChat = () => {
    setMessages([]);
    setMessageCount(0);
    setThreatCount(0);
    addActivity('Session cleared');
  };

  const exportChat = () => {
    const chatText = messages.map(m => `[${m.time}] ${m.type.toUpperCase()}: ${m.text}`).join('\n\n');
    const blob = new Blob([chatText], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cybershield-session-${Date.now()}.txt`;
    a.click();
    addActivity('Session exported');
  };

  const threats = [
    { icon: '🎣', name: 'Phishing', badge: 'HIGH', query: 'Phishing attacks analysis' },
    { icon: '🔒', name: 'Ransomware', badge: 'CRITICAL', query: 'Ransomware threat assessment' },
    { icon: '💉', name: 'SQL Injection', badge: 'HIGH', query: 'SQL injection vulnerability analysis' },
    { icon: '💥', name: 'DDoS', badge: 'HIGH', query: 'DDoS attack vectors and mitigation' },
    { icon: '🦠', name: 'Malware', badge: 'CRITICAL', query: 'Malware classifications and defense' },
    { icon: '👤', name: 'MITM', badge: 'HIGH', query: 'Man-in-the-middle attack analysis' },
    { icon: '🧠', name: 'Social Eng.', badge: 'HIGH', query: 'Social engineering tactics and prevention' },
    { icon: '⚡', name: 'Zero-Day', badge: 'CRITICAL', query: 'Zero-day vulnerability intelligence' },
    { icon: '📝', name: 'XSS', badge: 'HIGH', query: 'Cross-site scripting attack analysis' },
    { icon: '🔨', name: 'Brute Force', badge: 'MEDIUM', query: 'Brute force attack prevention' },
  ];

  const bestPractices = [
    { icon: '🔑', name: 'Passwords', query: 'Password security best practices' },
    { icon: '📱', name: 'MFA / 2FA', query: 'Multi-factor authentication implementation' },
    { icon: '📡', name: 'Monitoring', query: 'Security monitoring and SIEM' },
    { icon: '🛡️', name: 'Encryption', query: 'Encryption standards and implementation' },
  ];

  const quickPrompts = [
    { icon: '🔍', text: 'Detect Breach', query: 'System compromise detection indicators' },
    { icon: '🔥', text: 'Firewalls', query: 'Firewall architecture and configuration' },
    { icon: '🏠', text: 'Home Security', query: 'Home network security hardening' },
    { icon: '⚔️', text: 'Pen Testing', query: 'Penetration testing methodology' },
    { icon: '🎯', text: 'CIA Triad', query: 'CIA triad security principles' },
  ];

  return (
    <div className="cyber-app">
      <style>{`
        :root {
          --bg-primary: #030a0f;
          --bg-secondary: #060d14;
          --bg-panel: #08121a;
          --bg-glass: rgba(0, 255, 170, 0.03);
          --accent: #00ffaa;
          --accent-dim: #00cc88;
          --accent-glow: rgba(0, 255, 170, 0.15);
          --accent-glow-strong: rgba(0, 255, 170, 0.35);
          --danger: #ff3355;
          --warning: #ffaa00;
          --info: #00aaff;
          --text-primary: #c8ffe8;
          --text-dim: #4a7a62;
          --text-muted: #2a4a38;
          --border: rgba(0, 255, 170, 0.12);
          --border-active: rgba(0, 255, 170, 0.5);
        }

        .cyber-app {
          font-family: 'Share Tech Mono', monospace;
          background: var(--bg-primary);
          color: var(--text-primary);
          height: 100vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          position: relative;
          cursor: none;
        }

        @media (max-width: 768px) {
          .cyber-app {
            cursor: auto;
          }
        }

        /* Custom cursor */
        .custom-cursor {
          position: fixed;
          width: 20px;
          height: 20px;
          border: 2px solid var(--accent);
          border-radius: 50%;
          pointer-events: none;
          z-index: 10000;
          mix-blend-mode: difference;
        }

        .cursor-dot {
          position: fixed;
          width: 4px;
          height: 4px;
          background: var(--accent);
          border-radius: 50%;
          pointer-events: none;
          z-index: 10001;
        }

        .trail-dot {
          position: fixed;
          width: 3px;
          height: 3px;
          background: var(--accent);
          border-radius: 50%;
          pointer-events: none;
          z-index: 9999;
        }

        @media (max-width: 768px) {
          .custom-cursor,
          .cursor-dot,
          .trail-dot {
            display: none;
          }
        }

        /* Scanlines because we're pretending it's 1999 */
        .cyber-app::before {
          content: '';
          position: fixed;
          inset: 0;
          background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,170,0.03) 2px, rgba(0,255,170,0.03) 4px);
          pointer-events: none;
          z-index: 1000;
          animation: scanMove 8s linear infinite;
        }

        /* Animated grid because HACKER VIBES */
        .cyber-app::after {
          content: '';
          position: fixed;
          inset: 0;
          background-image: linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
          z-index: 0;
          animation: gridPulse 4s ease-in-out infinite;
        }

        @keyframes scanMove {
          0% { background-position: 0 0; }
          100% { background-position: 0 100px; }
        }

        @keyframes gridPulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.8; }
        }

        @keyframes glitch {
          0%, 100% { text-shadow: 0 0 20px var(--accent-glow-strong); }
          25% { text-shadow: 2px 0 0 rgba(255,51,85,0.5), -2px 0 0 rgba(0,170,255,0.5), 0 0 20px var(--accent-glow-strong); }
          75% { text-shadow: -2px 0 0 rgba(255,51,85,0.5), 2px 0 0 rgba(0,170,255,0.5), 0 0 20px var(--accent-glow-strong); }
        }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        @keyframes typingBounce {
          0%, 100% { transform: translateY(0); opacity: 0.4; }
          50% { transform: translateY(-4px); opacity: 1; }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        .scrollbar-thin::-webkit-scrollbar { width: 4px; }
        .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
        .scrollbar-thin::-webkit-scrollbar-thumb { background: var(--text-muted); border-radius: 2px; }

        .glow-on-hover {
          position: relative;
          transition: all 0.3s ease;
        }

        .glow-on-hover:hover {
          filter: drop-shadow(0 0 8px var(--accent));
        }

        /* Mobile sidebar overlay */
        .mobile-sidebar {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: 280px;
          z-index: 9999;
          transform: translateX(-100%);
          transition: transform 0.3s ease;
        }

        .mobile-sidebar.open {
          transform: translateX(0);
        }

        .mobile-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.7);
          z-index: 9998;
          backdrop-filter: blur(4px);
        }

        @media (min-width: 769px) {
          .mobile-sidebar,
          .mobile-overlay,
          .mobile-menu-btn {
            display: none !important;
          }
        }

        @media (max-width: 768px) {
          .desktop-sidebar,
          .desktop-right-panel {
            display: none !important;
          }
        }
      `}</style>

      {/* Custom Cursor - Desktop Only */}
      <motion.div
        className="custom-cursor"
        style={{
          left: cursorXSpring,
          top: cursorYSpring,
          x: -10,
          y: -10,
        }}
      />
      <motion.div
        className="cursor-dot"
        style={{
          left: cursorXSpring,
          top: cursorYSpring,
          x: -2,
          y: -2,
        }}
      />

      {/* Mouse Trail */}
      <AnimatePresence>
        {mouseTrail.map((point) => (
          <motion.div
            key={point.id}
            className="trail-dot"
            initial={{ opacity: 0.6, scale: 1, left: point.x, top: point.y }}
            animate={{ opacity: 0, scale: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            style={{
              x: -1.5,
              y: -1.5,
            }}
          />
        ))}
      </AnimatePresence>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {(showSidebar || showRightPanel) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mobile-overlay"
            onClick={() => {
              setShowSidebar(false);
              setShowRightPanel(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="relative z-10 flex items-center justify-between px-4 md:px-7 py-3.5 border-b"
        style={{
          background: 'rgba(3, 10, 15, 0.95)',
          borderColor: 'var(--border-active)',
          boxShadow: '0 0 40px rgba(0, 255, 170, 0.08)'
        }}
      >
        <div className="flex items-center gap-2 md:gap-4">
          {/* Mobile Menu Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowSidebar(!showSidebar)}
            className="mobile-menu-btn md:hidden p-2"
            style={{ color: 'var(--accent)' }}
          >
            <Menu size={20} />
          </motion.button>
          <motion.div
            whileHover={{ rotate: 360, scale: 1.2 }}
            transition={{ duration: 0.6, type: "spring" }}
            className="w-10 h-10"
          >
            <Shield className="w-full h-full" style={{
              color: 'var(--accent)',
              filter: 'drop-shadow(0 0 8px var(--accent))'
            }} />
          </motion.div>
          <div>
            <motion.div
              animate={{ textShadow: [
                '0 0 20px rgba(0,255,170,0.35)',
                '2px 0 0 rgba(255,51,85,0.5), -2px 0 0 rgba(0,170,255,0.5), 0 0 20px rgba(0,255,170,0.35)',
                '0 0 20px rgba(0,255,170,0.35)'
              ]}}
              transition={{ duration: 5, repeat: Infinity }}
              style={{
                fontFamily: 'Orbitron, sans-serif',
                fontSize: '14px',
                fontWeight: 900,
                color: 'var(--accent)',
                letterSpacing: '2px'
              }}
              className="md:text-lg md:tracking-[3px]"
            >
              CYBERSHIELD
            </motion.div>
            <div className="hidden md:block" style={{
              fontSize: '10px',
              color: 'var(--text-dim)',
              letterSpacing: '4px',
              textTransform: 'uppercase'
            }}>
              Security Intelligence AI
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-6">
          {[
            { label: 'AI ONLINE', color: 'var(--accent)', warn: false },
            { label: 'THREAT WATCH', color: 'var(--warning)', warn: true },
            { label: 'ENCRYPTED', color: 'var(--accent)', warn: false }
          ].map((status, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="hidden md:flex items-center gap-2"
              style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '1px' }}
            >
              <motion.div
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  background: status.color,
                  boxShadow: `0 0 8px ${status.color}`
                }}
              />
              <span className="hidden lg:inline">{status.label}</span>
            </motion.div>
          ))}

          {/* Mobile Stats Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowRightPanel(!showRightPanel)}
            className="md:hidden p-2"
            style={{ color: 'var(--accent)' }}
          >
            <Shield size={20} />
          </motion.button>
        </div>
      </motion.header>

      <div className="flex flex-1 overflow-hidden relative z-10">
        {/* Desktop Sidebar */}
        <motion.nav
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 150, damping: 20, delay: 0.2 }}
          className="desktop-sidebar w-56 flex-shrink-0 border-r p-5 overflow-y-auto scrollbar-thin flex flex-col gap-6"
          style={{ background: 'rgba(3, 10, 15, 0.9)', borderColor: 'var(--border)' }}
        >
          <div>
            <div style={{
              fontSize: '9px',
              color: 'var(--text-muted)',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '10px',
              paddingBottom: '6px',
              borderBottom: '1px solid var(--border)'
            }}>
              Threat Categories
            </div>
            {threats.map((threat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                whileHover={{
                  scale: 1.05,
                  x: 5,
                  background: 'var(--accent-glow)',
                  borderColor: 'var(--border)'
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => quickAsk(threat.query)}
                className="flex items-center gap-2 px-2.5 py-2 mb-1 rounded cursor-pointer border border-transparent transition-all"
                style={{ fontSize: '11px', color: 'var(--text-dim)' }}
              >
                <motion.span
                  whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.3 }}
                  transition={{ duration: 0.5 }}
                  style={{ fontSize: '14px', width: '18px', textAlign: 'center' }}
                >
                  {threat.icon}
                </motion.span>
                <span className="flex-1">{threat.name}</span>
                <span style={{
                  fontSize: '9px',
                  padding: '1px 6px',
                  borderRadius: '10px',
                  background: threat.badge === 'CRITICAL' ? 'rgba(255, 51, 85, 0.2)' : threat.badge === 'HIGH' ? 'rgba(255, 51, 85, 0.15)' : 'rgba(255, 170, 0, 0.1)',
                  color: threat.badge === 'CRITICAL' || threat.badge === 'HIGH' ? 'var(--danger)' : 'var(--warning)',
                  border: `1px solid ${threat.badge === 'CRITICAL' || threat.badge === 'HIGH' ? 'rgba(255, 51, 85, 0.3)' : 'rgba(255, 170, 0, 0.3)'}`
                }}>
                  {threat.badge}
                </span>
              </motion.div>
            ))}
          </div>

          <div>
            <div style={{
              fontSize: '9px',
              color: 'var(--text-muted)',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '10px',
              paddingBottom: '6px',
              borderBottom: '1px solid var(--border)'
            }}>
              Best Practices
            </div>
            {bestPractices.map((practice, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.05 }}
                whileHover={{
                  scale: 1.05,
                  x: 5,
                  background: 'var(--accent-glow)',
                  borderColor: 'var(--border)'
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => quickAsk(practice.query)}
                className="flex items-center gap-2 px-2.5 py-2 mb-1 rounded cursor-pointer border border-transparent"
                style={{ fontSize: '11px', color: 'var(--text-dim)' }}
              >
                <motion.span
                  whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.3 }}
                  transition={{ duration: 0.5 }}
                  style={{ fontSize: '14px', width: '18px', textAlign: 'center' }}
                >
                  {practice.icon}
                </motion.span>
                {practice.name}
              </motion.div>
            ))}
          </div>
        </motion.nav>

        {/* Chat Area - Where the magic (and excessive animations) happen */}
        <div className="flex-1 flex flex-col overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
          {/* Toolbar */}
          <div className="flex items-center justify-between px-5 py-2.5 border-b" style={{
            background: 'rgba(3, 10, 15, 0.7)',
            borderColor: 'var(--border)'
          }}>
            <div style={{
              fontFamily: 'Orbitron, sans-serif',
              fontSize: '11px',
              color: 'var(--text-dim)',
              letterSpacing: '3px'
            }}>
              // SECURE SESSION
            </div>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.1, borderColor: 'var(--accent-dim)', color: 'var(--accent)' }}
                whileTap={{ scale: 0.95 }}
                onClick={clearChat}
                className="px-2 md:px-2.5 py-1 border rounded flex items-center gap-1 md:gap-1.5 glow-on-hover"
                style={{
                  background: 'none',
                  borderColor: 'var(--border)',
                  color: 'var(--text-dim)',
                  fontSize: '9px',
                  letterSpacing: '0.5px',
                  fontFamily: 'Share Tech Mono, monospace'
                }}
              >
                <Trash2 size={11} /> <span className="hidden sm:inline">CLEAR</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1, borderColor: 'var(--accent-dim)', color: 'var(--accent)' }}
                whileTap={{ scale: 0.95 }}
                onClick={exportChat}
                className="px-2 md:px-2.5 py-1 border rounded flex items-center gap-1 md:gap-1.5 glow-on-hover"
                style={{
                  background: 'none',
                  borderColor: 'var(--border)',
                  color: 'var(--text-dim)',
                  fontSize: '9px',
                  letterSpacing: '0.5px',
                  fontFamily: 'Share Tech Mono, monospace'
                }}
              >
                <Download size={11} /> <span className="hidden sm:inline">EXPORT</span>
              </motion.button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 md:px-5 py-4 md:py-6 flex flex-col gap-3 md:gap-4 scrollbar-thin">
            {/* Welcome Message */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-2 md:gap-3.5"
            >
              <motion.div
                whileHover={{ rotate: [0, -15, 15, 0], scale: 1.2 }}
                className="w-8 h-8 md:w-9 md:h-9 rounded flex items-center justify-center flex-shrink-0 text-base md:text-lg border glow-on-hover"
                style={{
                  background: 'linear-gradient(135deg, rgba(0,255,170,0.1), rgba(0,255,170,0.05))',
                  borderColor: 'var(--border)'
                }}
              >
                🛡️
              </motion.div>
              <div className="flex-1 max-w-full md:max-w-2xl">
                <div className="flex items-center gap-2.5 mb-1.5">
                  <div style={{
                    fontFamily: 'Orbitron, sans-serif',
                    fontSize: '10px',
                    fontWeight: 700,
                    color: 'var(--accent)',
                    letterSpacing: '2px'
                  }}>
                    CYBERSHIELD AI
                  </div>
                  <div style={{ fontSize: '9px', color: 'var(--text-muted)' }}>
                    {new Date().toLocaleTimeString()}
                  </div>
                </div>
                <motion.div
                  whileHover={{ boxShadow: '0 0 20px var(--accent-glow)' }}
                  className="border rounded-tr-lg rounded-b-lg px-3 md:px-4 py-2.5 md:py-3.5 glow-on-hover text-xs md:text-sm" style={{
                  background: 'var(--bg-glass)',
                  borderColor: 'var(--border)',
                  lineHeight: '1.7'
                }}>
                  <span style={{
                    fontSize: '9px',
                    padding: '2px 8px',
                    borderRadius: '2px',
                    background: 'rgba(0,170,255,0.08)',
                    color: 'var(--info)',
                    border: '1px solid rgba(0,170,255,0.25)',
                    letterSpacing: '2px',
                    fontWeight: 'bold',
                    marginRight: '8px'
                  }}>
                    SYSTEM
                  </span>
                  CyberShield AI security intelligence system online.<br/><br/>
                  ▸ Comprehensive cybersecurity threat analysis<br/>
                  ▸ Defense strategies and implementation guidance<br/>
                  ▸ Best practices for security hardening<br/><br/>
                  <span style={{ color: 'var(--accent-dim)' }}>→ Select a threat category or ask any cybersecurity question.</span>
                </motion.div>
              </div>
            </motion.div>

            {/* Chat Messages */}
            <AnimatePresence>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ type: "spring", stiffness: 200, damping: 25 }}
                  className={`flex gap-2 md:gap-3.5 ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <motion.div
                    whileHover={{ rotate: [0, -15, 15, 0], scale: 1.2 }}
                    className="w-8 h-8 md:w-9 md:h-9 rounded flex items-center justify-center flex-shrink-0 text-base md:text-lg border glow-on-hover"
                    style={{
                      background: msg.type === 'user'
                        ? 'linear-gradient(135deg, rgba(0,170,255,0.1), rgba(0,170,255,0.05))'
                        : 'linear-gradient(135deg, rgba(0,255,170,0.1), rgba(0,255,170,0.05))',
                      borderColor: msg.type === 'user' ? 'rgba(0,170,255,0.2)' : 'var(--border)'
                    }}
                  >
                    {msg.type === 'user' ? '👤' : '🛡️'}
                  </motion.div>
                  <div className={`flex-1 max-w-full md:max-w-2xl ${msg.type === 'user' ? 'flex flex-col items-end' : ''}`}>
                    <div className={`flex items-center gap-2.5 mb-1.5 ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div style={{
                        fontFamily: 'Orbitron, sans-serif',
                        fontSize: '10px',
                        fontWeight: 700,
                        color: msg.type === 'user' ? 'var(--info)' : 'var(--accent)',
                        letterSpacing: '2px'
                      }}>
                        {msg.type === 'user' ? 'ANALYST' : 'CYBERSHIELD AI'}
                      </div>
                      <div style={{ fontSize: '9px', color: 'var(--text-muted)' }}>
                        {msg.time}
                      </div>
                    </div>
                    <motion.div
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      whileHover={{ boxShadow: msg.type === 'user' ? '0 0 20px rgba(0,170,255,0.2)' : '0 0 20px var(--accent-glow)' }}
                      className="border px-3 md:px-4 py-2.5 md:py-3.5 text-xs md:text-sm glow-on-hover"
                      style={{
                        background: msg.type === 'user' ? 'rgba(0, 170, 255, 0.04)' : 'var(--bg-glass)',
                        borderColor: msg.type === 'user' ? 'rgba(0, 170, 255, 0.15)' : 'var(--border)',
                        borderRadius: msg.type === 'user' ? '8px 0 8px 8px' : '0 8px 8px 8px',
                        lineHeight: '1.7',
                        color: msg.type === 'user' ? '#c8e8ff' : 'var(--text-primary)'
                      }}
                      dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }}
                    />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing Indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex gap-2 md:gap-3.5"
              >
                <div className="w-8 h-8 md:w-9 md:h-9 rounded flex items-center justify-center flex-shrink-0 text-base md:text-lg border"
                  style={{
                    background: 'linear-gradient(135deg, rgba(0,255,170,0.1), rgba(0,255,170,0.05))',
                    borderColor: 'var(--border)'
                  }}
                >
                  🛡️
                </div>
                <div className="flex items-center gap-1.5 px-3 md:px-4 py-2.5 md:py-3.5 border rounded-tr-lg rounded-b-lg" style={{
                  background: 'var(--bg-glass)',
                  borderColor: 'var(--border)'
                }}>
                  {[0, 1, 2].map(i => (
                    <motion.span
                      key={i}
                      animate={{
                        y: [0, -4, 0],
                        opacity: [0.4, 1, 0.4]
                      }}
                      transition={{
                        duration: 1.2,
                        repeat: Infinity,
                        delay: i * 0.2
                      }}
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: 'var(--accent)' }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="px-3 md:px-5 py-3 md:py-4 border-t" style={{
            background: 'rgba(3, 10, 15, 0.9)',
            borderColor: 'var(--border)'
          }}>
            {/* Quick Prompts */}
            <div className="flex gap-1.5 md:gap-2 mb-3 flex-wrap overflow-x-auto scrollbar-thin">
              {quickPrompts.map((prompt, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 + i * 0.05 }}
                  whileHover={{
                    scale: 1.05,
                    borderColor: 'var(--accent)',
                    color: 'var(--accent)',
                    background: 'var(--accent-glow)',
                    boxShadow: '0 0 10px var(--accent-glow)'
                  }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => quickAsk(prompt.query)}
                  className="px-2 md:px-3 py-1 border rounded flex-shrink-0 glow-on-hover"
                  style={{
                    fontSize: '9px',
                    borderColor: 'var(--border)',
                    background: 'none',
                    color: 'var(--text-dim)',
                    letterSpacing: '1px',
                    fontFamily: 'Share Tech Mono, monospace',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {prompt.icon} {prompt.text}
                </motion.button>
              ))}
            </div>

            {/* Input Row */}
            <div className="flex items-center gap-2 px-3 md:px-4 py-1 border rounded-md" style={{
              background: 'var(--bg-panel)',
              borderColor: 'var(--border)'
            }}>
              <motion.span
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ fontSize: '13px', color: 'var(--accent-dim)' }}
              >
                ❯
              </motion.span>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Query threat database..."
                className="flex-1 bg-transparent outline-none text-xs md:text-sm"
                style={{
                  fontFamily: 'Share Tech Mono, monospace',
                  color: 'var(--text-primary)',
                  caretColor: 'var(--accent)'
                }}
              />
              <motion.button
                whileHover={{
                  scale: 1.1,
                  background: 'linear-gradient(135deg, rgba(0,255,170,0.25), rgba(0,255,170,0.15))',
                  boxShadow: '0 0 20px var(--accent-glow-strong)'
                }}
                whileTap={{ scale: 0.9 }}
                onClick={() => sendMessage()}
                className="px-3 md:px-5 py-2 md:py-2.5 border rounded flex items-center gap-1.5 md:gap-2 glow-on-hover"
                style={{
                  fontFamily: 'Orbitron, sans-serif',
                  fontSize: '9px',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, rgba(0,255,170,0.15), rgba(0,255,170,0.08))',
                  borderColor: 'var(--accent-dim)',
                  color: 'var(--accent)',
                  letterSpacing: '1px'
                }}
              >
                <span className="hidden md:inline">SEND</span>
                <Send size={14} className="md:w-3 md:h-3" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Mobile Right Panel */}
        <motion.aside
          initial={{ x: 300 }}
          animate={{ x: showRightPanel ? 0 : 300 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed top-0 right-0 bottom-0 w-72 z-9999 p-5 overflow-y-auto scrollbar-thin flex flex-col gap-5 md:hidden"
          style={{ background: 'rgba(3, 10, 15, 0.98)', borderLeft: '1px solid var(--border)' }}
        >
          <div className="flex justify-between items-center mb-4">
            <div style={{
              fontFamily: 'Orbitron, sans-serif',
              fontSize: '12px',
              color: 'var(--accent)',
              letterSpacing: '2px'
            }}>
              SESSION STATS
            </div>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowRightPanel(false)}
              style={{ color: 'var(--accent)' }}
            >
              <X size={20} />
            </motion.button>
          </div>

          <div>
            <div style={{
              fontSize: '9px',
              color: 'var(--text-muted)',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '10px',
              paddingBottom: '6px',
              borderBottom: '1px solid var(--border)'
            }}>
              Statistics
            </div>
            <motion.div
              whileHover={{ scale: 1.05, boxShadow: '0 0 20px var(--accent-glow)' }}
              className="text-center p-3 border rounded mb-2 glow-on-hover"
              style={{
                background: 'var(--bg-glass)',
                borderColor: 'var(--border)'
              }}
            >
              <motion.div
                key={messageCount}
                initial={{ scale: 1.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
                style={{
                  fontFamily: 'Orbitron, sans-serif',
                  fontSize: '28px',
                  fontWeight: 900,
                  color: 'var(--accent)',
                  textShadow: '0 0 15px var(--accent-glow-strong)'
                }}
              >
                {messageCount}
              </motion.div>
              <div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '2px', marginTop: '4px' }}>
                QUERIES
              </div>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(255,170,0,0.3)' }}
              className="text-center p-3 border rounded glow-on-hover"
              style={{
                background: 'var(--bg-glass)',
                borderColor: 'var(--border)'
              }}
            >
              <motion.div
                key={threatCount}
                initial={{ scale: 1.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
                style={{
                  fontFamily: 'Orbitron, sans-serif',
                  fontSize: '28px',
                  fontWeight: 900,
                  color: 'var(--warning)',
                  textShadow: '0 0 15px rgba(255,170,0,0.3)'
                }}
              >
                {threatCount}
              </motion.div>
              <div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '2px', marginTop: '4px' }}>
                THREATS ANALYZED
              </div>
            </motion.div>
          </div>

          <div>
            <div style={{
              fontSize: '9px',
              color: 'var(--text-muted)',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '10px',
              paddingBottom: '6px',
              borderBottom: '1px solid var(--border)'
            }}>
              Live Activity
            </div>
            <AnimatePresence mode="popLayout">
              {activities.map((activity, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  whileHover={{ x: 5, background: 'var(--bg-glass)' }}
                  className="flex items-start gap-2 py-1.5 border-b"
                  style={{
                    fontSize: '10px',
                    color: 'var(--text-dim)',
                    borderColor: 'var(--border)'
                  }}
                >
                  <motion.div
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0"
                    style={{
                      background: activity.type === 'danger' ? 'var(--danger)'
                        : activity.type === 'warn' ? 'var(--warning)'
                        : 'var(--accent)'
                    }}
                  />
                  <div>{activity.text}</div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div>
            <div style={{
              fontSize: '9px',
              color: 'var(--text-muted)',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '10px',
              paddingBottom: '6px',
              borderBottom: '1px solid var(--border)'
            }}>
              Threat Level
            </div>
            <motion.div
              animate={{
                scale: [1, 1.02, 1],
                boxShadow: [
                  '0 0 10px rgba(255,51,85,0.2)',
                  '0 0 20px rgba(255,51,85,0.4)',
                  '0 0 10px rgba(255,51,85,0.2)'
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
              whileHover={{ scale: 1.05 }}
              className="text-center p-3 border rounded glow-on-hover"
              style={{
                background: 'var(--bg-glass)',
                borderColor: 'var(--border)'
              }}
            >
              <div style={{
                fontFamily: 'Orbitron, sans-serif',
                fontSize: '16px',
                fontWeight: 900,
                color: 'var(--danger)',
                textShadow: '0 0 15px rgba(255,51,85,0.3)'
              }}>
                ELEVATED
              </div>
              <div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '2px', marginTop: '4px' }}>
                GLOBAL STATUS
              </div>
            </motion.div>
          </div>
        </motion.aside>

        {/* Desktop Right Panel */}
        <motion.aside
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 150, damping: 20, delay: 0.4 }}
          className="desktop-right-panel w-52 flex-shrink-0 border-l px-3.5 py-5 flex flex-col gap-5 overflow-y-auto scrollbar-thin"
          style={{ background: 'rgba(3, 10, 15, 0.9)', borderColor: 'var(--border)' }}
        >
          <div>
            <div style={{
              fontSize: '9px',
              color: 'var(--text-muted)',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '10px',
              paddingBottom: '6px',
              borderBottom: '1px solid var(--border)'
            }}>
              Session Stats
            </div>
            <motion.div
              whileHover={{ scale: 1.05, boxShadow: '0 0 20px var(--accent-glow)' }}
              className="text-center p-3 border rounded mb-2 glow-on-hover"
              style={{
                background: 'var(--bg-glass)',
                borderColor: 'var(--border)'
              }}
            >
              <motion.div
                key={messageCount}
                initial={{ scale: 1.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
                style={{
                  fontFamily: 'Orbitron, sans-serif',
                  fontSize: '22px',
                  fontWeight: 900,
                  color: 'var(--accent)',
                  textShadow: '0 0 15px var(--accent-glow-strong)'
                }}
              >
                {messageCount}
              </motion.div>
              <div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '2px', marginTop: '4px' }}>
                QUERIES
              </div>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(255,170,0,0.3)' }}
              className="text-center p-3 border rounded glow-on-hover"
              style={{
                background: 'var(--bg-glass)',
                borderColor: 'var(--border)'
              }}
            >
              <motion.div
                key={threatCount}
                initial={{ scale: 1.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
                style={{
                  fontFamily: 'Orbitron, sans-serif',
                  fontSize: '22px',
                  fontWeight: 900,
                  color: 'var(--warning)',
                  textShadow: '0 0 15px rgba(255,170,0,0.3)'
                }}
              >
                {threatCount}
              </motion.div>
              <div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '2px', marginTop: '4px' }}>
                THREATS ANALYZED
              </div>
            </motion.div>
          </div>

          <div>
            <div style={{
              fontSize: '9px',
              color: 'var(--text-muted)',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '10px',
              paddingBottom: '6px',
              borderBottom: '1px solid var(--border)'
            }}>
              Live Activity
            </div>
            <AnimatePresence mode="popLayout">
              {activities.map((activity, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex items-start gap-2 py-1.5 border-b"
                  style={{
                    fontSize: '10px',
                    color: 'var(--text-dim)',
                    borderColor: 'var(--border)'
                  }}
                >
                  <motion.div
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0"
                    style={{
                      background: activity.type === 'danger' ? 'var(--danger)'
                        : activity.type === 'warn' ? 'var(--warning)'
                        : 'var(--accent)'
                    }}
                  />
                  <div>{activity.text}</div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div>
            <div style={{
              fontSize: '9px',
              color: 'var(--text-muted)',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '10px',
              paddingBottom: '6px',
              borderBottom: '1px solid var(--border)'
            }}>
              Threat Level
            </div>
            <motion.div
              animate={{
                scale: [1, 1.02, 1],
                boxShadow: [
                  '0 0 10px rgba(255,51,85,0.2)',
                  '0 0 20px rgba(255,51,85,0.4)',
                  '0 0 10px rgba(255,51,85,0.2)'
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-center p-3 border rounded"
              style={{
                background: 'var(--bg-glass)',
                borderColor: 'var(--border)'
              }}
            >
              <div style={{
                fontFamily: 'Orbitron, sans-serif',
                fontSize: '14px',
                fontWeight: 900,
                color: 'var(--danger)',
                textShadow: '0 0 15px rgba(255,51,85,0.3)'
              }}>
                ELEVATED
              </div>
              <div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '2px', marginTop: '4px' }}>
                GLOBAL STATUS
              </div>
            </motion.div>
          </div>
        </motion.aside>
      </div>

      {/* Made by SWETA - Bottom Right Corner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5 }}
        className="fixed bottom-3 right-3 md:bottom-4 md:right-4 z-50"
        style={{
          fontFamily: 'Orbitron, sans-serif',
          fontSize: '9px',
          color: 'var(--text-dim)',
          letterSpacing: '2px',
          padding: '6px 12px',
          background: 'rgba(3, 10, 15, 0.8)',
          border: '1px solid var(--border)',
          borderRadius: '4px',
          backdropFilter: 'blur(8px)'
        }}
      >
        <motion.span
          animate={{
            color: ['var(--text-dim)', 'var(--accent)', 'var(--text-dim)']
          }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          MADE BY SWETA
        </motion.span>
      </motion.div>
    </div>
  );
}

function formatMessage(text: string): string {
  let formatted = text;
  formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--accent)">$1</strong>');
  formatted = formatted.replace(/`([^`]+)`/g, '<code style="background:rgba(0,255,170,0.08);padding:2px 6px;border-radius:2px;color:var(--accent-dim);font-family:Share Tech Mono,monospace;font-size:12px">$1</code>');
  formatted = formatted.replace(/^### (.+)$/gm, '<div style="font-family:Orbitron,sans-serif;font-size:12px;font-weight:700;color:var(--accent);letter-spacing:2px;margin:12px 0 6px">$1</div>');
  formatted = formatted.replace(/^## (.+)$/gm, '<div style="font-family:Orbitron,sans-serif;font-size:13px;font-weight:700;color:var(--accent);letter-spacing:2px;margin:14px 0 6px">$1</div>');
  formatted = formatted.replace(/^[•▸\-\*] (.+)$/gm, '<div style="padding-left:16px;margin:4px 0">▸ $1</div>');
  formatted = formatted.replace(/^\d+\. (.+)$/gm, '<div style="padding-left:16px;margin:4px 0;color:var(--accent-dim)">$1</div>');
  formatted = formatted.replace(/\n/g, '<br>');
  return formatted;
}

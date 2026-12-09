import { AppLanguage } from "./types";

export const LANGUAGE_LABELS: Record<AppLanguage, { short: string; label: string }> = {
  en: { short: "EN", label: "English" },
  hinglish: { short: "Hinglish", label: "Hinglish" },
  hi: { short: "हिंदी", label: "हिंदी (Hindi)" },
};

export interface TranslationDict {
  tagline: string;
  howItWorks: string;
  rateCard: string;
  samplePlan: string;
  heroSteps: [string, string, string, string];
  heroTitleBefore: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  heroWorkflowLabel: string;
  heroMaxRounds: string;
  heroFlowCaption: string;
  heroHardCap: string;
  formTitle: string;
  formSubtitle: string;
  quickCheck: string;
  group1: string;
  group2: string;
  group3: string;
  group4: string;
  eventDate: string;
  city: string;
  budgetCap: string;
  expectedGuests: string;
  cityTier: string;
  budgetNote: string;
  estBenchmark: string;
  yourCap: string;
  difference: string;
  belowBenchmark: string;
  headroom: string;
  editRateCard: string;
  rateDisclaimer: string;
  setting: string;
  indoor: string;
  outdoor: string;
  mixed: string;
  venueCapacity: string;
  venueCapacityPlaceholder: string;
  voiceBrief: string;
  listening: string;
  notesPlaceholder: string;
  notesHint: string;
  conveneBtn: string;
  conveneLoading: string;
  conveneSub: string;
  meetCouncil: string;
  collaboratingAgents: string;
  standby: string;
  active: string;
  ready: string;
  councilInSession: string;
  activeRound: string;
  hearDebate: string;
  stopAudio: string;
  viewBlueprint: string;
  workflowProgress: string;
  timelineTitle: string;
  liveStatus: string;
  revisionHistory: string;
  deliberating: string;
  deliberatingSub: string;
  councilApproved: string;
  sampleBadge: string;
  notApproved: string;
  capNotChecked: string;
  councilDebateBtn: string;
  copySummary: string;
  copiedSummary: string;
  exportJson: string;
  sharePlan: string;
  linkCopied: string;
  startAnother: string;
  survivalScore: string;
  scenariosPassed: string;
  scoreDisclaimer: string;
  top3Vuln: string;
  whatIfTitle: string;
  applyWhatIf: string;
  budgetTitle: string;
  allocatedEst: string;
  remainingCap: string;
  scheduleTitle: string;
  scheduleSub: string;
  checklistTitle: string;
  checklistSub: string;
  riskTitle: string;
  riskSub: string;
}

export const TRANSLATIONS: Record<AppLanguage, TranslationDict> = {
  en: {
    tagline: "Pehle bahas, phir party.",
    howItWorks: "How It Works",
    rateCard: "Rate Card",
    samplePlan: "Sample Plan",
    heroSteps: ["Plan", "Debate", "Validate", "Simulate"],
    heroTitleBefore: "Your event deserves a plan that ",
    heroTitleHighlight: "survives reality",
    heroSubtitle:
      "Three AI agents. One event plan. Zero blind assumptions. Every schedule, rupee, and backup is challenged before the first guest arrives.",
    heroWorkflowLabel: "Connected Council Workflow",
    heroMaxRounds: "Up to 3 Debate Rounds",
    heroFlowCaption: "Sutradhar → Karyakarta → Nuksdaar → Improved Plan",
    heroHardCap: "Hard INR Cap Enforced",
    formTitle: "Let's set the stage.",
    formSubtitle:
      "Tell the Council what you're planning. Nuksdaar will challenge unrealistic assumptions before the planning begins.",
    quickCheck: "Quick Input Check",
    group1: "1. Event Details",
    group2: "2. Scale & Budget",
    group3: "3. Venue & Environment",
    group4: "4. Special Instructions",
    eventDate: "Event Date",
    city: "City",
    budgetCap: "Budget Cap (INR)",
    expectedGuests: "Expected Guests",
    cityTier: "City Tier",
    budgetNote: "Your budget is the maximum spending limit, not a spending target.",
    estBenchmark: "Estimated Benchmark",
    yourCap: "Your Budget Cap",
    difference: "Difference",
    belowBenchmark: "below",
    headroom: "headroom",
    editRateCard: "Edit Rate Card",
    rateDisclaimer: "Rate-card values are editable planning estimates, not vendor quotes.",
    setting: "Setting",
    indoor: "Indoor",
    outdoor: "Outdoor",
    mixed: "Mixed",
    venueCapacity: "Venue Capacity (Optional)",
    venueCapacityPlaceholder: "Leave blank if unknown",
    voiceBrief: "Voice Brief (EN/Hinglish)",
    listening: "Listening...",
    notesPlaceholder:
      "Tell the Council about your event vision, activities, food preferences, special requirements, or anything it should consider...",
    notesHint: "Supports English and Hinglish instructions.",
    conveneBtn: "Convene the Council",
    conveneLoading: "Convening the Council...",
    conveneSub: "Let the agents challenge, plan, and stress-test your event.",
    meetCouncil: "Meet the Council",
    collaboratingAgents: "3 Collaborating Agents",
    standby: "Standby",
    active: "Active",
    ready: "Ready",
    councilInSession: "Jugaad Council is in session.",
    activeRound: "Active Round",
    hearDebate: "Hear Debate",
    stopAudio: "Stop Audio",
    viewBlueprint: "View Final Blueprint",
    workflowProgress: "Council Workflow Progress",
    timelineTitle: "Agent Activity Timeline",
    liveStatus: "Live Status",
    revisionHistory: "Revision History & Round Diff",
    deliberating: "Agents are deliberating...",
    deliberatingSub:
      "Messages from Sutradhar, Karyakarta, and Nuksdaar will appear here as each stage completes.",
    councilApproved: "Council Approved",
    sampleBadge: "Sample Plan (Demonstration Data)",
    notApproved: "Not Approved (Max 3 Rounds)",
    capNotChecked: "capacity not checked",
    councilDebateBtn: "Council Debate",
    copySummary: "Copy Summary",
    copiedSummary: "Copied Summary",
    exportJson: "Export JSON",
    sharePlan: "Share Plan",
    linkCopied: "Link Copied!",
    startAnother: "Start Another Plan",
    survivalScore: "Survival Score",
    scenariosPassed: "simulated scenarios passed.",
    scoreDisclaimer:
      "This score represents performance in simulated scenarios. It is not a prediction or probability of real-world success.",
    top3Vuln: "Top 3 Vulnerabilities",
    whatIfTitle: "What-If Resilience Stress Tester",
    applyWhatIf: "Apply What-If Overrides",
    budgetTitle: "Budget Breakdown (Estimated INR)",
    allocatedEst: "Allocated (Est.)",
    remainingCap: "Remaining Cap",
    scheduleTitle: "Event Schedule",
    scheduleSub: "Buffer-verified timeline with clear ownership.",
    checklistTitle: "Execution Checklist",
    checklistSub: "Click items to track pre-event readiness.",
    riskTitle: "Risk Register & Deterministic Audit",
    riskSub: "Automated validator results and Nuksdaar's final risk notes.",
  },
  hinglish: {
    tagline: "Pehle bahas, phir party.",
    howItWorks: "Kaise Kaam Karta Hai",
    rateCard: "Rate Card",
    samplePlan: "Sample Plan",
    heroSteps: ["Plan", "Bahas", "Check", "Simulate"],
    heroTitleBefore: "Aapka event aisa ho jo ",
    heroTitleHighlight: "reality mein tik sake",
    heroSubtitle:
      "Teen AI agents. Ek solid event plan. Zero blind assumptions. Pehle guest ke aane se pehle har schedule, budget aur backup test hota hai.",
    heroWorkflowLabel: "Connected Council Workflow",
    heroMaxRounds: "Max 3 Debate Rounds",
    heroFlowCaption: "Sutradhar → Karyakarta → Nuksdaar → Improved Plan",
    heroHardCap: "Hard INR Cap Enforced",
    formTitle: "Chaliye stage set karte hain.",
    formSubtitle:
      "Council ko batayein aap kya plan kar rahe hain. Nuksdaar shuruat se hi unrealistic assumptions ko challenge karega.",
    quickCheck: "Quick Input Check",
    group1: "1. Event ki Details",
    group2: "2. Scale aur Budget",
    group3: "3. Venue aur Environment",
    group4: "4. Special Instructions",
    eventDate: "Event Date",
    city: "City / Shehar",
    budgetCap: "Budget Limit (INR)",
    expectedGuests: "Expected Guests",
    cityTier: "City Tier",
    budgetNote: "Aapka budget maximum limit hai, kharch karne ka target nahi.",
    estBenchmark: "Estimated Benchmark",
    yourCap: "Aapka Budget Cap",
    difference: "Fark",
    belowBenchmark: "kam hai",
    headroom: "extra buffer",
    editRateCard: "Rate Card Badlein",
    rateDisclaimer: "Rate-card values planning estimates hain, final vendor quotes nahi.",
    setting: "Venue Type",
    indoor: "Indoor",
    outdoor: "Outdoor",
    mixed: "Mixed",
    venueCapacity: "Venue Capacity (Optional)",
    venueCapacityPlaceholder: "Agar pata nahi toh khali chhodein",
    voiceBrief: "Voice Brief (EN/Hinglish)",
    listening: "Sun raha hoon...",
    notesPlaceholder:
      "Council ko apna event vision, activities, khane ki preference ya koi khas requirement batayein...",
    notesHint: "English aur Hinglish dono mein bol ya likh sakte hain.",
    conveneBtn: "Council Bulayein",
    conveneLoading: "Council bahas kar rahi hai...",
    conveneSub: "Agents ko plan challenge, revise aur stress-test karne dein.",
    meetCouncil: "Council se Miliye",
    collaboratingAgents: "3 Collaborating Agents",
    standby: "Standby",
    active: "Active",
    ready: "Ready",
    councilInSession: "Jugaad Council ki baithak shuru hai.",
    activeRound: "Active Round",
    hearDebate: "Bahas Sunein",
    stopAudio: "Audio Rokein",
    viewBlueprint: "Final Blueprint Dekhein",
    workflowProgress: "Council Workflow Progress",
    timelineTitle: "Agent Activity Timeline",
    liveStatus: "Live Status",
    revisionHistory: "Revision History aur Round Diff",
    deliberating: "Agents bahas kar rahe hain...",
    deliberatingSub:
      "Jaise-jaise har step complete hoga, Sutradhar, Karyakarta aur Nuksdaar ke messages yahan dikhenge.",
    councilApproved: "Council Approved",
    sampleBadge: "Sample Plan (Demo Data)",
    notApproved: "Not Approved (Max 3 Rounds)",
    capNotChecked: "capacity not checked",
    councilDebateBtn: "Council Bahas",
    copySummary: "Summary Copy Karein",
    copiedSummary: "Copy Ho Gaya!",
    exportJson: "JSON Download",
    sharePlan: "Plan Share Karein",
    linkCopied: "Link Copy Hua!",
    startAnother: "Naya Plan Banayein",
    survivalScore: "Survival Score",
    scenariosPassed: "simulated scenarios pass hue.",
    scoreDisclaimer:
      "Yeh score simulated scenarios ka result hai, real-world guarantee nahi.",
    top3Vuln: "Top 3 Kamzoriyan (Weak Points)",
    whatIfTitle: "What-If Resilience Stress Tester",
    applyWhatIf: "What-If Changes Lagayein",
    budgetTitle: "Budget Breakdown (Estimated INR)",
    allocatedEst: "Allocated (Est.)",
    remainingCap: "Bacha Hua Cap",
    scheduleTitle: "Event Schedule",
    scheduleSub: "Buffer-checked timeline har owner ke saath.",
    checklistTitle: "Execution Checklist",
    checklistSub: "Taiyari track karne ke liye items par click karein.",
    riskTitle: "Risk Register aur Code Audit",
    riskSub: "Automated validators aur Nuksdaar ke final risk notes.",
  },
  hi: {
    tagline: "पहले बहस, फिर पार्टी।",
    howItWorks: "यह कैसे काम करता है",
    rateCard: "रेट कार्ड",
    samplePlan: "सैंपल प्लान",
    heroSteps: ["योजना", "बहस", "जाँच", "सिमुलेशन"],
    heroTitleBefore: "आपके इवेंट की योजना ऐसी हो जो ",
    heroTitleHighlight: "हकीकत में टिक सके",
    heroSubtitle:
      "तीन AI एजेंट। एक सटीक इवेंट प्लान। पहले मेहमान के आने से पहले हर शेड्यूल, बजट और बैकअप की कड़ी जाँच होती है।",
    heroWorkflowLabel: "काउंसिल कार्यप्रणाली",
    heroMaxRounds: "अधिकतम 3 बहस राउंड",
    heroFlowCaption: "सूत्रधार → कार्यकर्ता → नुक़्सदार → बेहतर योजना",
    heroHardCap: "सख्त INR बजट सीमा",
    formTitle: "आइए मंच तैयार करें।",
    formSubtitle:
      "काउंसिल को बताएं कि आप क्या आयोजित कर रहे हैं। नुक़्सदार योजना शुरू होने से पहले ही कमियों को पकड़ेगा।",
    quickCheck: "त्वरित जाँच",
    group1: "1. इवेंट का विवरण",
    group2: "2. मेहमान और बजट",
    group3: "3. स्थान और वातावरण",
    group4: "4. विशेष निर्देश",
    eventDate: "इवेंट की तारीख",
    city: "शहर",
    budgetCap: "अधिकतम बजट (INR)",
    expectedGuests: "अनुमानित मेहमान",
    cityTier: "शहर श्रेणी",
    budgetNote: "आपका बजट खर्च की अधिकतम सीमा है, लक्ष्य नहीं।",
    estBenchmark: "अनुमानित बेंचमार्क",
    yourCap: "आपका बजट कैप",
    difference: "अंतर",
    belowBenchmark: "कम है",
    headroom: "अतिरिक्त गुंजाइश",
    editRateCard: "रेट कार्ड बदलें",
    rateDisclaimer: "रेट-कार्ड के मूल्य केवल अनुमान हैं, वास्तविक विक्रेता कोटेशन नहीं।",
    setting: "स्थान का प्रकार",
    indoor: "इनडोर",
    outdoor: "आउटडोर",
    mixed: "मिक्स्ड",
    venueCapacity: "स्थान की क्षमता (वैकल्पिक)",
    venueCapacityPlaceholder: "यदि ज्ञात न हो तो खाली छोड़ें",
    voiceBrief: "वॉइस ब्रीफ (EN/Hinglish)",
    listening: "सुन रहा हूँ...",
    notesPlaceholder:
      "काउंसिल को अपने इवेंट का विज़न, गतिविधियाँ, भोजन की पसंद या विशेष आवश्यकताएं बताएं...",
    notesHint: "अंग्रेज़ी और हिंग्लिश निर्देश समर्थित हैं।",
    conveneBtn: "काउंसिल की बैठक बुलाएं",
    conveneLoading: "काउंसिल चर्चा कर रही है...",
    conveneSub: "एजेंट्स को अपनी योजना की जाँच और स्ट्रेस-टेस्ट करने दें।",
    meetCouncil: "काउंसिल से मिलें",
    collaboratingAgents: "3 सहयोगी एजेंट",
    standby: "तैयार",
    active: "सक्रिय",
    ready: "पूर्ण",
    councilInSession: "जुगाड़ काउंसिल का सत्र चल रहा है।",
    activeRound: "वर्तमान राउंड",
    hearDebate: "बहस सुनें",
    stopAudio: "ऑडियो रोकें",
    viewBlueprint: "अंतिम ब्लूप्रिंट देखें",
    workflowProgress: "काउंसिल प्रगति",
    timelineTitle: "एजेंट गतिविधि समयरेखा",
    liveStatus: "लाइव स्थिति",
    revisionHistory: "संशोधन इतिहास और अंतर",
    deliberating: "एजेंट विचार-विमर्श कर रहे हैं...",
    deliberatingSub:
      "प्रत्येक चरण पूरा होने पर सूत्रधार, कार्यकर्ता और नुक़्सदार के संदेश यहाँ दिखाई देंगे।",
    councilApproved: "काउंसिल द्वारा स्वीकृत",
    sampleBadge: "सैंपल प्लान (डेमो डेटा)",
    notApproved: "स्वीकृत नहीं (अधिकतम 3 राउंड)",
    capNotChecked: "capacity not checked",
    councilDebateBtn: "काउंसिल बहस",
    copySummary: "सारांश कॉपी करें",
    copiedSummary: "कॉपी हो गया!",
    exportJson: "JSON डाउनलोड",
    sharePlan: "प्लान शेयर करें",
    linkCopied: "लिंक कॉपी हुआ!",
    startAnother: "नया प्लान बनाएं",
    survivalScore: "सर्वाइवल स्कोर",
    scenariosPassed: "सिमुलेटेड परिस्थितियों में सफल।",
    scoreDisclaimer:
      "यह स्कोर सिमुलेटेड परिस्थितियों के प्रदर्शन को दर्शाता है, वास्तविक सफलता की भविष्यवाणी नहीं है।",
    top3Vuln: "शीर्ष 3 कमजोरियां",
    whatIfTitle: "What-If लचीलापन परीक्षक",
    applyWhatIf: "What-If बदलाव लागू करें",
    budgetTitle: "बजट विभाजन (अनुमानित INR)",
    allocatedEst: "आवंटित (अनुमानित)",
    remainingCap: "शेष बजट",
    scheduleTitle: "इवेंट शेड्यूल",
    scheduleSub: "स्पष्ट जिम्मेदारी और बफर समय के साथ समयरेखा।",
    checklistTitle: "कार्यकारी चेकलिस्ट",
    checklistSub: "तैयारी ट्रैक करने के लिए आइटम पर क्लिक करें।",
    riskTitle: "जोखिम रजिस्टर और ऑडिट",
    riskSub: "स्वचालित जांच परिणाम और नुक़्सदार के अंतिम सुझाव।",
  },
};

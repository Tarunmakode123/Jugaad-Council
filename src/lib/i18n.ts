import { AppLanguage } from "./types";

export const LANGUAGE_LABELS: Record<AppLanguage, { short: string; label: string }> = {
  en: { short: "EN", label: "English" },
  hinglish: { short: "Hinglish", label: "Hinglish" },
  hi: { short: "हिंदी", label: "हिंदी (Hindi)" },
};

export const TRANSLATIONS: Record<
  AppLanguage,
  {
    tagline: string;
    howItWorks: string;
    rateCard: string;
    samplePlan: string;
    heroSteps: [string, string, string, string];
    heroTitleBefore: string;
    heroTitleHighlight: string;
    heroSubtitle: string;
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
    setting: string;
    venueCapacity: string;
    conveneBtn: string;
    conveneLoading: string;
    conveneSub: string;
    meetCouncil: string;
    collaboratingAgents: string;
    councilInSession: string;
    activeRound: string;
    hearDebate: string;
    stopAudio: string;
    viewBlueprint: string;
  }
> = {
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
    setting: "Setting",
    venueCapacity: "Venue Capacity (Optional)",
    conveneBtn: "Convene the Council",
    conveneLoading: "Convening the Council...",
    conveneSub: "Let the agents challenge, plan, and stress-test your event.",
    meetCouncil: "Meet the Council",
    collaboratingAgents: "3 Collaborating Agents",
    councilInSession: "Jugaad Council is in session.",
    activeRound: "Active Round",
    hearDebate: "Hear Debate",
    stopAudio: "Stop Audio",
    viewBlueprint: "View Final Blueprint",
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
    setting: "Venue Type",
    venueCapacity: "Venue Capacity (Optional)",
    conveneBtn: "Council Bulayein",
    conveneLoading: "Council bahas kar rahi hai...",
    conveneSub: "Agents ko plan challenge, revise aur stress-test karne dein.",
    meetCouncil: "Council se Miliye",
    collaboratingAgents: "3 Collaborating Agents",
    councilInSession: "Jugaad Council ki baithak shuru hai.",
    activeRound: "Active Round",
    hearDebate: "Bahas Sunein",
    stopAudio: "Audio Rokein",
    viewBlueprint: "Final Blueprint Dekhein",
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
    setting: "स्थान का प्रकार",
    venueCapacity: "स्थान की क्षमता (वैकल्पिक)",
    conveneBtn: "काउंसिल की बैठक बुलाएं",
    conveneLoading: "काउंसिल चर्चा कर रही है...",
    conveneSub: "एजेंट्स को अपनी योजना की जाँच और स्ट्रेस-टेस्ट करने दें।",
    meetCouncil: "काउंसिल से मिलें",
    collaboratingAgents: "3 सहयोगी एजेंट",
    councilInSession: "जुगाड़ काउंसिल का सत्र चल रहा है।",
    activeRound: "वर्तमान राउंड",
    hearDebate: "बहस सुनें",
    stopAudio: "ऑडियो रोकें",
    viewBlueprint: "अंतिम ब्लूप्रिंट देखें",
  },
};

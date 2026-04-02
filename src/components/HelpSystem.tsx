import React, { useState, createContext, useContext, useEffect } from 'react';
import { Info, X, BookOpen, Lightbulb, Target, ArrowRight } from 'lucide-react';

// --- Context for Help Drawer ---
export const HelpContext = createContext<any>(null);

export const HelpProvider = ({ children }: { children: React.ReactNode }) => {
  const [drawerContent, setDrawerContent] = useState<any>(null);
  return (
    <HelpContext.Provider value={{ drawerContent, setDrawerContent }}>
      {children}
      <HelpDrawer content={drawerContent} onClose={() => setDrawerContent(null)} />
    </HelpContext.Provider>
  );
};

export const useHelp = () => useContext(HelpContext);

// --- Components ---

export const Tooltip = ({ children, content }: { children: React.ReactNode, content: string }) => {
  return (
    <div className="relative group flex items-center">
      {children}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-64 p-2 bg-slate-800 text-white text-xs rounded shadow-lg z-50 pointer-events-none">
        {content}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
      </div>
    </div>
  );
};

export const InfoIcon = ({ title, quickHelp, detailedHelp, derivedFrom }: any) => {
  const { setDrawerContent } = useHelp();
  
  return (
    <Tooltip content={quickHelp}>
      <button 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDrawerContent({ title, quickHelp, detailedHelp, derivedFrom });
        }}
        className="ml-1.5 text-slate-400 hover:text-indigo-500 transition-colors focus:outline-none"
        aria-label="More information"
      >
        <Info className="w-4 h-4" />
      </button>
    </Tooltip>
  );
};

export const HelpDrawer = ({ content, onClose }: { content: any, onClose: () => void }) => {
  if (!content) return null;

  return (
    <>
      <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-white shadow-2xl z-50 transform transition-transform flex flex-col">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-500" />
            Help & Context
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 bg-white rounded-md border shadow-sm">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">
          <h4 className="text-lg font-bold text-slate-900 mb-4">{content.title}</h4>
          
          <div className="mb-6">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Quick Summary</h5>
            <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">{content.quickHelp}</p>
          </div>

          {content.derivedFrom && (
            <div className="mb-6">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Source / Dependency</h5>
              <div className="flex items-start gap-2 text-sm text-indigo-700 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                <Target className="w-4 h-4 mt-0.5 shrink-0" />
                <p><strong>Derived from:</strong> {content.derivedFrom}</p>
              </div>
            </div>
          )}

          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Detailed Explanation</h5>
            <div className="text-sm text-slate-600 space-y-3 leading-relaxed">
              {content.detailedHelp.split('\n').map((para: string, i: number) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export const OnboardingPanel = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl p-5 mb-6 relative overflow-hidden">
      <button 
        onClick={() => setIsVisible(false)}
        className="absolute top-4 right-4 text-indigo-400 hover:text-indigo-700"
      >
        <X className="w-5 h-5" />
      </button>
      
      <div className="flex items-start gap-4">
        <div className="bg-indigo-100 p-2.5 rounded-xl shrink-0">
          <Lightbulb className="w-6 h-6 text-indigo-600" />
        </div>
        <div>
          <h2 className="text-base font-bold text-indigo-900 mb-1">Welcome to the SEO Intelligence Workflow</h2>
          <p className="text-sm text-indigo-700 mb-4 max-w-2xl">
            This tool helps you research, analyze, and optimize content for modern search engines. Follow these steps for the best results:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-white/60 p-3 rounded-lg border border-indigo-100/50">
              <div className="text-xs font-bold text-indigo-800 mb-1">Step 1: Discover (Mode A & C)</div>
              <p className="text-xs text-slate-600">Use <strong>Keyword Research</strong> or <strong>Topic Cluster</strong> to find high-value, low-competition topics and plan your campaign.</p>
            </div>
            <div className="bg-white/60 p-3 rounded-lg border border-indigo-100/50">
              <div className="text-xs font-bold text-indigo-800 mb-1">Step 2: Analyze (Mode B)</div>
              <p className="text-xs text-slate-600">Use <strong>SERP Analysis</strong> to dissect top competitors for a specific keyword and generate a prompt to write better content.</p>
            </div>
            <div className="bg-white/60 p-3 rounded-lg border border-indigo-100/50">
              <div className="text-xs font-bold text-indigo-800 mb-1">Step 3: Optimize (Mode D)</div>
              <p className="text-xs text-slate-600">Use <strong>AI Overview</strong> to update your existing articles so they rank better in AI-generated search summaries.</p>
            </div>
            <div className="bg-white/60 p-3 rounded-lg border border-indigo-100/50 flex items-center">
              <p className="text-xs text-slate-600 italic">
                Hover over any <Info className="w-3 h-3 inline text-slate-400 mx-0.5" /> icon to learn more about inputs, functions, and generated outputs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Help Data Dictionaries ---

export const helpData = {
  modes: {
    A: {
      title: "Keyword Research (Mode A)",
      quickHelp: "Discovers long-tail keywords and content gaps. Use when planning new content.",
      detailedHelp: "What it does: Generates a list of low-competition, high-value keywords based on a broad topic.\n\nInputs needed: Topic, Industry, Target Market.\n\nOutput: A strategic table of keywords, search intent, and quick-win recommendations.\n\nWhen to use: Use this at the very beginning of your content strategy to find 'Blue Ocean' topics before you start writing."
    },
    B: {
      title: "SERP Analysis (Mode B)",
      quickHelp: "Analyzes top Google results to find competitor gaps. Use when writing a specific article.",
      detailedHelp: "What it does: Simulates a deep analysis of the top-ranking pages for a specific keyword to find their weaknesses.\n\nInputs needed: Target Keyword, Search Intent, Target Market.\n\nOutput: Competitor analysis, content gaps, recommended headings, and a ready-to-use JSON prompt for AI writers.\n\nWhen to use: Use this when you have chosen a keyword and are ready to outline or write the article."
    },
    C: {
      title: "Topic Cluster (Mode C)",
      quickHelp: "Creates a massive content plan for campaigns. Use for long-term SEO strategy.",
      detailedHelp: "What it does: Generates 50+ interconnected topic ideas mapped to the marketing funnel (TOFU/MOFU/BOFU).\n\nInputs needed: Campaign Description, Target User, Target Market.\n\nOutput: A massive table of content ideas and internal linking strategies.\n\nWhen to use: Use this when planning a quarter's worth of content or launching a new product category."
    },
    D: {
      title: "AI Overview (Mode D)",
      quickHelp: "Optimizes existing content for AI search engines. Use to update old articles.",
      detailedHelp: "What it does: Analyzes an existing page and recommends how to structure it to appear in Google's AI Overviews.\n\nInputs needed: Target URL, Target Market.\n\nOutput: Key entities to define, direct answer recommendations, and a JSON brief for re-optimization.\n\nWhen to use: Use this on your existing high-traffic pages to protect them from losing traffic to AI search features."
    }
  },
  inputs: {
    topic: {
      title: "Topic",
      quickHelp: "This input is required to define the core subject. Ex: 'Electric Cars'.",
      detailedHelp: "Why it's needed: It gives the AI the foundational subject matter to research.\n\nHow it affects the result: The AI will branch out from this core topic to find related long-tail keywords.\n\nExample: Instead of just 'Cars', use 'Electric Cars for Families'."
    },
    industry: {
      title: "Industry / Niche",
      quickHelp: "This input is required to set the context. Ex: 'Automotive'.",
      detailedHelp: "Why it's needed: It helps the AI understand the business context and target audience.\n\nHow it affects the result: A topic like 'Apple' in the 'Technology' industry yields different results than in the 'Agriculture' industry.\n\nExample: 'B2B SaaS', 'Healthcare', 'Personal Finance'."
    },
    targetMarket: {
      title: "Target Market",
      quickHelp: "Defines the geographic and cultural context. Ex: 'Indonesia'.",
      detailedHelp: "Why it's needed: Search behavior and terminology change drastically by region.\n\nHow it affects the result: The AI will use localized terms, estimate volumes for that specific region, and tailor the tone."
    },
    keyword: {
      title: "Target Keyword",
      quickHelp: "The exact search term you want to rank for. Ex: 'best health insurance'.",
      detailedHelp: "Why it's needed: This is the exact query the AI will simulate a Google search for.\n\nHow it affects the result: All competitor analysis and gap identification will be based on what currently ranks for this exact phrase."
    },
    intent: {
      title: "Search Intent",
      quickHelp: "What the user wants to achieve. Ex: 'Informational' or 'Commercial'.",
      detailedHelp: "Why it's needed: Google ranks different types of pages based on intent.\n\nHow it affects the result: If intent is 'Commercial', the AI will recommend comparison tables and product features. If 'Informational', it will recommend guides and FAQs."
    },
    targetUrl: {
      title: "Target URL",
      quickHelp: "Your existing page URL to be analyzed or optimized.",
      detailedHelp: "Why it's needed: Allows the AI to compare your current content against competitors or AI Overview standards.\n\nHow it affects the result: The AI will generate a custom section specifically critiquing your page and offering direct improvement steps."
    },
    competitors: {
      title: "Custom Competitors",
      quickHelp: "Specific URLs you want the AI to analyze instead of guessing.",
      detailedHelp: "Why it's needed: Sometimes you know exactly who your real business competitors are.\n\nHow it affects the result: The AI will focus its gap analysis strictly on the URLs you provide here."
    },
    campaignDesc: {
      title: "Campaign Description",
      quickHelp: "The goal of your content push. Ex: 'Launching a new credit card'.",
      detailedHelp: "Why it's needed: Gives business context to the topic cluster.\n\nHow it affects the result: The AI will map topics to guide users toward this specific campaign goal."
    },
    targetUser: {
      title: "Target User Persona",
      quickHelp: "Who you are writing for. Ex: 'Millennials looking to invest'.",
      detailedHelp: "Why it's needed: Helps tailor the content angles and pain points.\n\nHow it affects the result: Topics will be generated to answer the specific questions this persona has."
    },
    productLinks: {
      title: "Product Links",
      quickHelp: "URLs of products or services to promote.",
      detailedHelp: "Why it's needed: To integrate your offerings into the content.\n\nHow it affects the result: The AI will suggest natural ways to link to these products."
    },
    targetUrlD: {
      title: "Target URL",
      quickHelp: "The URL of the page you want to optimize for AI Overviews.",
      detailedHelp: "Why it's needed: The AI needs to know which page to analyze.\n\nHow it affects the result: The recommendations will be specific to improving this exact page."
    },
    targetKeywordD: {
      title: "Target Keyword",
      quickHelp: "The primary keyword for the target URL.",
      detailedHelp: "Why it's needed: To understand what queries the page should rank for.\n\nHow it affects the result: The AI will tailor its optimization suggestions for this keyword."
    },
    brandNameD: {
      title: "Brand Name",
      quickHelp: "The name of your brand or company.",
      detailedHelp: "Why it's needed: To ensure the AI Overview recommendations align with your brand identity.\n\nHow it affects the result: The AI will suggest ways to position your brand as an authority."
    },
    topicContextD: {
      title: "Topic Context",
      quickHelp: "Additional context about the topic or your goals.",
      detailedHelp: "Why it's needed: To provide the AI with a deeper understanding of your strategy.\n\nHow it affects the result: The recommendations will be more relevant and actionable."
    }
  }
};

// --- Custom Markdown Heading Component ---

export const getOutputHelp = (text: string) => {
  const t = text.toLowerCase();
  
  if (t.includes('serp landscape overview')) {
    return {
      title: "SERP Landscape Overview",
      quickHelp: "High-level summary of the current search results.",
      detailedHelp: "This section analyzes the types of pages currently ranking (e.g., listicles, forums, official brands) and identifies which SERP features (like Featured Snippets or Video Carousels) are present.",
      derivedFrom: "Generated analysis based on the Target Keyword and Intent."
    };
  }
  if (t.includes('top 10 competitor analysis')) {
    return {
      title: "Competitor Analysis",
      quickHelp: "Breakdown of the top ranking pages.",
      detailedHelp: "Estimates the structure, length, and domain authority of the top 10 results. This helps you understand the minimum viable content required to compete.",
      derivedFrom: "Simulated SERP data for the Target Keyword."
    };
  }
  if (t.includes('competitor content gaps')) {
    return {
      title: "Competitor Content Gaps",
      quickHelp: "Identifies what the top pages are missing.",
      detailedHelp: "This is the most critical section. It highlights questions the competitors failed to answer, outdated information, or poor formatting. You use these gaps to make your article 10x better.",
      derivedFrom: "Analysis of the Top 10 Competitors' weaknesses."
    };
  }
  if (t.includes('recommended article structure')) {
    return {
      title: "Recommended Article Structure",
      quickHelp: "A ready-to-use heading outline for your article.",
      detailedHelp: "An optimized H1-H3 structure designed to capture featured snippets and cover all topical gaps identified in the previous steps.",
      derivedFrom: "Competitor gaps and Search Intent analysis."
    };
  }
  if (t.includes('content generation prompt')) {
    return {
      title: "Content Generation Prompt (JSON)",
      quickHelp: "A prompt to copy-paste into an AI writer (like ChatGPT).",
      detailedHelp: "A highly structured JSON prompt containing all the constraints, rules, and competitor gaps. Pasting this into an AI will generate an article specifically designed to beat the SERP.",
      derivedFrom: "All previous sections (Gaps, Structure, Intent)."
    };
  }
  if (t.includes('featured image json')) {
    return {
      title: "Featured Image JSON",
      quickHelp: "A prompt to generate the article's main image.",
      detailedHelp: "Contains exact dimensions, visual intent, and a prompt ready for Midjourney or DALL-E to create a highly relevant, non-generic featured image.",
      derivedFrom: "Section 8 (Content Generation Prompt) and core article entities."
    };
  }
  if (t.includes('ai overview target queries')) {
    return {
      title: "AI Overview Target Queries",
      quickHelp: "Keywords most likely to trigger Google's AI Overviews.",
      detailedHelp: "Identifies complex, multi-part questions that AI Overviews typically try to answer, so you can optimize your page to be cited as a source.",
      derivedFrom: "Target URL context and Seed Keywords."
    };
  }
  
  return null;
};

export const MarkdownHeading = ({ level, children, ...props }: any) => {
  const text = React.Children.toArray(children).join('');
  const help = getOutputHelp(text);
  const Tag = `h${level}` as React.ElementType;
  
  return (
    <div className={`mt-8 mb-4 relative group ${level === 1 ? 'border-b pb-4 mb-6' : level === 2 ? 'border-b pb-3' : ''}`}>
      <div className="flex items-center flex-wrap gap-2">
        <Tag {...props} className="m-0 border-0 pb-0">{children}</Tag>
        {help && (
          <InfoIcon 
            title={help.title} 
            quickHelp={help.quickHelp} 
            detailedHelp={help.detailedHelp} 
            derivedFrom={help.derivedFrom} 
          />
        )}
      </div>
      {help && help.derivedFrom && (
        <div className="flex items-center gap-1.5 mt-1.5 text-[11px] font-medium text-slate-400 bg-slate-50 inline-flex px-2 py-0.5 rounded border border-slate-100">
          <Target className="w-3 h-3" />
          <span>Derived from: {help.derivedFrom}</span>
        </div>
      )}
    </div>
  );
};

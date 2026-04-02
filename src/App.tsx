import React, { useState, useRef, useEffect } from 'react';
import { Search, BarChart2, Activity, Loader2, Sparkles, ChevronRight, Copy, Check, Download, History, X, Trash2, Clock, AlertTriangle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getModeAPrompt, getModeBPrompt, getModeCPrompt, getModeDPrompt, generateContentStream } from './lib/gemini';
import { HelpProvider, InfoIcon, OnboardingPanel, helpData, MarkdownHeading } from './components/HelpSystem';

type Mode = 'A' | 'B' | 'C' | 'D';

export interface HistoryItem {
  id: string;
  date: string;
  mode: Mode;
  title: string;
  result: string;
  inputs: any;
}

export interface BrandProfile {
  id: string;
  name: string;
  brandGuidelines: string;
  toneOfVoice: string;
}

const CodeBlock = ({ children, ...props }: any) => {
  const [isCopied, setIsCopied] = useState(false);
  
  const extractText = (node: any): string => {
    if (typeof node === 'string') return node;
    if (Array.isArray(node)) return node.map(extractText).join('');
    if (node && typeof node === 'object' && node.props && node.props.children) {
      return extractText(node.props.children);
    }
    return '';
  };
  
  const codeString = extractText(children);

  const handleCopy = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(codeString);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = codeString;
        textArea.style.position = "absolute";
        textArea.style.left = "-999999px";
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="relative group my-4">
      <div className="absolute top-2 right-2 z-10">
        <button
          onClick={handleCopy}
          className="p-1.5 bg-slate-700/50 text-slate-300 rounded-md opacity-0 group-hover:opacity-100 transition-all hover:bg-slate-700 hover:text-white flex items-center gap-1.5 text-xs font-medium border border-slate-600"
          title="Copy JSON/Code"
        >
          {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {isCopied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre {...props} className="bg-slate-900 text-slate-50 p-4 rounded-xl overflow-x-auto text-sm border border-slate-800">
        {children}
      </pre>
    </div>
  );
};

const getSummary = (text: string) => {
  if (!text) return '';
  const plainText = text.replace(/[#*`_\[\]()]/g, '').replace(/\n+/g, ' ').trim();
  return plainText.length > 120 ? plainText.substring(0, 120) + '...' : plainText;
};

export default function App() {
  const [activeMode, setActiveMode] = useState<Mode>('A');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  
  // Global State
  const [targetMarket, setTargetMarket] = useState('Indonesia');
  
  // Mode A State
  const [topic, setTopic] = useState('');
  const [industry, setIndustry] = useState('');
  
  // Mode B State
  const [keyword, setKeyword] = useState('');
  const [intent, setIntent] = useState('Informational');
  const [competitors, setCompetitors] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [brandGuidelines, setBrandGuidelines] = useState('');
  const [toneOfVoice, setToneOfVoice] = useState('');
  const [ymylJournalLinks, setYmylJournalLinks] = useState('');
  const [copied, setCopied] = useState(false);
  
  // Brand Profiles State
  const [savedProfiles, setSavedProfiles] = useState<BrandProfile[]>(() => {
    const saved = localStorage.getItem('seo_brand_profiles');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [newProfileName, setNewProfileName] = useState('');
  const [showSaveProfile, setShowSaveProfile] = useState(false);

  useEffect(() => {
    localStorage.setItem('seo_brand_profiles', JSON.stringify(savedProfiles));
  }, [savedProfiles]);

  // Mode C State
  const [brandUrl, setBrandUrl] = useState('');
  const [campaignDesc, setCampaignDesc] = useState('');
  const [targetUser, setTargetUser] = useState('');
  const [productLinks, setProductLinks] = useState('');

  // Mode D State
  const [targetUrlD, setTargetUrlD] = useState('');
  const [targetKeywordD, setTargetKeywordD] = useState('');
  const [brandNameD, setBrandNameD] = useState('');
  const [topicContextD, setTopicContextD] = useState('');
  const [seedKeywordsD, setSeedKeywordsD] = useState('');

  // History State
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('seo_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    localStorage.setItem('seo_history', JSON.stringify(history));
  }, [history]);

  const loadHistoryItem = (item: HistoryItem) => {
    setActiveMode(item.mode);
    setResult(item.result);
    setTargetMarket(item.inputs.targetMarket || 'Indonesia');
    
    if (item.mode === 'A') {
      setTopic(item.inputs.topic || '');
      setIndustry(item.inputs.industry || '');
    } else if (item.mode === 'B') {
      setKeyword(item.inputs.keyword || '');
      setIntent(item.inputs.intent || 'Informational');
      setCompetitors(item.inputs.competitors || '');
      setTargetUrl(item.inputs.targetUrl || '');
      setBrandGuidelines(item.inputs.brandGuidelines || '');
      setToneOfVoice(item.inputs.toneOfVoice || '');
      setYmylJournalLinks(item.inputs.ymylJournalLinks || '');
    } else if (item.mode === 'C') {
      setBrandUrl(item.inputs.brandUrl || '');
      setCampaignDesc(item.inputs.campaignDesc || '');
      setTargetUser(item.inputs.targetUser || '');
      setProductLinks(item.inputs.productLinks || '');
    } else if (item.mode === 'D') {
      setTargetUrlD(item.inputs.targetUrlD || '');
      setTargetKeywordD(item.inputs.targetKeywordD || '');
      setBrandNameD(item.inputs.brandNameD || '');
      setTopicContextD(item.inputs.topicContextD || '');
      setSeedKeywordsD(item.inputs.seedKeywordsD || '');
    }
    setShowHistory(false);
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory(history.filter(item => item.id !== id));
  };

  const handleSaveProfile = () => {
    if (!newProfileName.trim()) {
      alert('Please enter a name for the profile.');
      return;
    }
    const newProfile: BrandProfile = {
      id: Date.now().toString(),
      name: newProfileName,
      brandGuidelines,
      toneOfVoice
    };
    setSavedProfiles([...savedProfiles, newProfile]);
    setSelectedProfileId(newProfile.id);
    setNewProfileName('');
    setShowSaveProfile(false);
  };

  const handleSelectProfile = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedProfileId(id);
    if (id) {
      const profile = savedProfiles.find(p => p.id === id);
      if (profile) {
        setBrandGuidelines(profile.brandGuidelines);
        setToneOfVoice(profile.toneOfVoice);
      }
    } else {
      setBrandGuidelines('');
      setToneOfVoice('');
    }
  };

  const handleDeleteProfile = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedProfiles(savedProfiles.filter(p => p.id !== id));
    if (selectedProfileId === id) {
      setSelectedProfileId('');
      setBrandGuidelines('');
      setToneOfVoice('');
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(result);
      } else {
        // Fallback for environments where the Clipboard API is not available
        const textArea = document.createElement("textarea");
        textArea.value = result;
        // Move outside of viewport to avoid scrolling
        textArea.style.position = "absolute";
        textArea.style.left = "-999999px";
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
      alert('Failed to copy to clipboard. Please try manually selecting the text.');
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setResult('');
    
    let prompt = '';
    if (activeMode === 'A') {
      if (!topic || !industry) {
        alert('Please fill in both Topic and Industry.');
        setLoading(false);
        return;
      }
      prompt = getModeAPrompt(topic, industry, targetMarket);
    } else if (activeMode === 'B') {
      if (!keyword || !intent) {
        alert('Please fill in both Keyword and Intent.');
        setLoading(false);
        return;
      }
      prompt = getModeBPrompt(keyword, intent, competitors, targetMarket, targetUrl, brandGuidelines, toneOfVoice, ymylJournalLinks);
    } else if (activeMode === 'C') {
      if (!campaignDesc || !targetUser) {
        alert('Please fill in both Campaign Description and Target User.');
        setLoading(false);
        return;
      }
      prompt = getModeCPrompt(brandUrl, campaignDesc, targetUser, productLinks, targetMarket);
    } else if (activeMode === 'D') {
      if (!targetUrlD) {
        alert('Please fill in the Target URL.');
        setLoading(false);
        return;
      }
      prompt = getModeDPrompt(targetUrlD, targetKeywordD, targetMarket, '', brandNameD, topicContextD, seedKeywordsD);
    }

    try {
      let fullResult = '';
      await generateContentStream(prompt, (chunk) => {
        fullResult += chunk;
        setResult((prev) => prev + chunk);
      });

      // Save to history
      const title = activeMode === 'A' ? `Keyword: ${topic}` : 
                    activeMode === 'B' ? `SERP: ${keyword}` : 
                    activeMode === 'C' ? `Topic: ${campaignDesc.substring(0, 30)}...` :
                    `AI Overview: ${targetUrlD.substring(0, 30)}...`;
                    
      const inputs = activeMode === 'A' ? { topic, industry, targetMarket } : 
                     activeMode === 'B' ? { keyword, intent, competitors, targetUrl, brandGuidelines, toneOfVoice, ymylJournalLinks, targetMarket } : 
                     activeMode === 'C' ? { brandUrl, campaignDesc, targetUser, productLinks, targetMarket } :
                     { targetUrlD, targetKeywordD, brandNameD, topicContextD, seedKeywordsD, targetMarket };

      const newItem: HistoryItem = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        mode: activeMode,
        title,
        result: fullResult,
        inputs
      };
      
      setHistory(prev => [newItem, ...prev]);

    } catch (error: any) {
      const errorString = typeof error === 'object' ? JSON.stringify(error) : String(error);
      const errorMessage = error?.message || errorString;
      
      if (
        errorMessage.includes('429') || 
        errorMessage.includes('RESOURCE_EXHAUSTED') || 
        errorMessage.includes('quota') ||
        errorString.includes('429') ||
        errorString.includes('RESOURCE_EXHAUSTED')
      ) {
        setResult('⚠️ **API Quota Exceeded**\n\nYou have exceeded your current Gemini API quota for the selected Google Cloud Project.\n\n**How to fix this:**\n1. Go to the **Configuration** panel on the left.\n2. Click the **Change** button next to "Gemini API Key".\n3. Select a different Google Cloud project that has available quota, or check your billing details.\n\nFor more information, visit: [Google AI Studio Rate Limits](https://ai.google.dev/gemini-api/docs/rate-limits)');
      } else {
        setResult(`An error occurred while generating the report. Please try again.\n\nError details: ${errorMessage}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const isYmyl = /"ymyl_topic"\s*:\s*true/.test(result);
  const ymylCategoryMatch = result.match(/"ymyl_category"\s*:\s*"([^"]+)"/);
  const ymylCategory = ymylCategoryMatch ? ymylCategoryMatch[1] : '';

  return (
    <HelpProvider>
      <div className="flex h-screen bg-slate-50 text-slate-900 font-sans flex-col md:flex-row">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col border-b md:border-b-0 md:border-r border-slate-800 shrink-0">
        <div className="p-4 md:p-6 border-b border-slate-800 flex justify-between items-center md:block">
          <div>
            <div className="flex items-center gap-2 text-white font-semibold text-lg tracking-tight">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              SERP Intelligence
            </div>
            <p className="text-xs text-slate-500 mt-1 hidden md:block">Elite SEO Research AI</p>
          </div>
        </div>
        
        <nav className="p-2 md:p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible">
          <div className="flex items-center w-full">
            <button
              onClick={() => setActiveMode('A')}
              className={`flex-1 md:w-full flex items-center justify-center md:justify-start px-3 md:px-4 py-2.5 md:py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${activeMode === 'A' ? 'bg-indigo-500/10 text-indigo-400' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <span>Keyword Research</span>
            </button>
            <div className="hidden md:block"><InfoIcon {...helpData.modes.A} /></div>
          </div>
          <div className="flex items-center w-full">
            <button
              onClick={() => setActiveMode('B')}
              className={`flex-1 md:w-full flex items-center justify-center md:justify-start px-3 md:px-4 py-2.5 md:py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${activeMode === 'B' ? 'bg-indigo-500/10 text-indigo-400' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <span>SERP Analysis</span>
            </button>
            <div className="hidden md:block"><InfoIcon {...helpData.modes.B} /></div>
          </div>
          <div className="flex items-center w-full">
            <button
              onClick={() => setActiveMode('C')}
              className={`flex-1 md:w-full flex items-center justify-center md:justify-start px-3 md:px-4 py-2.5 md:py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${activeMode === 'C' ? 'bg-indigo-500/10 text-indigo-400' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <span>Topic Research</span>
            </button>
            <div className="hidden md:block"><InfoIcon {...helpData.modes.C} /></div>
          </div>
          <div className="flex items-center w-full">
            <button
              onClick={() => setActiveMode('D')}
              className={`flex-1 md:w-full flex items-center justify-center md:justify-start px-3 md:px-4 py-2.5 md:py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${activeMode === 'D' ? 'bg-indigo-500/10 text-indigo-400' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <span>AI Overview</span>
            </button>
            <div className="hidden md:block"><InfoIcon {...helpData.modes.D} /></div>
          </div>
          <div className="hidden md:block flex-1"></div>
          <button
            onClick={() => setShowHistory(true)}
            className="flex-1 md:w-full flex items-center justify-center md:justify-start px-3 md:px-4 py-2.5 md:py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap hover:bg-slate-800 hover:text-white md:mt-auto"
          >
            <History className="w-4 h-4 mr-2 hidden md:block" />
            <span>History</span>
          </button>
        </nav>
      </div>

      {/* History Slide-over */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setShowHistory(false)}></div>
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-500" />
                Saved Reports
              </h2>
              <button onClick={() => setShowHistory(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {history.length === 0 ? (
                <div className="text-center text-slate-500 mt-10">
                  <Clock className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                  <p>No history yet.</p>
                  <p className="text-sm">Generated reports will appear here.</p>
                </div>
              ) : (
                history.map((item) => (
                  <div 
                    key={item.id} 
                    onClick={() => loadHistoryItem(item)}
                    className="group border border-slate-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer bg-white"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-medium px-2 py-1 bg-slate-100 text-slate-600 rounded-md">
                        Mode {item.mode}
                      </span>
                      <button 
                        onClick={(e) => deleteHistoryItem(item.id, e)}
                        className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete report"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="font-medium text-slate-800 text-sm mb-1 line-clamp-2">{item.title}</h3>
                    <p className="text-xs text-slate-500 mb-2 line-clamp-2 leading-relaxed">
                      {getSummary(item.result)}
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(item.date).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-4 md:py-5 flex items-center justify-between shrink-0">
          <h1 className="text-lg md:text-xl font-semibold text-slate-800">
            {activeMode === 'A' && 'Keyword Research Mode'}
            {activeMode === 'B' && 'SERP Deep Analysis Mode'}
            {activeMode === 'C' && 'Topic Research Mode'}
            {activeMode === 'D' && 'AI Overview Research Mode'}
          </h1>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-4 md:p-8 flex flex-col">
          <OnboardingPanel />
          <div className="flex flex-col lg:flex-row gap-6 md:gap-8 flex-1 min-h-0">
          
          {/* Form Panel */}
          <div className="w-full lg:w-80 shrink-0 flex flex-col gap-6 lg:overflow-y-auto lg:pr-2 lg:pb-2">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-800 mb-4 uppercase tracking-wider">Configuration</h2>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-1">Gemini API Key</label>
                <button
                  onClick={async () => {
                    if ((window as any).aistudio?.openSelectKey) {
                      await (window as any).aistudio.openSelectKey();
                    } else {
                      alert("API Key selection is securely managed by the AI Studio platform.");
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors text-left flex justify-between items-center"
                >
                  <span className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                    Platform Managed
                  </span>
                  <span className="text-xs bg-white border border-slate-200 px-2 py-1 rounded text-slate-600 font-medium shadow-sm">Change</span>
                </button>
                <p className="text-xs text-slate-500 mt-1.5">
                  Keys are securely injected. Click to select a different Google Cloud project key.
                </p>
              </div>

              <div className="mb-6">
                <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Target Market <InfoIcon {...helpData.inputs.targetMarket} /></label>
                <select
                  value={targetMarket}
                  onChange={(e) => setTargetMarket(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="Indonesia">Indonesia</option>
                  <option value="Global (English)">Global (English)</option>
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Australia">Australia</option>
                  <option value="Singapore">Singapore</option>
                  <option value="Malaysia">Malaysia</option>
                </select>
              </div>

              {activeMode === 'A' && (
                <div className="space-y-4">
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Seed Topic / Keyword <InfoIcon {...helpData.inputs.topic} /></label>
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="e.g., Asuransi Kesehatan"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Industry Vertical <InfoIcon {...helpData.inputs.industry} /></label>
                    <input
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="e.g., Finance / Insurance"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              {activeMode === 'B' && (
                <div className="space-y-4">
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Target Keyword <InfoIcon {...helpData.inputs.keyword} /></label>
                    <input
                      type="text"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      placeholder="e.g., asuransi kesehatan terbaik"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Search Intent <InfoIcon {...helpData.inputs.intent} /></label>
                    <input
                      type="text"
                      value={intent}
                      onChange={(e) => setIntent(e.target.value)}
                      placeholder="e.g., Informational, Commercial"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Your Page URL (Optional) <InfoIcon {...helpData.inputs.targetUrl} /></label>
                    <input
                      type="url"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder="e.g., https://yourdomain.com/your-article"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Add your URL to get specific content optimization recommendations against the top SERP results.
                    </p>
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Custom Competitors (Optional) <InfoIcon {...helpData.inputs.competitors} /></label>
                    <textarea
                      value={competitors}
                      onChange={(e) => setCompetitors(e.target.value)}
                      placeholder="e.g., https://example.com/article&#10;https://competitor.com/post"
                      rows={4}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    />
                  </div>
                  
                  <div className="pt-4 mt-2 border-t border-slate-200">
                    <div className="flex items-center justify-between mb-3">
                      <label className="flex items-center text-sm font-semibold text-slate-800">Brand Profile Presets</label>
                      {savedProfiles.length > 0 && (
                        <select
                          value={selectedProfileId}
                          onChange={handleSelectProfile}
                          className="text-sm border border-slate-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                          <option value="">-- Select a saved profile --</option>
                          {savedProfiles.map(profile => (
                            <option key={profile.id} value={profile.id}>{profile.name}</option>
                          ))}
                        </select>
                      )}
                    </div>
                    
                    {selectedProfileId && (
                      <div className="flex justify-end mb-3">
                        <button
                          onClick={(e) => handleDeleteProfile(selectedProfileId, e)}
                          className="text-xs text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" /> Delete Selected Profile
                        </button>
                      </div>
                    )}

                    <div className="space-y-4">
                      <div>
                        <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Brand Guidelines (Optional)</label>
                        <textarea
                          value={brandGuidelines}
                          onChange={(e) => {
                            setBrandGuidelines(e.target.value);
                            setSelectedProfileId(''); // Reset selection if edited manually
                          }}
                          placeholder="e.g., Gunakan sapaan 'Sobat Pintar', hindari kata-kata negatif, fokus pada solusi praktis..."
                          rows={3}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                        />
                      </div>
                      <div>
                        <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Tone of Voice (Optional)</label>
                        <input
                          type="text"
                          value={toneOfVoice}
                          onChange={(e) => {
                            setToneOfVoice(e.target.value);
                            setSelectedProfileId(''); // Reset selection if edited manually
                          }}
                          placeholder="e.g., Profesional, Santai, Empatik, Otoritatif..."
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      
                      {(brandGuidelines || toneOfVoice) && !selectedProfileId && (
                        <div className="flex flex-col gap-2 mt-2">
                          {!showSaveProfile ? (
                            <button
                              onClick={() => setShowSaveProfile(true)}
                              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium self-start flex items-center gap-1"
                            >
                              + Save as new profile
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                              <input
                                type="text"
                                value={newProfileName}
                                onChange={(e) => setNewProfileName(e.target.value)}
                                placeholder="Profile Name (e.g., Tech Blog)"
                                className="flex-1 px-3 py-1.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                autoFocus
                              />
                              <button
                                onClick={handleSaveProfile}
                                className="px-3 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => {
                                  setShowSaveProfile(false);
                                  setNewProfileName('');
                                }}
                                className="px-3 py-1.5 bg-slate-200 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-300"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">YMYL Journal Links (Optional)</label>
                    <textarea
                      value={ymylJournalLinks}
                      onChange={(e) => setYmylJournalLinks(e.target.value)}
                      placeholder="e.g., https://pubmed.ncbi.nlm.nih.gov/12345/&#10;https://www.who.int/news-room/fact-sheets/detail/..."
                      rows={3}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Add links to authoritative journals or sources. The AI will try to extract references and citations for YMYL topics.
                    </p>
                  </div>
                </div>
              )}

              {activeMode === 'C' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Brand URL (Optional)</label>
                    <input
                      type="url"
                      value={brandUrl}
                      onChange={(e) => setBrandUrl(e.target.value)}
                      placeholder="e.g., https://yourbrand.com"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Campaign Description <InfoIcon {...helpData.inputs.campaignDesc} /></label>
                    <textarea
                      value={campaignDesc}
                      onChange={(e) => setCampaignDesc(e.target.value)}
                      placeholder="e.g., We are launching a new health insurance product for millennials."
                      rows={3}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Target User <InfoIcon {...helpData.inputs.targetUser} /></label>
                    <input
                      type="text"
                      value={targetUser}
                      onChange={(e) => setTargetUser(e.target.value)}
                      placeholder="e.g., Young professionals aged 25-35"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Product Links (Optional) <InfoIcon {...helpData.inputs.productLinks} /></label>
                    <textarea
                      value={productLinks}
                      onChange={(e) => setProductLinks(e.target.value)}
                      placeholder="e.g., https://yourbrand.com/product-a&#10;https://yourbrand.com/product-b"
                      rows={3}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    />
                  </div>
                </div>
              )}

              {activeMode === 'D' && (
                <div className="space-y-4">
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Target URL <InfoIcon {...helpData.inputs.targetUrlD} /></label>
                    <input
                      type="url"
                      value={targetUrlD}
                      onChange={(e) => setTargetUrlD(e.target.value)}
                      placeholder="e.g., https://yourdomain.com/article"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Target Keyword (Optional) <InfoIcon {...helpData.inputs.targetKeywordD} /></label>
                    <input
                      type="text"
                      value={targetKeywordD}
                      onChange={(e) => setTargetKeywordD(e.target.value)}
                      placeholder="e.g., best health insurance"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Brand Name (Optional) <InfoIcon {...helpData.inputs.brandNameD} /></label>
                    <input
                      type="text"
                      value={brandNameD}
                      onChange={(e) => setBrandNameD(e.target.value)}
                      placeholder="e.g., Acme Corp"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 mb-1">Topic Context (Optional) <InfoIcon {...helpData.inputs.topicContextD} /></label>
                    <textarea
                      value={topicContextD}
                      onChange={(e) => setTopicContextD(e.target.value)}
                      placeholder="e.g., We want to rank for queries related to affordable health insurance for families."
                      rows={3}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Seed Keywords (Optional)</label>
                    <textarea
                      value={seedKeywordsD}
                      onChange={(e) => setSeedKeywordsD(e.target.value)}
                      placeholder="e.g., family health insurance, affordable insurance"
                      rows={2}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    />
                  </div>
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {loading ? 'Generating...' : 'Generate Report'}
              </button>
            </div>
            
            <div className="bg-indigo-50 p-5 rounded-2xl border border-indigo-100">
               <h3 className="text-sm font-semibold text-indigo-900 mb-2">Pro Tip</h3>
               <p className="text-xs text-indigo-700 leading-relaxed">
                 {activeMode === 'A' && "Start with a broad topic to discover long-tail opportunities and identify 'Blue Ocean' keywords with low density."}
                 {activeMode === 'B' && "Use a specific keyword from your research to uncover content gaps and heading structures of top competitors. You can optionally provide your own list of competitor URLs."}
                 {activeMode === 'C' && "Provide details about your campaign and target audience to get highly relevant topic recommendations mapped to the marketing funnel (TOFU/MOFU)."}
               </p>
            </div>
          </div>

          {/* Results Panel */}
          <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:overflow-hidden min-h-[300px] lg:min-h-0">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between shrink-0">
               <span className="text-sm font-medium text-slate-600">Intelligence Report</span>
               <div className="flex items-center gap-3">
                 {loading && <span className="text-xs text-indigo-500 font-medium flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin"/> Processing...</span>}
                 {result && !loading && (
                   <>
                     <button
                       onClick={handleCopy}
                       className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-md transition-all shadow-sm ${
                         copied 
                           ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                           : 'text-slate-600 bg-white border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                       }`}
                       title={activeMode === 'B' ? "Copy SERP Analysis to Clipboard" : "Copy Markdown"}
                     >
                       {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                       {copied ? 'Copied to Clipboard!' : (activeMode === 'B' ? 'Copy SERP Analysis to Clipboard' : 'Copy Markdown')}
                     </button>
                   </>
                 )}
               </div>
            </div>
            <div className="flex-1 lg:overflow-auto p-4 md:p-8">
              {result ? (
                <>
                  {isYmyl && (
                    <div className="mb-6 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-sm font-semibold text-amber-900">YMYL Topic Detected {ymylCategory && `(${ymylCategory})`}</h4>
                          <p className="text-sm text-amber-800 mt-1">
                            This topic falls under "Your Money or Your Life" (YMYL). Please exercise caution. 
                            Factual accuracy and authoritative sourcing are critical for this content. 
                            Ensure all claims are verified by credible experts or institutions.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  <div 
                    className="prose prose-slate prose-sm max-w-none prose-headings:font-semibold prose-h1:text-3xl prose-h1:border-b prose-h1:pb-4 prose-h1:mb-6 prose-h2:text-2xl prose-h2:border-b prose-h2:pb-3 prose-h2:mt-8 prose-h2:mb-4 prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3 prose-a:text-indigo-600 hover:prose-a:text-indigo-500 prose-table:w-full prose-table:border-collapse prose-table:border prose-table:border-slate-300 prose-th:bg-slate-100 prose-th:p-3 prose-th:border prose-th:border-slate-300 prose-th:text-left prose-th:font-semibold prose-td:p-3 prose-td:border prose-td:border-slate-300 prose-td:align-top prose-td:break-words prose-code:bg-slate-100 prose-code:text-pink-600 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:font-mono prose-code:text-[0.9em] prose-code:before:content-none prose-code:after:content-none prose-pre:bg-slate-900 prose-pre:text-slate-50 prose-pre:rounded-xl prose-pre:p-4 prose-pre:overflow-x-auto prose-blockquote:border-l-4 prose-blockquote:border-indigo-500 prose-blockquote:bg-indigo-50 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:not-italic prose-blockquote:text-slate-700 bg-white"
                  >
                    <ReactMarkdown 
                      remarkPlugins={[remarkGfm]}
                      components={{
                        table: ({node, ...props}) => (
                          <div className="w-full my-6 overflow-x-auto print:overflow-visible">
                            <table className="min-w-full border-collapse border border-slate-300 break-words" {...props} />
                          </div>
                        ),
                        a: ({node, ...props}) => (
                          <a target="_blank" rel="noopener noreferrer" {...props} />
                        ),
                        pre: CodeBlock,
                        h1: (props) => <MarkdownHeading level={1} {...props} />,
                        h2: (props) => <MarkdownHeading level={2} {...props} />,
                        h3: (props) => <MarkdownHeading level={3} {...props} />
                      }}
                    >
                      {result}
                    </ReactMarkdown>
                  </div>
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                  <Search className="w-12 h-12 mb-4 opacity-20" />
                  <p>Configure parameters and click generate to view the report.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
    </HelpProvider>
  );
}

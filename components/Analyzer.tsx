
import React, { useState } from 'react';
import { analyzeContent } from '../services/geminiService';
import { AnalysisResult, AnalysisHistoryItem } from '../types';
import { AnalysisResultDisplay } from './AnalysisResultDisplay';
import { SparklesIcon } from './icons/SparklesIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { GlobeAltIcon } from './icons/GlobeAltIcon';


interface AnalyzerProps {
  onAnalysisComplete: (item: AnalysisHistoryItem) => void;
  isLoggedIn: boolean;
}

type AnalysisType = 'single' | 'comparison';

const SAMPLE_MISLEADING_TEXT = "A new viral social media post claims that drinking boiled ginger water on an empty stomach can 'burn all belly fat overnight'. The post, which features a dramatic before-and-after photo, has been shared millions of times. It advises readers to drink this concoction instead of breakfast for guaranteed rapid weight loss.";
const SAMPLE_NEUTRAL_TEXT = "The 2024 Summer Olympics are scheduled to be held in Paris, France. The opening ceremony will take place along the Seine River, a departure from the traditional stadium setting. The event will feature new sports like breaking, alongside traditional ones such as athletics and swimming.";

const SAMPLE_ORIGINAL_TEXT = "City officials announced today that the annual 'Spring Bloom' festival will be moved from the downtown park to the larger exhibition grounds on the city outskirts. The decision was made to accommodate larger crowds and provide more space for vendors, according to a statement from the mayor's office. The festival is scheduled for the last weekend of April.";
const SAMPLE_BIASED_TRANSLATION_TEXT = "In a controversial move that has outraged citizens, the city's beloved 'Spring Bloom' festival has been exiled to the desolate outskirts. Bureaucrats, in a stunning display of incompetence, claimed the decision was about 'space,' ignoring the tradition and soul of the downtown event. This disastrous decision, made behind closed doors, is a slap in the face to all residents who cherish our city's heritage.";


const languages = [
    { code: 'auto', name: 'Auto-Detect' },
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'hi', name: 'Hindi' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ja', name: 'Japanese' },
];

export const Analyzer: React.FC<AnalyzerProps> = ({ onAnalysisComplete, isLoggedIn }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  
  const [analysisType, setAnalysisType] = useState<AnalysisType>('single');
  const [content1, setContent1] = useState<string>('');
  const [content2, setContent2] = useState<string>('');
  const [language, setLanguage] = useState<string>('auto');
  
  const [keyClaimsVotes, setKeyClaimsVotes] = useState<AnalysisResult['keyClaims'] | null>(null);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content1 || (analysisType === 'comparison' && !content2)) {
      setError('Please provide content for analysis.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const result = await analyzeContent(content1, analysisType === 'comparison' ? content2 : undefined, language);
      setAnalysisResult(result);
      setKeyClaimsVotes(result.keyClaims); // Initialize votes state
      
      const historyItem: AnalysisHistoryItem = {
        id: new Date().toISOString(),
        query: content1.substring(0, 100) + (content1.length > 100 ? '...' : ''),
        query2: analysisType === 'comparison' ? (content2.substring(0, 100) + (content2.length > 100 ? '...' : '')) : undefined,
        timestamp: new Date().toLocaleString(),
        result,
        analysisType,
      };
      onAnalysisComplete(historyItem);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVote = (claimIndex: number, vote: 'agree' | 'disagree') => {
      if (!keyClaimsVotes) return;

      const newKeyClaims = [...keyClaimsVotes];
      const claim = { ...newKeyClaims[claimIndex] };
      
      if (!claim.communityFeedback) {
          claim.communityFeedback = { agree: 0, disagree: 0 };
      }

      const feedback = { ...claim.communityFeedback };
      const previousVote = feedback.userVote;

      if (previousVote === vote) {
          feedback.userVote = undefined;
          if (vote === 'agree') feedback.agree--;
          else feedback.disagree--;
      } else {
          if (previousVote === 'agree') feedback.agree--;
          if (previousVote === 'disagree') feedback.disagree--;
          
          feedback.userVote = vote;
          if (vote === 'agree') feedback.agree++;
          else feedback.disagree++;
      }
      
      claim.communityFeedback = feedback;
      newKeyClaims[claimIndex] = claim;
      setKeyClaimsVotes(newKeyClaims);
      
      if (analysisResult) {
          setAnalysisResult({ ...analysisResult, keyClaims: newKeyClaims });
      }
  };
  
  const handleTrySample = (type: 'misleading' | 'neutral' | 'comparison') => {
    if (type === 'misleading') {
      setContent1(SAMPLE_MISLEADING_TEXT);
      setContent2('');
    } else if (type === 'neutral') {
      setContent1(SAMPLE_NEUTRAL_TEXT);
      setContent2('');
    } else if (type === 'comparison') {
      setContent1(SAMPLE_ORIGINAL_TEXT);
      setContent2(SAMPLE_BIASED_TRANSLATION_TEXT);
    }
  };


  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
        <h2 className="text-3xl font-bold text-dark dark:text-white mb-6">Content Analyzer</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
        
          <div className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg flex w-full max-w-sm mx-auto">
            <button
              type="button"
              onClick={() => setAnalysisType('single')}
              className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-colors ${analysisType === 'single' ? 'bg-white dark:bg-gray-800 shadow text-primary dark:text-accent' : 'text-gray-600 dark:text-gray-300'}`}
            >
              Single Article
            </button>
            <button
              type="button"
              onClick={() => setAnalysisType('comparison')}
              className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-colors ${analysisType === 'comparison' ? 'bg-white dark:bg-gray-800 shadow text-primary dark:text-accent' : 'text-gray-600 dark:text-gray-300'}`}
            >
              Compare Translations
            </button>
          </div>
        
          {analysisType === 'single' ? (
            <div>
              <label htmlFor="content1" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Text to analyze
              </label>
              <textarea
                id="content1"
                value={content1}
                onChange={(e) => setContent1(e.target.value)}
                rows={8}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-accent focus:border-accent sm:text-sm bg-light dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                placeholder="Paste an article, blog post, or any text here..."
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="content1" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Original Text
                </label>
                <textarea
                  id="content1"
                  value={content1}
                  onChange={(e) => setContent1(e.target.value)}
                  rows={8}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-accent focus:border-accent sm:text-sm bg-light dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                  placeholder="Paste original text..."
                />
              </div>
              <div>
                <label htmlFor="content2" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Translated Text
                </label>
                <textarea
                  id="content2"
                  value={content2}
                  onChange={(e) => setContent2(e.target.value)}
                  rows={8}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-accent focus:border-accent sm:text-sm bg-light dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                  placeholder="Paste translated text..."
                />
              </div>
            </div>
          )}

          <div className="text-sm text-gray-500 dark:text-gray-400">
            <span className="font-semibold">Try a sample:</span>
            {analysisType === 'single' ? (
              <>
                <button type="button" onClick={() => handleTrySample('misleading')} className="ml-2 underline hover:text-accent">Misleading text</button>
                <span className="mx-1">/</span>
                <button type="button" onClick={() => handleTrySample('neutral')} className="underline hover:text-accent">Neutral text</button>
              </>
            ) : (
              <button type="button" onClick={() => handleTrySample('comparison')} className="ml-2 underline hover:text-accent">Biased translation comparison</button>
            )}
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="w-full sm:w-auto">
              <label htmlFor="language-select" className="sr-only">Select language</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><GlobeAltIcon className="h-5 w-5 text-gray-400" /></div>
                <select 
                  id="language-select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  disabled={analysisType === 'comparison'}
                  className="block w-full appearance-none rounded-md border border-gray-300 bg-light py-2 pl-10 pr-8 text-sm placeholder-gray-500 shadow-sm focus:border-accent focus:outline-none focus:ring-accent dark:border-gray-600 dark:bg-gray-700 dark:text-white sm:w-52"
                >
                  {languages.map(lang => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
                </select>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto bg-accent text-white font-bold py-2 px-6 rounded-lg hover:bg-primary transition-colors duration-300 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <SparklesIcon className="h-5 w-5 mr-2 animate-pulse-fast" />
                  Analyzing...
                </>
              ) : (
                <>
                  <SparklesIcon className="h-5 w-5 mr-2" />
                  Analyze
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {isLoading && (
          <div className="mt-8 text-center">
              <div role="status" className="flex justify-center items-center">
                  <svg aria-hidden="true" className="w-10 h-10 text-gray-200 animate-spin dark:text-gray-600 fill-primary" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                      <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                  </svg>
                  <span className="sr-only">Loading...</span>
              </div>
              <p className="mt-4 text-gray-500 dark:text-gray-400">Our AI is analyzing the content. This may take a moment...</p>
          </div>
      )}

      {error && (
        <div className="mt-8 bg-danger/10 p-4 rounded-md flex items-center">
          <XCircleIcon className="h-6 w-6 text-danger mr-3" />
          <p className="text-danger">{error}</p>
        </div>
      )}

      {analysisResult && (
        <div className="mt-8">
          <AnalysisResultDisplay result={analysisResult} isLoggedIn={isLoggedIn} onVote={handleVote} />
        </div>
      )}
    </div>
  );
};


import React from 'react';
import { AnalysisResult } from '../types';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { LinkIcon } from './icons/LinkIcon';
import { CpuChipIcon } from './icons/CpuChipIcon';
import { HandThumbUpIcon } from './icons/HandThumbUpIcon';
import { HandThumbDownIcon } from './icons/HandThumbDownIcon';
import { InformationCircleIcon } from './icons/InformationCircleIcon';
import { GlobeAltIcon } from './icons/GlobeAltIcon';

interface AnalysisResultDisplayProps {
  result: AnalysisResult;
  isLoggedIn?: boolean;
  onVote?: (claimIndex: number, vote: 'agree' | 'disagree') => void;
}

const ScoreCircle: React.FC<{ score: number }> = ({ score }) => {
  const getScoreColor = () => {
    if (score >= 75) return 'text-success';
    if (score >= 40) return 'text-warning';
    return 'text-danger';
  };

  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-40 h-40">
      <svg className="w-full h-full" viewBox="0 0 100 100">
        <circle className="text-gray-200 dark:text-gray-700" strokeWidth="10" stroke="currentColor" fill="transparent" r="45" cx="50" cy="50"/>
        <circle className={`${getScoreColor()} transition-all duration-1000 ease-out`} strokeWidth="10" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" stroke="currentColor" fill="transparent" r="45" cx="50" cy="50" transform="rotate(-90 50 50)"/>
      </svg>
      <div className={`absolute inset-0 flex items-center justify-center text-4xl font-extrabold ${getScoreColor()}`}>
        {score}
      </div>
    </div>
  );
};

const AiProbabilityIndicator: React.FC<{ probability: number }> = ({ probability }) => {
    const getProbColor = () => {
        if (probability >= 75) return 'text-danger bg-danger';
        if (probability >= 40) return 'text-warning bg-warning';
        return 'text-success bg-success';
    };
    const colors = getProbColor();
    return (
        <div>
            <div className="flex justify-between mb-1"><span className={`text-base font-medium ${colors.split(' ')[0]}`}>{probability}% Likely AI-Generated</span></div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700"><div className={`${colors.split(' ')[1]} h-2.5 rounded-full`} style={{ width: `${probability}%` }}></div></div>
        </div>
    );
};


export const AnalysisResultDisplay: React.FC<AnalysisResultDisplayProps> = ({ result, isLoggedIn, onVote }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg animate-fade-in">
      <h3 className="text-2xl font-bold text-dark dark:text-white mb-6 text-center">Analysis Report</h3>
      <div className="grid md:grid-cols-3 gap-8 items-center mb-8">
        <div className="flex justify-center md:col-span-1">
          <ScoreCircle score={result.credibilityScore} />
        </div>
        <div className="md:col-span-2">
            <h4 className="text-lg font-semibold text-dark dark:text-white mb-2">AI Summary</h4>
            <p className="text-gray-700 dark:text-gray-200 bg-light dark:bg-gray-700/50 p-4 rounded-md">{result.summary}</p>
             {result.detectedLanguage && (
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-2 flex items-center">
                    <GlobeAltIcon className="h-4 w-4 mr-1.5" />
                    Language: {result.detectedLanguage}
                </div>
            )}
        </div>
      </div>

      {result.eli5Summary && (
            <div className="mb-8 p-4 bg-primary/5 dark:bg-accent/10 rounded-lg border border-primary/20 dark:border-accent/20">
                <h4 className="text-lg font-semibold text-dark dark:text-white mb-3 flex items-center"><InformationCircleIcon className="h-6 w-6 mr-2 text-primary dark:text-accent" />In a Nutshell (Explained Simply)</h4>
                <div className="space-y-2 text-gray-700 dark:text-gray-200">
                    <p><strong className="font-semibold text-dark dark:text-white">The article says:</strong> {result.eli5Summary.claim}</p>
                    <p><strong className="font-semibold text-dark dark:text-white">But the facts show:</strong> {result.eli5Summary.evidence}</p>
                    <p className="p-3 mt-2 bg-primary/10 dark:bg-accent/20 rounded-md"><strong className="font-semibold text-dark dark:text-white">The bottom line:</strong> {result.eli5Summary.verdict}</p>
                </div>
            </div>
        )}

        {result.translationComparison && result.translationComparison.hasSignificantDifferences && (
            <div className="mb-8">
                <h4 className="text-lg font-semibold text-dark dark:text-white mb-3 border-b border-gray-200 dark:border-gray-700 pb-2 flex items-center"><GlobeAltIcon className="h-6 w-6 mr-2 text-secondary dark:text-teal-400" />Translation Comparison Analysis</h4>
                <div className="p-4 bg-light dark:bg-gray-700/50 rounded-lg space-y-4">
                    <div>
                        <p className="font-semibold text-dark dark:text-white">Summary of Differences:</p>
                        <p className="text-gray-600 dark:text-gray-300">{result.translationComparison.summaryOfDifferences}</p>
                    </div>
                    <div className="space-y-4">
                        {result.translationComparison.specificDifferences.map((diff, index) => (
                            <div key={index} className="p-4 border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800">
                                <p className="text-sm font-bold uppercase text-gray-500 dark:text-gray-400">Difference #{index + 1}</p>
                                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <h5 className="font-semibold mb-1 text-dark dark:text-white">Original Text</h5>
                                        <blockquote className="border-l-4 border-gray-300 dark:border-gray-500 pl-3 text-sm text-gray-600 dark:text-gray-300 italic">"{diff.originalExcerpt}"</blockquote>
                                    </div>
                                    <div>
                                        <h5 className="font-semibold mb-1 text-dark dark:text-white">Translated Text</h5>
                                        <blockquote className="border-l-4 border-secondary dark:border-teal-500 pl-3 text-sm text-gray-600 dark:text-gray-300 italic">"{diff.translatedExcerpt}"</blockquote>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <h5 className="font-semibold mb-1 text-dark dark:text-white">Analysis</h5>
                                    <p className="text-sm text-gray-700 dark:text-gray-200">{diff.differenceAnalysis}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}
      
      <div className="space-y-6">
        {result.keyClaims && result.keyClaims.length > 0 && (
            <div>
                <h4 className="text-lg font-semibold text-dark dark:text-white mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">Key Claims Analysis</h4>
                <ul className="space-y-4">
                {result.keyClaims.map((item, index) => (
                    <li key={index} className="flex flex-col p-4 bg-light dark:bg-gray-700/50 rounded-lg">
                        <div className="flex items-start">
                            {item.isMisleading ? <XCircleIcon className="h-6 w-6 text-danger flex-shrink-0 mr-3 mt-1" /> : <CheckCircleIcon className="h-6 w-6 text-success flex-shrink-0 mr-3 mt-1" /> }
                            <div>
                                <p className="font-semibold text-dark dark:text-white">{item.claim}</p>
                                <p className="text-gray-600 dark:text-gray-300">{item.assessment}</p>
                            </div>
                        </div>
                         {item.communityFeedback && onVote && (
                            <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-600 flex items-center justify-between">
                                <div className="text-sm font-semibold text-gray-600 dark:text-gray-300">Community Consensus:</div>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2 text-gray-500" title="Agree"><HandThumbUpIcon className="h-5 w-5" /><span>{item.communityFeedback.agree.toLocaleString()}</span></div>
                                    <div className="flex items-center gap-2 text-gray-500" title="Disagree"><HandThumbDownIcon className="h-5 w-5" /><span>{item.communityFeedback.disagree.toLocaleString()}</span></div>
                                    {isLoggedIn && (
                                        <div className="flex items-center gap-1 border-l border-gray-200 dark:border-gray-600 ml-2 pl-4">
                                            <button onClick={() => onVote(index, 'agree')} aria-pressed={item.communityFeedback.userVote === 'agree'} className={`p-2 rounded-full transition-colors ${item.communityFeedback.userVote === 'agree' ? 'bg-success/20 text-success' : 'hover:bg-gray-200 dark:hover:bg-gray-600'}`}><HandThumbUpIcon className="h-5 w-5" /></button>
                                            <button onClick={() => onVote(index, 'disagree')} aria-pressed={item.communityFeedback.userVote === 'disagree'} className={`p-2 rounded-full transition-colors ${item.communityFeedback.userVote === 'disagree' ? 'bg-danger/20 text-danger' : 'hover:bg-gray-200 dark:hover:bg-gray-600'}`}><HandThumbDownIcon className="h-5 w-5" /></button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </li>
                ))}
                </ul>
            </div>
        )}

        {result.aiGeneratedContentProbability !== undefined && (
             <div>
                <h4 className="text-lg font-semibold text-dark dark:text-white mb-3 border-b border-gray-200 dark:border-gray-700 pb-2 flex items-center"><CpuChipIcon className="h-6 w-6 mr-2 text-secondary dark:text-teal-400" />AI Content Detection</h4>
                <div className="p-4 bg-light dark:bg-gray-700/50 rounded-lg space-y-4">
                     <AiProbabilityIndicator probability={result.aiGeneratedContentProbability} />
                     <div><p className="font-semibold text-dark dark:text-white">Rationale:</p><p className="text-gray-600 dark:text-gray-300">{result.aiGeneratedContentRationale}</p></div>
                </div>
            </div>
        )}
        
        {result.sources && result.sources.length > 0 && (
            <div>
                <h4 className="text-lg font-semibold text-dark dark:text-white mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">Verified Sources</h4>
                <ul className="space-y-2">
                    {result.sources.map((source, index) => (<li key={index}><a href={source.uri} target="_blank" rel="noopener noreferrer" className="flex items-center text-accent hover:text-primary dark:hover:text-blue-300"><LinkIcon className="h-4 w-4 mr-2 flex-shrink-0" /><span className="truncate">{source.title}</span></a></li>))}
                </ul>
            </div>
        )}
      </div>
    </div>
  );
};

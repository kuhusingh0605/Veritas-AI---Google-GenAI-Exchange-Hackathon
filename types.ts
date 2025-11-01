
export enum View {
    DASHBOARD = 'DASHBOARD',
    ANALYZER = 'ANALYZER',
    PROFILE = 'PROFILE',
    HISTORY = 'HISTORY',
    SETTINGS = 'SETTINGS',
}

export enum Theme {
    LIGHT = 'light',
    DARK = 'dark',
    SYSTEM = 'system',
}

export interface Source {
    uri: string;
    title: string;
}

export interface KeyClaim {
    claim: string;
    assessment: string;
    isMisleading: boolean;
    communityFeedback?: {
        agree: number;
        disagree: number;
        userVote?: 'agree' | 'disagree';
    };
}

export interface TranslationComparisonResult {
    hasSignificantDifferences: boolean;
    summaryOfDifferences: string;
    specificDifferences: {
        originalExcerpt: string;
        translatedExcerpt: string;
        differenceAnalysis: string;
    }[];
}

export interface AnalysisResult {
    credibilityScore: number;
    summary: string;
    eli5Summary: {
        claim: string;
        evidence: string;
        verdict: string;
    };
    keyClaims: KeyClaim[];
    sources: Source[];
    aiGeneratedContentProbability: number;
    aiGeneratedContentRationale: string;
    detectedLanguage: string;
    translationComparison?: TranslationComparisonResult;
}

export interface AnalysisHistoryItem {
    id: string;
    query: string;
    query2?: string;
    timestamp: string;
    result: AnalysisResult;
    analysisType: 'single' | 'comparison';
}

export type CandidateProfileMode =
  | 'standard'
  | 'career-switcher'
  | 'employment-gap'
  | 'fresh-grad';

export type JobTrackerStatus = 'Saved' | 'Applied' | 'Interview' | 'Offer';

export interface MissingKeyword {
  keyword: string;
  importance: 'Critical' | 'High' | 'Recommended' | string;
  context: string;
}

export interface WeakPhrase {
  original: string;
  issue: string;
  suggestedUpgrade: string;
}

export interface RecruiterRoast {
  firstImpressionVerdict: string;
  topNotice: string;
  redFlags: string[];
  sampleTransformation: {
    before: string;
    after: string;
    whyItWorks: string;
  };
}

export interface AtsScanResult {
  atsScore: number;
  riskLevel: 'High Rejection Risk' | 'Moderate Match' | 'Strong Match' | string;
  summaryVerdict: string;
  matchedKeywords: string[];
  missingKeywords: MissingKeyword[];
  weakPhrases: WeakPhrase[];
  formattingAlerts: string[];
  recruiterRoast?: RecruiterRoast;
}

export interface ResumeExperience {
  role: string;
  company: string;
  period: string;
  location: string;
  bullets: string[];
}

export interface ResumeEducation {
  degree: string;
  institution: string;
  year: string;
}

export interface OptimizedResume {
  candidateName: string;
  contactLine: string;
  headline: string;
  professionalSummary: string;
  coreCompetencies: string[];
  experiences: ResumeExperience[];
  education: ResumeEducation[];
  projectedAtsScore: number;
}

export interface CoverLetter {
  subjectLine: string;
  salutation: string;
  paragraphs: string[];
  signOff: string;
}

export interface LinkedinMakeover {
  headline: string;
  aboutSection: string;
  topSkills: string[];
}

export interface InterviewQuestionItem {
  id: number;
  category: string;
  question: string;
  whyAsked: string;
  starAnswer: {
    situation: string;
    task: string;
    action: string;
    result: string;
    fullScript: string;
  };
}

export interface CareerActionPlan {
  salaryScript: string;
  day30: string[];
  day60: string[];
  day90: string[];
}

export interface DirectOutreach {
  linkedinConnectionNote: string;
  coldEmailSubject: string;
  coldEmailBody: string;
  followUpSubject: string;
  followUpBody: string;
}

export interface JobApplicationKit {
  kitId?: string;
  isRedactedPreview?: boolean;
  optimizedResume: OptimizedResume;
  coverLetter: CoverLetter;
  linkedinMakeover: LinkedinMakeover;
  interviewQuestions: InterviewQuestionItem[];
  careerActionPlan: CareerActionPlan;
  directOutreach?: DirectOutreach;
}

export interface MockInterviewEvaluation {
  confidenceClarityScore: number;
  starBreakdown: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  strengths: string[];
  improvements: string[];
  improvedAnswer: string;
}

export interface SalaryNegotiationResult {
  offerAssessment: 'Below Market' | 'Competitive' | 'Strong Offer' | string;
  estimatedRange: {
    low: number;
    median: number;
    high: number;
    rationale: string;
  };
  targetCounterAmount: number;
  emailCounterScript: {
    subject: string;
    body: string;
  };
  phoneCounterScript: string;
  nonSalaryLevers: string[];
}

export type PlanTier = 'single' | 'pro';

export interface CountryCurrency {
  country: string;
  countryCode: string;
  flag: string;
  currencyCode: string;
  symbol: string;
  currencyName: string;
  featured?: boolean;
}

export interface SavedDocumentEntry {
  id: string;
  kitId?: string;
  savedAt: string;
  jobTitle: string;
  companyName?: string;
  candidateName: string;
  atsScore: number;
  projectedAtsScore: number;
  isUnlocked: boolean;
  status: JobTrackerStatus;
  notes?: string;
  resumeText: string;
  jobDescription: string;
  scanResult: AtsScanResult;
  kit: JobApplicationKit | null;
}

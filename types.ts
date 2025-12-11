export interface AudioDescription {
  timestamp: string; // "MM:SS" format
  seconds: number; // calculated seconds for easy comparison
  text: string;
}

export enum DescriptionMode {
  DENSE = 'Dense',
  MINIMAL = 'Minimal',
  EDUCATIONAL = 'Educational',
}

export interface ProcessingState {
  isProcessing: boolean;
  progress: number; // 0 to 100
  status: string;
}

export interface VideoMetadata {
  duration: number;
  width: number;
  height: number;
}

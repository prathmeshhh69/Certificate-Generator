
export interface PlacementInfo {
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  fontSize: number; // percentage of height
  color: string; // hex
  fontFamily: string;
}

export interface Student {
  id: string;
  name: string;
}

export interface AppState {
  templateImage: string | null;
  students: Student[];
  placement: PlacementInfo;
  isAnalyzing: boolean;
  isGenerating: boolean;
}

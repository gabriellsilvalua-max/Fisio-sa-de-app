export type TabType = 'home' | 'checkin' | 'records' | 'exercises' | 'profile' | 'evolution' | 'emergency' | 'food';

export type GlucoseType = 'Jejum' | 'Antes da refeição' | 'Após refeição' | 'Antes de dormir';

export interface HealthRecord {
  id: string;
  type: 'pressure' | 'glucose' | 'weight' | 'sleep';
  date: string;
  observations?: string;
  // Pressure specific
  systolic?: number;
  diastolic?: number;
  heartRate?: number;
  // Glucose specific
  glucoseValue?: number;
  glucoseType?: GlucoseType;
  symptoms?: string[];
  // Weight specific
  weight?: number;
  height?: number;
  bmi?: number;
  // Sleep specific
  sleepTime?: string;
  wakeTime?: string;
  sleepQuality?: 'Ruim' | 'Regular' | 'Boa' | 'Excelente';
}

export interface Medication {
  id: string;
  name: string;
  dose: string;
  frequency: string;
  times: string[];
  duration: string;
  takenToday: string[]; // list of times taken today
}

export interface Hydration {
  date: string;
  goal: number; // in ml
  consumed: number; // in ml
}

export interface DailyCheckIn {
  date: string;
  pressureMeasured: boolean;
  pressureValue?: string;
  glucoseMeasured: boolean;
  glucoseValue?: number;
  feeling: string;
  symptoms: string[];
  status: 'completed' | 'skipped' | 'pending';
}

export type ExerciseCategory = 
  | 'alongar' 
  | 'mobilidade' 
  | 'se mexer' 
  | 'para idosos' 
  | 'para circulação' 
  | 'para pressão' 
  | 'para diabetes';

export interface Exercise {
  id: string;
  title: string;
  description: string;
  duration: string;
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  category: ExerciseCategory;
  thumbnail: string;
  videoUrl?: string;
  benefits: string[];
  instructions: string[];
  precautions: string[];
  isFavorite?: boolean;
  isSaved?: boolean;
  isCompleted?: boolean;
}

export interface EmergencyInfo {
  contactName: string;
  contactPhone: string;
  allergies: string[];
  medications: string[];
  diseases: string[];
  bloodType: string;
}

export interface HealthGoal {
  id: string;
  title: string;
  target: number;
  current: number;
  unit: string;
  type: 'pressure' | 'glucose' | 'water' | 'exercise' | 'checkin';
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  carbs: number;
  sugar?: number;
  protein?: number;
  fat?: number;
}

export interface HealthThresholds {
  systolicMax: number;
  diastolicMax: number;
  glucoseMax: number;
  glucoseMin: number;
}

export interface PatientData {
  name: string;
  age: number;
  gender: string;
  birthDate: string;
  weight: number;
  height: number;
  hasHypertension: boolean;
  hasDiabetes: boolean;
  diabetesType?: string;
  otherConditions: string[];
  allergies: string[];
  medications: string[];
  measuresPressure: boolean;
  measuresGlucose: boolean;
  practicesExercise: boolean;
  sleepQuality: string;
  waterGoal: number;
  emergencyContactName: string;
  emergencyContactPhone: string;
  bloodType: string;
  notes: string;
  thresholds?: HealthThresholds;
  profilePicture?: string;
}

export interface AppSettings {
  isSimpleMode: boolean;
  registrationComplete: boolean;
  onboardingComplete: boolean;
}

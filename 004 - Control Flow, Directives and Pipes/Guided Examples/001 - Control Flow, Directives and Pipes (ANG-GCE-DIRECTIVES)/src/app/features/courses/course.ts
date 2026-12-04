export interface Course {
  id: number;
  title: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  startDate: string;
  tuition: number;
  seatsLeft: number;
}

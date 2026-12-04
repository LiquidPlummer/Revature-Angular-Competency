export interface Course {
  id: number;
  title: string;
  instructor: string;
  seatsLeft: number;
  format: 'in-person' | 'online' | 'hybrid';
}

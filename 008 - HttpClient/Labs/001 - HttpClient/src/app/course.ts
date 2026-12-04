export interface Course {
  id: number;
  title: string;
  instructor: string;
  startDate: string;
  tuition: number;
  seatsLeft: number;
}

export type NewCourse = Omit<Course, 'id'>;

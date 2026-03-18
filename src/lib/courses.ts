import { supabase } from './supabase';

export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  duration: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  thumbnail_url?: string;
  video_url?: string;
  is_certified: boolean;
  enrolled_count: number;
  created_at: string;
}

export interface Enrollment {
  id: string;
  course_id: string;
  user_id: string;
  progress: number;
  completed_at?: string;
  enrolled_at: string;
}

const levels = [
  { id: 'beginner', name: '入門' },
  { id: 'intermediate', name: '進階' },
  { id: 'advanced', name: '高級' },
];

// 獲取課程列表
export async function getCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching courses:', error);
    return [];
  }

  return data || [];
}

// 報名課程
export async function enrollCourse(courseId: string, userId: string): Promise<boolean> {
  const { error } = await supabase
    .from('enrollments')
    .insert({
      course_id: courseId,
      user_id: userId,
      progress: 0,
    });

  if (!error) {
    await supabase.rpc('increment_enrollment_count', { course_id: courseId });
    return true;
  }

  return false;
}

// 更新學習進度
export async function updateProgress(
  enrollmentId: string,
  progress: number
): Promise<boolean> {
  const updateData: any = { progress };
  
  if (progress >= 100) {
    updateData.completed_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from('enrollments')
    .update(updateData)
    .eq('id', enrollmentId);

  return !error;
}

// 獲取用戶已報名課程
export async function getUserEnrollments(userId: string) {
  const { data, error } = await supabase
    .from('enrollments')
    .select(`
      *,
      course:course_id (*)
    `)
    .eq('user_id', userId)
    .order('enrolled_at', { ascending: false });

  if (error) {
    console.error('Error fetching enrollments:', error);
    return [];
  }

  return data || [];
}

export { levels };

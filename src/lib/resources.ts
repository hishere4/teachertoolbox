import { supabase } from './supabase';

export interface Resource {
  id: string;
  title: string;
  description: string;
  subject: string;
  grade_level: string;
  resource_type: 'lesson_plan' | 'worksheet' | 'presentation' | 'video' | 'other';
  file_url: string;
  file_name: string;
  file_size: number;
  download_count: number;
  user_id: string;
  user_name: string;
  created_at: string;
}

const resourceTypes = [
  { id: 'lesson_plan', name: '教案' },
  { id: 'worksheet', name: '工作紙' },
  { id: 'presentation', name: '簡報' },
  { id: 'video', name: '影片' },
  { id: 'other', name: '其他' },
];

// 上傳資源
export async function uploadResource(resource: {
  title: string;
  description: string;
  subject: string;
  gradeLevel: string;
  resourceType: string;
  file: File;
  userId: string;
  userName: string;
}) {
  // 上傳檔案到 Storage
  const fileExt = resource.file.name.split('.').pop();
  const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
  const filePath = `resources/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('resources')
    .upload(filePath, resource.file);

  if (uploadError) {
    console.error('Error uploading file:', uploadError);
    return null;
  }

  // 獲取公開 URL
  const { data: { publicUrl } } = supabase.storage
    .from('resources')
    .getPublicUrl(filePath);

  // 創建資源記錄
  const { data, error } = await supabase
    .from('resources')
    .insert({
      title: resource.title,
      description: resource.description,
      subject: resource.subject,
      grade_level: resource.gradeLevel,
      resource_type: resource.resourceType,
      file_url: publicUrl,
      file_name: resource.file.name,
      file_size: resource.file.size,
      download_count: 0,
      user_id: resource.userId,
      user_name: resource.userName,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating resource:', error);
    return null;
  }

  return data;
}

// 獲取資源列表
export async function getResources(filters?: {
  subject?: string;
  gradeLevel?: string;
  resourceType?: string;
}): Promise<Resource[]> {
  let query = supabase
    .from('resources')
    .select('*')
    .order('created_at', { ascending: false });

  if (filters?.subject) {
    query = query.eq('subject', filters.subject);
  }
  if (filters?.gradeLevel) {
    query = query.eq('grade_level', filters.gradeLevel);
  }
  if (filters?.resourceType) {
    query = query.eq('resource_type', filters.resourceType);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching resources:', error);
    return [];
  }

  return data || [];
}

// 記錄下載
export async function trackDownload(resourceId: string) {
  await supabase.rpc('increment_download_count', { resource_id: resourceId });
}

export { resourceTypes };

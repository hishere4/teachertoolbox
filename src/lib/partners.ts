import { supabase } from './supabase';

export interface Partner {
  id: string;
  name: string;
  type: 'school' | 'company' | 'organization';
  logo_url?: string;
  website?: string;
  description: string;
  benefits: string[];
  contact_email: string;
  status: 'pending' | 'active' | 'inactive';
  joined_at: string;
}

export interface Sponsorship {
  id: string;
  partner_id: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  amount: number;
  start_date: string;
  end_date: string;
  benefits: string[];
  is_active: boolean;
}

const tiers = [
  {
    id: 'bronze',
    name: '銅級',
    amount: 5000,
    benefits: ['Logo 展示', '月度報告', '優先客服'],
  },
  {
    id: 'silver',
    name: '銀級',
    amount: 15000,
    benefits: ['Logo 展示', '月度報告', '優先客服', '專屬推廣', '活動合作'],
  },
  {
    id: 'gold',
    name: '金級',
    amount: 50000,
    benefits: ['Logo 展示', '月度報告', '優先客服', '專屬推廣', '活動合作', 'API 訪問', '定制功能'],
  },
  {
    id: 'platinum',
    name: '白金級',
    amount: 100000,
    benefits: ['所有金級權益', '戰略合作', '聯合品牌', '專屬客戶成功經理'],
  },
];

// 申請成為合作夥伴
export async function applyPartner(partner: {
  name: string;
  type: 'school' | 'company' | 'organization';
  website?: string;
  description: string;
  contactEmail: string;
}) {
  const { data, error } = await supabase
    .from('partners')
    .insert({
      name: partner.name,
      type: partner.type,
      website: partner.website,
      description: partner.description,
      contact_email: partner.contactEmail,
      status: 'pending',
      benefits: [],
    })
    .select()
    .single();

  if (error) {
    console.error('Error applying partner:', error);
    return null;
  }

  return data;
}

// 獲取合作夥伴列表
export async function getPartners(status?: string): Promise<Partner[]> {
  let query = supabase
    .from('partners')
    .select('*')
    .order('joined_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching partners:', error);
    return [];
  }

  return data || [];
}

// 創建贊助
export async function createSponsorship(sponsorship: {
  partnerId: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  startDate: string;
  endDate: string;
}) {
  const tierData = tiers.find(t => t.id === sponsorship.tier);
  
  const { data, error } = await supabase
    .from('sponsorships')
    .insert({
      partner_id: sponsorship.partnerId,
      tier: sponsorship.tier,
      amount: tierData?.amount || 0,
      start_date: sponsorship.startDate,
      end_date: sponsorship.endDate,
      benefits: tierData?.benefits || [],
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating sponsorship:', error);
    return null;
  }

  return data;
}

export { tiers };

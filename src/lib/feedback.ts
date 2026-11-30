import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

const GENERIC = 'Something went wrong. Please try again.';

export interface FeedbackDraft {
  customer_name: string;
  contact: string;
  rating: number | null;
  message: string;
}

export interface Feedback extends FeedbackDraft {
  id: string;
  created_at: string;
  read_at: string | null;
}

export function usePublicReviewUrl(): string {
  const [url, setUrl] = useState('');
  useEffect(() => {
    supabase.rpc('public_review_url').then(({ data, error }) => {
      if (error) return console.error('review url fetch failed', error);
      if (typeof data === 'string' && /^https:\/\/\S+$/.test(data)) setUrl(data);
    });
  }, []);
  return url;
}

export async function submitFeedback(draft: FeedbackDraft): Promise<string | null> {
  const { error } = await supabase.from('customer_feedback').insert(draft);
  if (error) {
    console.error('feedback submit failed', error);
    return 'We could not send your feedback. Please try again, or call or text us.';
  }
  return null;
}

export async function fetchFeedback(): Promise<Feedback[] | null> {
  const { data, error } = await supabase
    .from('customer_feedback')
    .select('id, created_at, customer_name, contact, rating, message, read_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) {
    console.error('feedback fetch failed', error);
    return null;
  }
  return (data ?? []) as Feedback[];
}

export async function markFeedbackRead(id: string, read: boolean): Promise<string | null> {
  const { error } = await supabase.from('customer_feedback').update({ read_at: read ? new Date().toISOString() : null }).eq('id', id);
  if (error) {
    console.error('feedback update failed', error);
    return GENERIC;
  }
  return null;
}

export async function removeFeedback(id: string): Promise<string | null> {
  const { error } = await supabase.from('customer_feedback').delete().eq('id', id);
  if (error) {
    console.error('feedback remove failed', error);
    return GENERIC;
  }
  return null;
}

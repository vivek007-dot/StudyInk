'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface ConversationRecord {
  id: string;
  user_id: string;
  document_id?: string | null;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface MessageRecord {
  id: string;
  conversation_id: string;
  user_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  sources?: { documentTitle: string; snippet?: string }[];
  created_at: string;
}

export async function fetchConversations() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { conversations: [] };

    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) {
      console.warn('Conversations table query notice:', error.message);
      return { conversations: [], notice: error.message };
    }

    return { conversations: data || [] };
  } catch (err: any) {
    console.warn('Error fetching conversations:', err.message);
    return { conversations: [] };
  }
}

export async function createConversation(title: string = 'New Study Session', documentId?: string | null) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Not authenticated' };

    const { data, error } = await supabase
      .from('conversations')
      .insert([
        {
          user_id: user.id,
          title,
          document_id: documentId || null,
        }
      ])
      .select()
      .single();

    if (error) {
      console.warn('Create conversation warning:', error.message);
      return { error: error.message };
    }

    revalidatePath('/dashboard/chat');
    return { conversation: data };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function deleteConversation(id: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Not authenticated' };

    const { error } = await supabase
      .from('conversations')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) return { error: error.message };

    revalidatePath('/dashboard/chat');
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function fetchMessages(conversationId: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { messages: [] };

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (error) {
      console.warn('Messages table query notice:', error.message);
      return { messages: [] };
    }

    return { messages: data || [] };
  } catch (_err: any) {
    return { messages: [] };
  }
}

export async function saveMessage(
  conversationId: string,
  role: 'user' | 'assistant',
  content: string,
  sources: { documentTitle: string; snippet?: string }[] = []
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Not authenticated' };

    const { data, error } = await supabase
      .from('messages')
      .insert([
        {
          conversation_id: conversationId,
          user_id: user.id,
          role,
          content,
          sources,
        }
      ])
      .select()
      .single();

    if (error) {
      console.warn('Save message warning:', error.message);
      return { error: error.message };
    }

    // Update conversation timestamp
    await supabase
      .from('conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    return { message: data };
  } catch (err: any) {
    return { error: err.message };
  }
}

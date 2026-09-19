'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function fetchNotes() {
  const supabase = await createClient()

  // Ensure user is authenticated
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .order('updated_at', { ascending: false })

  if (error) {
    console.error('Error fetching notes:', error)
    return { error: error.message }
  }

  return { notes: data }
}

export async function createNote(data?: { title?: string, content?: string, color?: string }) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: note, error } = await supabase
    .from('notes')
    .insert([
      {
        user_id: user.id,
        title: data?.title || 'Untitled Note',
        content: data?.content || '',
        preview: data?.content ? data.content.substring(0, 100) : '',
        color: data?.color || 'bg-yellow-100',
      }
    ])
    .select()
    .single()

  if (error) {
    console.error('Error creating note:', error)
    return { error: error.message }
  }

  revalidatePath('/dashboard/notes')
  return { note }
}

export async function updateNote(id: string, data: { title?: string, content?: string, color?: string }) {
  const supabase = await createClient()

  // Verify auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const updateData: any = { ...data };
  if (data.content !== undefined) {
    updateData.preview = data.content.substring(0, 100);
  }

  const { data: note, error } = await supabase
    .from('notes')
    .update(updateData)
    .eq('id', id)
    .eq('user_id', user.id) // Ensure user owns the note
    .select()
    .single()

  if (error) {
    console.error('Error updating note:', error)
    return { error: error.message }
  }

  revalidatePath('/dashboard/notes')
  return { note }
}

export async function deleteNote(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('Error deleting note:', error)
    return { error: error.message }
  }

  revalidatePath('/dashboard/notes')
  return { success: true }
}

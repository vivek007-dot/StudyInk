'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function fetchDocuments() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching documents:', error)
    return { error: error.message }
  }

  return { documents: data }
}

export async function createDocumentRecord(data: {
  title: string
  file_name: string
  file_type: string
  file_size: number
  storage_path: string
}) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: document, error } = await supabase
    .from('documents')
    .insert([
      {
        user_id: user.id,
        status: 'processing',
        ...data,
      }
    ])
    .select()
    .single()

  if (error) {
    console.error('Error creating document:', error)
    return { error: error.message }
  }

  revalidatePath('/dashboard/documents')
  return { document }
}

export async function deleteDocument(id: string, storagePath: string) {
  const supabase = await createClient()

  // Delete from storage first
  const { error: storageError } = await supabase.storage
    .from('documents')
    .remove([storagePath])

  if (storageError) {
    console.error('Error deleting file from storage:', storageError)
    // Continue anyway to try to clean up the DB record
  }

  // Delete from database
  const { error: dbError } = await supabase
    .from('documents')
    .delete()
    .eq('id', id)

  if (dbError) {
    console.error('Error deleting document record:', dbError)
    return { error: dbError.message }
  }

  revalidatePath('/dashboard/documents')
  return { success: true }
}

export async function updateDocumentStatus(id: string, status: string) {
  const supabase = await createClient()

  // Verify auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: document, error } = await supabase
    .from('documents')
    .update({ status })
    .eq('id', id)
    .eq('user_id', user.id) // Ensure user owns the document
    .select()
    .single()

  if (error) {
    console.error('Error updating document status:', error)
    return { error: error.message }
  }

  revalidatePath('/dashboard/documents')
  return { document }
}

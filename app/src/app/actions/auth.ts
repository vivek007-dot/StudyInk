'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function login(formData: FormData) {
  try {
    const supabase = await createClient()

    const data = {
      email: formData.get('email') as string,
      password: formData.get('password') as string,
    }

    const { error } = await supabase.auth.signInWithPassword(data)

    if (error) {
      if (error.message.includes('fetch failed') || error.message.includes('Failed to fetch')) {
        return {
          error: 'Unable to reach the Supabase authentication server. Your Supabase project may be paused due to inactivity (free tier). Please unpause it at https://supabase.com/dashboard or check your .env.local keys.'
        }
      }
      return { error: error.message }
    }

    revalidatePath('/dashboard')
  } catch (err: any) {
    if (err?.message === 'NEXT_REDIRECT' || err?.digest?.startsWith('NEXT_REDIRECT')) {
      throw err;
    }
    console.error('Login action error:', err);
    if (err?.message?.includes('fetch failed') || err?.cause?.code === 'ENOTFOUND') {
      return {
        error: 'Unable to reach the Supabase authentication server. Your Supabase project may be paused due to inactivity (free tier). Please unpause it at https://supabase.com/dashboard or check your .env.local keys.'
      }
    }
    return { error: err?.message || 'An unexpected error occurred during sign in.' };
  }

  redirect('/dashboard')
}

export async function signup(formData: FormData) {
  try {
    const supabase = await createClient()

    const data = {
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      options: {
        data: {
          first_name: formData.get('firstName') as string,
          last_name: formData.get('lastName') as string,
        }
      }
    }

    const { error } = await supabase.auth.signUp(data)

    if (error) {
      if (error.message.includes('fetch failed') || error.message.includes('Failed to fetch')) {
        return {
          error: 'Unable to reach the Supabase authentication server. Your Supabase project may be paused due to inactivity (free tier). Please unpause it at https://supabase.com/dashboard or check your .env.local keys.'
        }
      }
      return { error: error.message }
    }

    revalidatePath('/dashboard')
  } catch (err: any) {
    if (err?.message === 'NEXT_REDIRECT' || err?.digest?.startsWith('NEXT_REDIRECT')) {
      throw err;
    }
    console.error('Signup action error:', err);
    if (err?.message?.includes('fetch failed') || err?.cause?.code === 'ENOTFOUND') {
      return {
        error: 'Unable to reach the Supabase authentication server. Your Supabase project may be paused due to inactivity (free tier). Please unpause it at https://supabase.com/dashboard or check your .env.local keys.'
      }
    }
    return { error: err?.message || 'An unexpected error occurred during registration.' };
  }

  redirect('/dashboard')
}

export async function logout() {
  const supabase = await createClient()

  const { error } = await supabase.auth.signOut()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
  redirect('/login')
}

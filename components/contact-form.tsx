'use client';

import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { profile } from '@/lib/site';

const empty = { name: '', email: '', subject: '', message: '' };

export function ContactForm() {
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState(empty);
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      if (!supabase) throw new Error('Supabase is not configured');
      const { error } = await supabase.from('contacts').insert([form]);
      if (error) throw error;
      toast({
        title: 'Message sent',
        description: 'Thanks for writing. I usually reply within 24 hours.',
      });
      setForm(empty);
    } catch (error) {
      console.error('Error submitting form:', error);
      toast({
        title: 'Message not sent',
        description: `Your message is still in the form. Try again, or email ${profile.email} directly.`,
        variant: 'destructive',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="name" className="mb-2 block text-[0.95rem] text-mist">
          Name
        </label>
        <input id="name" name="name" autoComplete="name" required value={form.name} onChange={handleChange} className="field" />
      </div>
      <div>
        <label htmlFor="email" className="mb-2 block text-[0.95rem] text-mist">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={handleChange}
          className="field"
        />
      </div>
      <div>
        <label htmlFor="subject" className="mb-2 block text-[0.95rem] text-mist">
          Subject
        </label>
        <input id="subject" name="subject" required value={form.subject} onChange={handleChange} className="field" />
      </div>
      <div>
        <label htmlFor="message" className="mb-2 block text-[0.95rem] text-mist">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          value={form.message}
          onChange={handleChange}
          className="field min-h-[150px]"
        />
      </div>
      <button type="submit" className="btn btn-solid w-full" disabled={sending}>
        {sending ? 'Sending message…' : 'Send message'}
      </button>
    </form>
  );
}

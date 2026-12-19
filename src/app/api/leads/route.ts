import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { recordVisitorLead } from '@/lib/db';

const LeadSchema = z.object({
  visitorName: z.string().trim().optional(),
  email: z.string().trim().email().optional().or(z.literal('')),
  phone: z.string().trim().optional(),
  sourcePage: z.string().trim().min(1),
  actionType: z.string().trim().min(1),
  plotAddress: z.string().trim().optional(),
  plotSize: z.string().trim().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  budgetPkr: z.number().optional(),
  quotationNotes: z.string().trim().optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = await request.json();
    const parsed = LeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid lead payload.' }, { status: 400 });
    }

    const d = parsed.data;
    const id = recordVisitorLead({
      user_id: user?.id ?? null,
      visitor_name: d.visitorName || user?.full_name || null,
      email: d.email || user?.email || null,
      phone: d.phone || user?.phone || null,
      source_page: d.sourcePage,
      action_type: d.actionType,
      plot_address: d.plotAddress ?? null,
      plot_size: d.plotSize ?? null,
      latitude: d.latitude ?? null,
      longitude: d.longitude ?? null,
      budget_pkr: d.budgetPkr ?? null,
      quotation_notes: d.quotationNotes ?? null,
    });

    return NextResponse.json({ ok: true, leadId: id });
  } catch (err) {
    console.error('[LEAD CAPTURE ERROR]', err);
    return NextResponse.json({ error: 'Failed to log activity.' }, { status: 500 });
  }
}

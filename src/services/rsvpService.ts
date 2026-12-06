export interface RsvpPayload {
  submissionId: string;
  guestName: string;
  side: 'bride' | 'groom';
  attending: boolean;
  guestCount: number;
  additionalGuests: string;
  selectedCeremonies: string[];
  dietaryNotes: string;
  blessingMessage: string;
  submittedAt: string;
}

export interface RsvpResult {
  ok: boolean;
  mode: 'live' | 'demo';
  message: string;
}

export async function submitRsvp(
  payload: RsvpPayload,
  endpointUrl: string,
): Promise<RsvpResult> {
  if (!payload.guestName.trim()) {
    return { ok: false, mode: endpointUrl ? 'live' : 'demo', message: 'Please enter your full name.' };
  }

  if (!endpointUrl) {
    // Clearly labelled demonstration mode when no Apps Script / backend endpoint is configured
    await new Promise((r) => setTimeout(r, 600));
    return {
      ok: true,
      mode: 'demo',
      message: 'Recorded in demonstration mode (no live RSVP endpoint configured yet).',
    };
  }

  const res = await fetch(endpointUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`RSVP submission failed (${res.status})`);
  }

  return {
    ok: true,
    mode: 'live',
    message: 'Your RSVP has been saved.',
  };
}

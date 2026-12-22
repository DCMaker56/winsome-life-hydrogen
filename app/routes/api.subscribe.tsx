/**
 * POST /api/subscribe — the newsletter forms (Stay in Touch, Join the List)
 * send an email address here. We create or update a Shopify customer and
 * subscribe them to email marketing, and only report success once Shopify
 * confirms the save.
 *
 * To avoid leaking who is already a customer, new and existing subscribers get
 * the same success response. A filled honeypot is treated as success without
 * saving anything.
 */
import type {Route} from './+types/api.subscribe';
import {subscribeEmail} from '~/lib/newsletter.server';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function action({request, context}: Route.ActionArgs) {
  if (request.method !== 'POST')
    return Response.json({ok: false, error: 'Method not allowed'}, {status: 405});

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ok: false, error: 'invalid'}, {status: 400});
  }

  // Honeypot: real visitors never see or fill this field. Report success
  // without saving so bots can't tell it was ignored.
  if (String(form.get('website') ?? '').trim()) {
    return Response.json({ok: true}, {status: 200});
  }

  const email = String(form.get('email') ?? '')
    .trim()
    .toLowerCase()
    .slice(0, 254);
  if (!EMAIL_RE.test(email))
    return Response.json({ok: false, error: 'invalid'}, {status: 400});

  const result = await subscribeEmail(context.env, email);
  if (!result.ok)
    return Response.json({ok: false, error: 'unavailable'}, {status: 503});

  return Response.json({ok: true}, {status: 200});
}

/*
 * Newsletter subscription — turns a website newsletter signup into a Shopify
 * customer subscribed to email marketing, so each signup is a real, counted
 * contact (not just a toast). Returns success only when Shopify confirms the
 * save, so the forms never show a false success.
 *
 * Reuses the Admin API auth (getAdminToken, the client-credentials grant) and
 * the store domain / API version from corporate-inquiry.server. The app behind
 * SHOPIFY_ADMIN_CLIENT_ID (or the PRIVATE_ADMIN_API_TOKEN legacy token) needs
 * the `read_customers` and `write_customers` scopes, plus protected customer
 * data access for email. Until those are granted every call fails loudly and
 * the form shows its error state — never a false success.
 *
 * It never overwrites an existing customer's name, tags or notes: a brand-new
 * subscriber is created with the `newsletter-website` tag and marketing
 * consent; an existing customer only has their email marketing consent updated.
 */
import {
  ADMIN_API_VERSION,
  ADMIN_SHOP_DOMAIN,
  getAdminToken,
} from './corporate-inquiry.server';

const NEWSLETTER_TAG = 'newsletter-website';

const CUSTOMER_BY_EMAIL = `
  query CustomerByEmail($email: String!) {
    customerByIdentifier(identifier: {emailAddress: $email}) {
      id
      defaultEmailAddress { marketingState }
    }
  }
`;

const CUSTOMER_CREATE = `
  mutation CreateSubscriber($input: CustomerInput!) {
    customerCreate(input: $input) {
      customer { id }
      userErrors { field message }
    }
  }
`;

const CONSENT_UPDATE = `
  mutation UpdateConsent($input: CustomerEmailMarketingConsentUpdateInput!) {
    customerEmailMarketingConsentUpdate(input: $input) {
      customer { id }
      userErrors { field message }
    }
  }
`;

type UserError = {field?: string[] | null; message: string};

type GraphqlResult<T> = {
  data?: T;
  errors?: unknown;
} | null;

/**
 * Runs one Admin GraphQL operation. Returns the parsed body, or null when the
 * HTTP request itself failed (so callers treat it as "not saved"). Never logs
 * the email address.
 */
async function adminGraphql<T>(
  token: string,
  query: string,
  variables: Record<string, unknown>,
): Promise<GraphqlResult<T>> {
  const res = await fetch(
    `https://${ADMIN_SHOP_DOMAIN}/admin/api/${ADMIN_API_VERSION}/graphql.json`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': token,
      },
      body: JSON.stringify({query, variables}),
    },
  );
  if (!res.ok) {
    console.error('Newsletter signup: Admin API HTTP', res.status);
    return null;
  }
  return (await res.json()) as GraphqlResult<T>;
}

function emailMarketingConsent() {
  return {
    marketingState: 'SUBSCRIBED',
    marketingOptInLevel: 'SINGLE_OPT_IN',
    consentUpdatedAt: new Date().toISOString(),
  };
}

/** True when a create failed only because the email already belongs to a customer. */
function isAlreadyTaken(errors: UserError[]): boolean {
  return errors.some(
    (e) =>
      /taken|already|exists/i.test(e.message) ||
      (e.field ?? []).some((f) => f.toLowerCase().includes('email')),
  );
}

/** Subscribes an existing customer by id. Returns true only on confirmed save. */
async function updateConsent(token: string, customerId: string): Promise<boolean> {
  const json = await adminGraphql<{
    customerEmailMarketingConsentUpdate?: {
      customer?: {id: string} | null;
      userErrors?: UserError[];
    };
  }>(token, CONSENT_UPDATE, {
    input: {customerId, emailMarketingConsent: emailMarketingConsent()},
  });
  const result = json?.data?.customerEmailMarketingConsentUpdate;
  if (!result?.customer?.id) {
    console.error(
      'Newsletter signup: consent update failed:',
      JSON.stringify(result?.userErrors ?? json?.errors),
    );
    return false;
  }
  return true;
}

/**
 * Subscribes `email` to email marketing in Shopify. Resolves to {ok: true}
 * only when Shopify confirms the customer is subscribed. Safe to call with an
 * already-subscribed email (it changes nothing and reports success).
 */
export async function subscribeEmail(
  env: Env,
  email: string,
): Promise<{ok: boolean}> {
  try {
    const token = await getAdminToken(env);
    if (!token) return {ok: false};

    // 1. Look the customer up by email.
    const lookup = await adminGraphql<{
      customerByIdentifier?: {
        id: string;
        defaultEmailAddress?: {marketingState?: string} | null;
      } | null;
    }>(token, CUSTOMER_BY_EMAIL, {email});
    if (lookup === null) return {ok: false};

    const existing = lookup.data?.customerByIdentifier;
    if (existing?.id) {
      // Already subscribed → nothing to do.
      if (existing.defaultEmailAddress?.marketingState === 'SUBSCRIBED') {
        return {ok: true};
      }
      // Exists but not subscribed → update consent only (never touch name/tags).
      return {ok: await updateConsent(token, existing.id)};
    }

    // 2. No customer yet → create one, subscribed, tagged for counting.
    const created = await adminGraphql<{
      customerCreate?: {
        customer?: {id: string} | null;
        userErrors?: UserError[];
      };
    }>(token, CUSTOMER_CREATE, {
      input: {
        email,
        emailMarketingConsent: emailMarketingConsent(),
        tags: [NEWSLETTER_TAG],
      },
    });
    if (created === null) return {ok: false};

    const createResult = created.data?.customerCreate;
    if (createResult?.customer?.id) return {ok: true};

    // 3. Lost a race — the email was taken between lookup and create. Re-look
    //    up and update that customer's consent instead.
    const errors = createResult?.userErrors ?? [];
    if (errors.length && isAlreadyTaken(errors)) {
      const retry = await adminGraphql<{
        customerByIdentifier?: {id: string} | null;
      }>(token, CUSTOMER_BY_EMAIL, {email});
      const found = retry?.data?.customerByIdentifier;
      if (found?.id) return {ok: await updateConsent(token, found.id)};
    }

    console.error(
      'Newsletter signup: customer create failed:',
      JSON.stringify(errors.length ? errors : created.errors),
    );
    return {ok: false};
  } catch (err) {
    console.error('Newsletter signup: unexpected error:', err);
    return {ok: false};
  }
}

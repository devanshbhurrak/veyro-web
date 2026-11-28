import type { CompanyFormData } from '@/modules/onboarding/schemas/company.schema';
import { BUSINESS_TYPES, GST_STATES } from '@/modules/onboarding/types/onboarding.types';

function labelFor(options: readonly { value: string; label: string }[], value?: string): string {
  return options.find((option) => option.value === value)?.label ?? value ?? '—';
}

function valueOrDash(value?: string | null): string {
  return value && value.trim() !== '' ? value : '—';
}

function SummarySection({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <dl className="divide-y divide-border rounded-lg border border-border">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 px-3 py-2 sm:flex-row sm:gap-4">
            <dt className="w-48 shrink-0 text-sm text-muted-foreground">{label}</dt>
            <dd className="text-sm break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function OnboardingSummary({ values }: { values: CompanyFormData }) {
  return (
    <div className="space-y-6">
      <SummarySection
        title="Business"
        rows={[
          ['Business name', valueOrDash(values.trade_name)],
          ['Legal name', valueOrDash(values.legal_name)],
          ['Business type', labelFor(BUSINESS_TYPES, values.business_type)],
          ['PAN', valueOrDash(values.pan)],
        ]}
      />
      <SummarySection
        title="Contact"
        rows={[
          ['Email', valueOrDash(values.email)],
          ['Phone', valueOrDash(values.phone)],
          ['Website', valueOrDash(values.website)],
        ]}
      />
      <SummarySection
        title="Address"
        rows={[
          ['Address line 1', valueOrDash(values.address_line1)],
          ['Address line 2', valueOrDash(values.address_line2)],
          ['City', valueOrDash(values.city)],
          ['District', valueOrDash(values.district)],
          ['State', labelFor(GST_STATES, values.state_code)],
          ['PIN code', valueOrDash(values.postal_code)],
          ['Country', 'India'],
        ]}
      />
      <SummarySection
        title="Tax"
        rows={
          values.gst_profile === 'registered'
            ? [
                ['GST status', 'Registered'],
                ['GSTIN', valueOrDash(values.gstin)],
                [
                  'Registration type',
                  values.registration_type === 'composition' ? 'Composition' : 'Regular',
                ],
                ['Registration state', labelFor(GST_STATES, values.registration_state)],
                ['Registration legal name', valueOrDash(values.registration_legal_name)],
                ['Registration trade name', valueOrDash(values.registration_trade_name)],
              ]
            : [['GST status', 'Not registered']]
        }
      />
      <SummarySection
        title="Preferences"
        rows={[
          ['Base currency', 'INR (Indian rupee)'],
          ['Timezone', valueOrDash(values.timezone)],
          [
            'Financial year',
            values.financial_year_start && values.financial_year_end
              ? `${values.financial_year_start} to ${values.financial_year_end}`
              : 'Default Indian financial year (1 April – 31 March)',
          ],
          ['Date format', valueOrDash(values.date_format)],
          ['Invoice prefix', valueOrDash(values.invoice_prefix)],
          ['Number padding', String(values.number_padding)],
          ['Next invoice number', String(values.starting_number)],
        ]}
      />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import type { CreateCompanyRequest } from '@/services/api/generated';
import { PATHS } from '@/app/router/paths';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { AuthAlert } from '@/modules/auth/components/auth-alert';
import { TextField } from '@/modules/auth/components/text-field';
import { SessionLoadingScreen } from '@/modules/auth/components/session-status';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { applyServerFieldErrors, getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import { cn } from '@/lib/utils';
import { useZodForm } from '@/lib/use-zod-form';
import { newIdempotencyKey } from '@/lib/idempotency';
import {
  clearCompanyDraft,
  readCompanyDraft,
  writeCompanyDraft,
} from '@/modules/onboarding/hooks/use-company-draft';
import { useCreateCompany } from '@/modules/onboarding/hooks/use-onboarding';
import { OnboardingLayout } from '@/modules/onboarding/components/onboarding-layout';
import { OnboardingNavigation } from '@/modules/onboarding/components/onboarding-navigation';
import { OnboardingSummary } from '@/modules/onboarding/components/onboarding-summary';
import { SelectField } from '@/modules/onboarding/components/select-field';
import { SearchableSelectField } from '@/modules/onboarding/components/searchable-select-field';
import { companySchema, type CompanyFormData } from '@/modules/onboarding/schemas/company.schema';
import {
  BUSINESS_TYPES,
  COMPANY_DRAFT_DEFAULTS,
  COMPANY_STEPS,
  DATE_FORMATS,
  GST_STATES,
  REGISTRATION_TYPES,
  type CompanyDraft,
  type CompanyStep,
} from '@/modules/onboarding/types/onboarding.types';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';

const STEP_FIELDS: Record<CompanyStep, (keyof CompanyFormData)[]> = {
  business: ['trade_name', 'legal_name', 'business_type', 'pan'],
  contact: ['email', 'phone', 'website'],
  address: ['address_line1', 'address_line2', 'city', 'district', 'state_code', 'postal_code'],
  tax: [
    'gst_profile',
    'registration_type',
    'gstin',
    'registration_state',
    'registration_legal_name',
    'registration_trade_name',
  ],
  preferences: [
    'timezone',
    'financial_year_start',
    'financial_year_end',
    'date_format',
    'invoice_prefix',
    'number_padding',
    'starting_number',
  ],
  review: [],
};

const STEP_COPY: Record<CompanyStep, { title: string; description: string }> = {
  business: {
    title: 'Tell us about your business',
    description: 'This information appears on your documents and reports.',
  },
  contact: {
    title: 'How can customers reach you?',
    description: 'Optional contact details for your business profile.',
  },
  address: {
    title: 'Where is your business located?',
    description: 'Your registered place of business. This drives your GST state.',
  },
  tax: {
    title: 'GST and tax registration',
    description: 'Register your GST details, or confirm that the business is not registered.',
  },
  preferences: {
    title: 'Financial preferences',
    description: 'Defaults for your first financial year and document numbering.',
  },
  review: {
    title: 'Review your business profile',
    description: 'Check the details before Veyro creates the company and its accounting defaults.',
  },
};

const DATE_FORMAT_OPTIONS = DATE_FORMATS.map((value) => ({ value, label: value }));

function optionalValue(value?: string): string {
  return value?.trim() ?? '';
}

export function CompanyProfilePage() {
  useDocumentTitle('Set up your business');
  const navigate = useNavigate();
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);
  const workspaceId = setup.workspace?.id ?? null;
  const createCompany = useCreateCompany(workspaceId);
  const [step, setStep] = useState<CompanyStep>('business');
  const [formError, setFormError] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);

  const draft = workspaceId ? readCompanyDraft(workspaceId) : null;

  const form = useZodForm<CompanyFormData>(companySchema, {
    defaultValues: { ...COMPANY_DRAFT_DEFAULTS, ...draft } as CompanyFormData,
    mode: 'onBlur',
  });
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    trigger,
    watch,
    formState: { errors, isSubmitting },
  } = form;

  const gstProfile = watch('gst_profile');
  const stateCode = watch('state_code');
  const registrationState = watch('registration_state');

  useEffect(() => {
    if (!workspaceId) return;
    const subscription = watch((values) =>
      writeCompanyDraft(workspaceId, values as Partial<CompanyDraft>)
    );
    return () => subscription.unsubscribe();
  }, [watch, workspaceId]);

  useEffect(() => {
    if (gstProfile === 'registered' && !registrationState && stateCode) {
      setValue('registration_state', stateCode);
    }
  }, [gstProfile, registrationState, stateCode, setValue]);

  if (!workspaceId) {
    return <SessionLoadingScreen message="Loading your workspace…" />;
  }

  const stepIndex = COMPANY_STEPS.findIndex((candidate) => candidate.id === step);
  const isPending = isSubmitting || createCompany.isPending;

  async function goNext() {
    const valid = await trigger(STEP_FIELDS[step], { shouldFocus: true });
    if (!valid) return;
    const next = COMPANY_STEPS[stepIndex + 1];
    if (next) setStep(next.id);
  }

  function goBack() {
    const previous = COMPANY_STEPS[stepIndex - 1];
    if (previous) setStep(previous.id);
  }

  async function onSubmit(values: CompanyFormData) {
    if (!workspaceId) return;
    setFormError(null);
    const key = idempotencyKey ?? newIdempotencyKey();
    if (!idempotencyKey) setIdempotencyKey(key);

    const registered = values.gst_profile === 'registered';
    const payload: CreateCompanyRequest = {
      trade_name: values.trade_name.trim(),
      legal_name: optionalValue(values.legal_name),
      business_type: values.business_type as CreateCompanyRequest['business_type'],
      pan: optionalValue(values.pan),
      email: optionalValue(values.email),
      phone: optionalValue(values.phone),
      website: optionalValue(values.website),
      address_line1: values.address_line1.trim(),
      address_line2: optionalValue(values.address_line2),
      city: values.city.trim(),
      district: optionalValue(values.district),
      state_code: values.state_code,
      postal_code: values.postal_code.trim(),
      country_code: 'IN',
      gst_profile: values.gst_profile,
      base_currency: 'INR',
      timezone: values.timezone.trim(),
      date_format: values.date_format,
      invoice_prefix: optionalValue(values.invoice_prefix),
      number_padding: values.number_padding,
      starting_number: values.starting_number,
      ...(registered
        ? {
            registration_type: values.registration_type ?? 'regular',
            gstin: optionalValue(values.gstin),
            registration_state: values.registration_state || values.state_code,
            registration_legal_name: optionalValue(values.registration_legal_name),
            registration_trade_name: optionalValue(values.registration_trade_name),
          }
        : {}),
      ...(values.financial_year_start && values.financial_year_end
        ? {
            financial_year_start: values.financial_year_start,
            financial_year_end: values.financial_year_end,
          }
        : {}),
    };

    try {
      await createCompany.mutateAsync({ values: payload, idempotencyKey: key });
      clearCompanyDraft(workspaceId);
      setIdempotencyKey(null);
      navigate(PATHS.appOnboardingComplete, { replace: true });
    } catch (error) {
      const unmapped = applyServerFieldErrors(error, setError, Object.values(STEP_FIELDS).flat());
      setFormError(unmapped[0] ?? getFormErrorMessage(error));
      // Re-read authoritative state. If the company was created but the
      // response was lost, the route guard moves on without a duplicate create.
      await setup.refetch();
    }
  }

  const copy = STEP_COPY[step];

  return (
    <OnboardingLayout
      currentStep={1}
      title={copy.title}
      description={copy.description}
      workspaces={setup.workspaces}
      activeWorkspaceId={workspaceId}
      onSelectWorkspace={setup.setActiveWorkspace}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <ol className="flex flex-wrap gap-2 text-xs" aria-label="Business setup steps">
          {COMPANY_STEPS.map((candidate, index) => {
            const active = candidate.id === step;
            const complete = index < stepIndex;
            return (
              <li key={candidate.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (index < stepIndex) setStep(candidate.id);
                  }}
                  disabled={index >= stepIndex}
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'rounded-full border px-2.5 py-1',
                    active && 'border-brand-600 bg-brand-50 text-brand-700',
                    complete && 'border-border text-foreground hover:bg-muted',
                    !active && !complete && 'border-border text-muted-foreground'
                  )}
                >
                  {index + 1}. {candidate.label}
                </button>
              </li>
            );
          })}
        </ol>

        {formError ? <AuthAlert>{formError}</AuthAlert> : null}

        {step === 'business' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="trade_name"
              label="Business name"
              containerClassName="sm:col-span-2"
              placeholder="Asha Traders"
              error={errors.trade_name?.message}
              {...register('trade_name')}
            />
            <TextField
              id="legal_name"
              label="Legal name (optional)"
              placeholder="Asha Traders Private Limited"
              error={errors.legal_name?.message}
              {...register('legal_name')}
            />
            <TextField
              id="pan"
              label="PAN (optional)"
              placeholder="AAAAA9999A"
              error={errors.pan?.message}
              {...register('pan')}
            />
            <Controller
              control={control}
              name="business_type"
              render={({ field }) => (
                <SelectField
                  id="business_type"
                  label="Business type"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={BUSINESS_TYPES}
                  error={errors.business_type?.message}
                  containerClassName="sm:col-span-2"
                />
              )}
            />
          </div>
        ) : null}

        {step === 'contact' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="email"
              label="Business email (optional)"
              type="email"
              autoComplete="email"
              placeholder="accounts@yourbusiness.in"
              error={errors.email?.message}
              {...register('email')}
            />
            <TextField
              id="phone"
              label="Business phone (optional)"
              type="tel"
              placeholder="+919876543210"
              description="E.164 format, including country code."
              error={errors.phone?.message}
              {...register('phone')}
            />
            <TextField
              id="website"
              label="Website (optional)"
              placeholder="https://yourbusiness.in"
              containerClassName="sm:col-span-2"
              error={errors.website?.message}
              {...register('website')}
            />
          </div>
        ) : null}

        {step === 'address' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="address_line1"
              label="Address line 1"
              containerClassName="sm:col-span-2"
              placeholder="Building, street or area"
              error={errors.address_line1?.message}
              {...register('address_line1')}
            />
            <TextField
              id="address_line2"
              label="Address line 2 (optional)"
              containerClassName="sm:col-span-2"
              error={errors.address_line2?.message}
              {...register('address_line2')}
            />
            <TextField id="city" label="City" error={errors.city?.message} {...register('city')} />
            <TextField
              id="district"
              label="District (optional)"
              error={errors.district?.message}
              {...register('district')}
            />
            <Controller
              control={control}
              name="state_code"
              render={({ field }) => (
                <SearchableSelectField
                  id="state_code"
                  label="State"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={GST_STATES}
                  placeholder="Select a state"
                  error={errors.state_code?.message}
                  searchPlaceholder="Search states..."
                />
              )}
            />
            <TextField
              id="postal_code"
              label="PIN code"
              inputMode="numeric"
              placeholder="560001"
              error={errors.postal_code?.message}
              {...register('postal_code')}
            />
            <p className="text-xs text-muted-foreground sm:col-span-2">
              Country: India (the only country supported in this release).
            </p>
          </div>
        ) : null}

        {step === 'tax' ? (
          <div className="space-y-4">
            <Controller
              control={control}
              name="gst_profile"
              render={({ field }) => (
                <SelectField
                  id="gst_profile"
                  label="GST registration"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={[
                    { value: 'not_registered', label: 'Not registered for GST' },
                    { value: 'registered', label: 'Registered for GST' },
                  ]}
                  error={errors.gst_profile?.message}
                />
              )}
            />

            {gstProfile === 'registered' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  id="gstin"
                  label="GSTIN"
                  placeholder="29AAAAA9999A1Z5"
                  description="15 characters. The first two digits must match the registration state."
                  error={errors.gstin?.message}
                  {...register('gstin')}
                />
                <Controller
                  control={control}
                  name="registration_type"
                  render={({ field }) => (
                    <SelectField
                      id="registration_type"
                      label="Registration type"
                      value={field.value ?? 'regular'}
                      onValueChange={field.onChange}
                      options={REGISTRATION_TYPES}
                      error={errors.registration_type?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="registration_state"
                  render={({ field }) => (
                    <SearchableSelectField
                      id="registration_state"
                      label="GST registration state"
                      value={field.value ?? ''}
                      onValueChange={field.onChange}
                      options={GST_STATES}
                      placeholder="Select a state"
                      error={errors.registration_state?.message}
                      searchPlaceholder="Search states..."
                    />
                  )}
                />
                <TextField
                  id="registration_legal_name"
                  label="Registration legal name (optional)"
                  error={errors.registration_legal_name?.message}
                  {...register('registration_legal_name')}
                />
                <TextField
                  id="registration_trade_name"
                  label="Registration trade name (optional)"
                  containerClassName="sm:col-span-2"
                  error={errors.registration_trade_name?.message}
                  {...register('registration_trade_name')}
                />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                You can add a GST registration later from company settings.
              </p>
            )}
          </div>
        ) : null}

        {step === 'preferences' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="timezone"
              label="Timezone"
              placeholder="Asia/Kolkata"
              description="IANA timezone used for dates and reports."
              error={errors.timezone?.message}
              {...register('timezone')}
            />
            <Controller
              control={control}
              name="date_format"
              render={({ field }) => (
                <SelectField
                  id="date_format"
                  label="Date format"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={DATE_FORMAT_OPTIONS}
                  error={errors.date_format?.message}
                />
              )}
            />
            <TextField
              id="financial_year_start"
              label="Financial year start (optional)"
              type="date"
              description="Leave both dates blank to use the current Indian financial year."
              error={errors.financial_year_start?.message}
              {...register('financial_year_start')}
            />
            <TextField
              id="financial_year_end"
              label="Financial year end (optional)"
              type="date"
              error={errors.financial_year_end?.message}
              {...register('financial_year_end')}
            />
            <TextField
              id="invoice_prefix"
              label="Invoice prefix"
              placeholder="INV"
              error={errors.invoice_prefix?.message}
              {...register('invoice_prefix')}
            />
            <TextField
              id="number_padding"
              label="Number padding"
              type="number"
              min={1}
              max={10}
              error={errors.number_padding?.message}
              {...register('number_padding', { valueAsNumber: true })}
            />
            <TextField
              id="starting_number"
              label="First invoice number"
              type="number"
              min={1}
              error={errors.starting_number?.message}
              {...register('starting_number', { valueAsNumber: true })}
            />
            <p className="text-sm text-muted-foreground sm:col-span-2">
              Base currency: INR (Indian rupee). Multi-currency is not supported in this release.
            </p>
          </div>
        ) : null}

        {step === 'review' ? <OnboardingSummary values={form.getValues()} /> : null}

        {step === 'review' ? (
          <OnboardingNavigation
            submit
            backLabel="Back"
            onBack={goBack}
            continueLabel="Create company"
            isSubmitting={isPending}
            disabled={isPending}
          />
        ) : (
          <OnboardingNavigation
            onBack={stepIndex > 0 ? goBack : undefined}
            onContinue={() => void goNext()}
            isSubmitting={isPending}
            disabled={isPending}
          />
        )}
      </form>

      {isPending ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Creating your company and default configuration…
        </p>
      ) : null}
    </OnboardingLayout>
  );
}

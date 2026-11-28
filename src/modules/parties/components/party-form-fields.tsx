import { Controller, type UseFormReturn } from 'react-hook-form';
import { UserRound, Building2 } from 'lucide-react';
import { TextField } from '@/modules/auth/components/text-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { PageSection } from '@/components/shared/page-section/page-section';
import { cn } from '@/lib/utils';
import type { PartyFormData } from '@/modules/parties/schemas/party.schema';

const selectClassName =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

export function PartyFormFields({
  form,
  mode,
}: {
  form: UseFormReturn<PartyFormData>;
  mode: 'create' | 'edit';
}) {
  const {
    register,
    control,
    formState: { errors },
  } = form;

  return (
    <>
      <PageSection title="Party details">
        <Card>
          <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
            <TextField
              id="display_name"
              label="Party name"
              placeholder="Acme Traders"
              error={errors.display_name?.message}
              containerClassName="sm:col-span-2"
              {...register('display_name')}
            />
            <TextField
              id="legal_name"
              label="Legal name (optional)"
              placeholder="Acme Traders Private Limited"
              error={errors.legal_name?.message}
              {...register('legal_name')}
            />
            <div className="space-y-2">
              <Label htmlFor="party_kind">Party type</Label>
              <select
                id="party_kind"
                className={cn(selectClassName, errors.party_kind && 'border-destructive')}
                aria-invalid={errors.party_kind ? true : undefined}
                {...register('party_kind')}
              >
                <option value="business">Business</option>
                <option value="individual">Individual</option>
              </select>
              {errors.party_kind?.message ? (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {errors.party_kind.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                className={cn(selectClassName, errors.status && 'border-destructive')}
                aria-invalid={errors.status ? true : undefined}
                {...register('status')}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              {errors.status?.message ? (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {errors.status.message}
                </p>
              ) : null}
            </div>
            {mode === 'create' ? (
              <TextField
                id="party_code"
                label="Party code (optional)"
                placeholder="CUST-001"
                description="Must be unique among active parties in this workspace."
                error={errors.party_code?.message}
                {...register('party_code')}
              />
            ) : null}
          </CardContent>
        </Card>
      </PageSection>

      {mode === 'create' ? (
        <PageSection
          title="Party roles"
          description="Choose at least one role. The same party can be both a customer and a supplier."
        >
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <Controller
                  control={control}
                  name="customer"
                  render={({ field }) => (
                    <label
                      htmlFor="customer"
                      className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4 hover:bg-muted/40"
                    >
                      <Checkbox
                        id="customer"
                        checked={field.value}
                        onCheckedChange={(checked) => field.onChange(checked === true)}
                        aria-describedby={
                          errors.customer || errors.supplier ? 'party-roles-error' : undefined
                        }
                      />
                      <span className="space-y-1">
                        <span className="flex items-center gap-2 text-sm font-medium text-heading">
                          <Building2 className="size-4" aria-hidden="true" />
                          Customer
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          You sell goods or services to this party.
                        </span>
                      </span>
                    </label>
                  )}
                />
                <Controller
                  control={control}
                  name="supplier"
                  render={({ field }) => (
                    <label
                      htmlFor="supplier"
                      className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4 hover:bg-muted/40"
                    >
                      <Checkbox
                        id="supplier"
                        checked={field.value}
                        onCheckedChange={(checked) => field.onChange(checked === true)}
                        aria-describedby={
                          errors.customer || errors.supplier ? 'party-roles-error' : undefined
                        }
                      />
                      <span className="space-y-1">
                        <span className="flex items-center gap-2 text-sm font-medium text-heading">
                          <UserRound className="size-4" aria-hidden="true" />
                          Supplier
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          You buy goods or services from this party.
                        </span>
                      </span>
                    </label>
                  )}
                />
              </div>
              {errors.customer?.message || errors.supplier?.message ? (
                <p
                  id="party-roles-error"
                  role="alert"
                  className="text-sm font-medium text-destructive"
                >
                  {errors.customer?.message ?? errors.supplier?.message}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </PageSection>
      ) : null}

      <PageSection title="Contact and tax">
        <Card>
          <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
            <TextField
              id="email"
              label="Email (optional)"
              type="email"
              autoComplete="email"
              placeholder="accounts@example.in"
              error={errors.email?.message}
              {...register('email')}
            />
            <TextField
              id="phone_e164"
              label="Phone (optional)"
              type="tel"
              placeholder="+919876543210"
              description="E.164 format, including country code."
              error={errors.phone_e164?.message}
              {...register('phone_e164')}
            />
            <TextField
              id="pan"
              label="PAN (optional)"
              placeholder="AAAAA9999A"
              error={errors.pan?.message}
              {...register('pan')}
            />
          </CardContent>
        </Card>
      </PageSection>

      <PageSection title="Notes">
        <Card>
          <CardContent className="space-y-2 p-5">
            <Label htmlFor="notes">Internal notes (optional)</Label>
            <textarea
              id="notes"
              rows={4}
              className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              placeholder="Billing instructions or context for your team"
              {...register('notes')}
            />
            {errors.notes?.message ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                {errors.notes.message}
              </p>
            ) : null}
          </CardContent>
        </Card>
      </PageSection>
    </>
  );
}

import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { FormField, inputBaseClasses } from '@/components/ui/FormField';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppState } from '@/context/AppStateContext';

export function BusinessProfilePage() {
  const { activeBusiness, updateActiveBusiness, resetDemoState, persona } = useAppState();

  const [name, setName] = useState(activeBusiness.name);
  const [legalName, setLegalName] = useState(activeBusiness.legalName);
  const [businessType, setBusinessType] = useState(activeBusiness.businessType);
  const [gstin, setGstin] = useState(activeBusiness.gstin);
  const [address, setAddress] = useState(activeBusiness.address);
  const [city, setCity] = useState(activeBusiness.city);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setName(activeBusiness.name);
    setLegalName(activeBusiness.legalName);
    setBusinessType(activeBusiness.businessType);
    setGstin(activeBusiness.gstin);
    setAddress(activeBusiness.address);
    setCity(activeBusiness.city);
  }, [activeBusiness]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateActiveBusiness({
      name: name.trim() || activeBusiness.name,
      legalName: legalName.trim() || activeBusiness.legalName,
      businessType,
      gstin: gstin.trim().toUpperCase(),
      address,
      city,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Profile"
        description="Entity registration details, tax identifiers, fiscal configuration, and access controls"
        badge="Settings"
        actions={
          <Button
            variant="secondary"
            leftIcon={<RotateCcw className="h-4 w-4" />}
            onClick={resetDemoState}
          >
            Reset Workspace
          </Button>
        }
      />

      <DisclaimerBanner variant="regulatory" message="Entity Profile: Updates business metadata and tax identification attributes for the active workspace." />

      <form
        onSubmit={handleSave}
        className="rounded-lg border border-[#E2E8F0] bg-white p-6 space-y-5 max-w-3xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">Registered MSME Details</h2>
            <p className="text-xs text-[#64748B]">
              Scoped per businessId in production architecture
            </p>
          </div>
          <StatusBadge label={`Role: ${persona.role}`} tone="brand" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Business Display Name" required>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!persona.canManageSettings}
              className={inputBaseClasses}
            />
          </FormField>
          <FormField label="Legal Entity Name" required>
            <input
              type="text"
              value={legalName}
              onChange={(e) => setLegalName(e.target.value)}
              disabled={!persona.canManageSettings}
              className={inputBaseClasses}
            />
          </FormField>
          <FormField label="Business Structure">
            <input
              type="text"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              disabled={!persona.canManageSettings}
              className={inputBaseClasses}
            />
          </FormField>
          <FormField label="GSTIN">
            <input
              type="text"
              value={gstin}
              onChange={(e) => setGstin(e.target.value)}
              disabled={!persona.canManageSettings}
              className={`${inputBaseClasses} font-mono`}
            />
          </FormField>
          <FormField label="Financial Year">
            <input
              type="text"
              value={activeBusiness.financialYear}
              disabled
              className={inputBaseClasses}
            />
          </FormField>
          <FormField label="Base Currency">
            <input
              type="text"
              value="INR (₹) — Indian Rupee"
              disabled
              className={inputBaseClasses}
            />
          </FormField>
          <FormField label="Street Address">
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              disabled={!persona.canManageSettings}
              className={inputBaseClasses}
            />
          </FormField>
          <FormField label="City / State">
            <input
              type="text"
              value={`${city}, ${activeBusiness.state}`}
              onChange={(e) => setCity(e.target.value.split(',')[0] ?? city)}
              disabled={!persona.canManageSettings}
              className={inputBaseClasses}
            />
          </FormField>
        </div>

        {savedNotice && (
          <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-[#15803D]">
            <CheckCircle2 className="h-4 w-4" />
            <span>Business profile updated successfully.</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <span className="text-xs text-[#64748B]">
            {persona.canManageSettings
              ? 'Owner role has administrative privileges to update entity profile.'
              : 'Switch to Owner role in the top bar to edit business settings.'}
          </span>
          <Button type="submit" variant="primary" disabled={!persona.canManageSettings}>
            Save Profile Changes
          </Button>
        </div>
      </form>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/utils/query-client";
import { FileText, Printer } from "lucide-react";
import { toast } from "@/lib/utils/toast";
import {
  DEFAULT_SOFTWARE_COLUMNS,
  DEFAULT_SOFTWARE_ROWS,
  DEFAULT_UNIFIED_TERMS_AND_CONDITIONS,
  SoftwareRow,
  QuotationColumn,
} from "./quotation-defaults";
import { QuotationPrintSheet } from "./quotation-print-sheet";
import { numberToWords } from "@/lib/quotation/number-to-words";
import { parseRevisionRef } from "@/lib/quotation/quotation-revisions";
import { DocumentClientDetailsSection } from "./DocumentClientDetailsSection";
import { QuotationScopeSection } from "./QuotationScopeSection";
import { QuotationTermsSignatorySection } from "./QuotationTermsSignatorySection";
import { DocumentPreviewModal } from "./DocumentPreviewModal";
import { DocumentFormHeader, DocumentFormBottomBar } from "./DocumentFormActionBar";
import { normalizeTermsHtml, persistQuotationTerms, buildQuotationPayload } from "./quotation-form-helpers";


interface QuotationFormProps {
  initialData?: any;
  isEdit?: boolean;
  reviseFromId?: string;
  sourceRefNo?: string;
}

export function QuotationForm({
  initialData,
  isEdit = false,
  reviseFromId,
  sourceRefNo,
}: QuotationFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isRevise = Boolean(reviseFromId);

  // Basic Details
  const [refNo, setRefNo] = useState(initialData?.ref_no || "");
  const [quoteDate, setQuoteDate] = useState(
    initialData?.quote_date
      ? new Date(initialData.quote_date).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0]
  );
  const [clientName, setClientName] = useState(initialData?.client_name || "");
  const [organizationName, setOrganizationName] = useState(initialData?.organization_name || "");
  const [address, setAddress] = useState(initialData?.address || "");
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [email, setEmail] = useState(initialData?.email || "");
  const [subject, setSubject] = useState(
    initialData?.subject || "Quotation for Web & Software Solution"
  );

  // Software Scope Table
  const [softwareColumns, setSoftwareColumns] = useState<QuotationColumn[]>(
    initialData?.software_columns || DEFAULT_SOFTWARE_COLUMNS
  );
  const [softwareRows, setSoftwareRows] = useState<SoftwareRow[]>(
    initialData?.software_rows || DEFAULT_SOFTWARE_ROWS
  );

  // Unified Rich Terms Content
  const [termsContent, setTermsContent] = useState<string>(() => {
    const raw = (initialData?.terms_conditions || "").trim();
    const legacyParts = [
      initialData?.project_breakdown,
      raw,
      initialData?.client_requirements,
      initialData?.deliverables,
    ].filter(Boolean);

    if (legacyParts.length > 0) {
      return legacyParts.join("\n\n");
    }
    return DEFAULT_UNIFIED_TERMS_AND_CONDITIONS;
  });

  // Pricing
  const [grandTotal, setGrandTotal] = useState<number>(() => {
    const val = Number(initialData?.grand_total || initialData?.software_amount);
    return !isNaN(val) && val > 0 ? val : 30000;
  });
  const [inWords, setInWords] = useState<string>(() => {
    if (initialData?.in_words && initialData.in_words.trim().length > 0) {
      return initialData.in_words;
    }
    const val = Number(initialData?.grand_total || initialData?.software_amount) || 30000;
    return numberToWords(val).replace(" Taka Only", " Taka Only.");
  });

  // Automatically update inWords dynamically when grandTotal changes (unless manually edited)
  const [isWordsManuallyEdited, setIsWordsManuallyEdited] = useState(false);
  useEffect(() => {
    if (!isWordsManuallyEdited && grandTotal > 0) {
      setInWords(numberToWords(grandTotal).replace(" Taka Only", " Taka Only."));
    }
  }, [grandTotal, isWordsManuallyEdited]);

  // Synchronize state when initialData updates or loads
  useEffect(() => {
    if (!initialData) return;
    if (initialData.ref_no) setRefNo(initialData.ref_no);
    if (initialData.quote_date) {
      setQuoteDate(new Date(initialData.quote_date).toISOString().split("T")[0]);
    }
    if (initialData.client_name) setClientName(initialData.client_name);
    if (initialData.organization_name !== undefined) setOrganizationName(initialData.organization_name || "");
    if (initialData.address !== undefined) setAddress(initialData.address || "");
    if (initialData.phone !== undefined) setPhone(initialData.phone || "");
    if (initialData.email !== undefined) setEmail(initialData.email || "");
    if (initialData.subject) setSubject(initialData.subject);
    if (initialData.company_signatory_name) setSignatoryName(initialData.company_signatory_name);
    if (initialData.company_signatory_title) setSignatoryTitle(initialData.company_signatory_title);
    if (initialData.company_phone) setSignatoryPhone(initialData.company_phone);
    const rawTerms = (initialData.terms_conditions || "").trim();
    const legacyParts = [
      initialData.project_breakdown,
      rawTerms,
      initialData.client_requirements,
      initialData.deliverables,
    ].filter(Boolean);

    const mergedTerms = legacyParts.length > 0 ? legacyParts.join("\n\n") : rawTerms;
    if (mergedTerms) {
      setTermsContent(mergedTerms);
      setSavedTermsBaseline(mergedTerms);
    }
  }, [initialData]);

  // Handle phone input: strictly numeric digits only
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numericOnly = e.target.value.replace(/\D/g, "");
    setPhone(numericOnly);
  };

  const handlePhoneKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      e.key === "Backspace" ||
      e.key === "Delete" ||
      e.key === "Tab" ||
      e.key === "ArrowLeft" ||
      e.key === "ArrowRight" ||
      e.key === "ArrowUp" ||
      e.key === "ArrowDown" ||
      e.key === "Enter" ||
      (e.ctrlKey || e.metaKey)
    ) {
      return;
    }
    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  };

  // Signatory
  const [signatoryName, setSignatoryName] = useState(
    initialData?.company_signatory_name || "Md. Sorower Jahan"
  );
  const [signatoryTitle, setSignatoryTitle] = useState(
    initialData?.company_signatory_title || "CEO | Okobiz"
  );
  const [signatoryPhone, setSignatoryPhone] = useState(
    initialData?.company_phone || "+880 1973590937"
  );

  // Submission & Preview state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSavingDefaultTerms, setIsSavingDefaultTerms] = useState<boolean>(false);
  const [savedTermsBaseline, setSavedTermsBaseline] = useState<string>(() => {
    return initialData?.terms_conditions || DEFAULT_UNIFIED_TERMS_AND_CONDITIONS;
  });
  const [showPreviewModal, setShowPreviewModal] = useState<boolean>(false);
  const printSheetHiddenRef = useRef<HTMLDivElement>(null);

  // Automatically load saved default terms and conditions from database for new quotations
  useEffect(() => {
    if (isEdit || isRevise || initialData?.terms_conditions) return;
    let isMounted = true;
    fetch("/api/quotations/default-terms")
      .then((res) => res.json())
      .then((resData) => {
        if (isMounted && resData.success && resData.defaultTerms) {
          setTermsContent(resData.defaultTerms);
          setSavedTermsBaseline(resData.defaultTerms);
        }
      })
      .catch((err) => {
        console.warn("Failed to load saved default terms:", err);
      });
    return () => {
      isMounted = false;
    };
  }, [isEdit, initialData]);

  const isTermsDirty =
    Boolean(termsContent && termsContent.trim().length > 0) &&
    normalizeTermsHtml(termsContent) !== normalizeTermsHtml(savedTermsBaseline);

  // Save current terms & conditions
  const handleSaveTerms = async () => {
    if (!isTermsDirty || !termsContent || termsContent.trim().length === 0) {
      return;
    }

    setIsSavingDefaultTerms(true);
    const loadingId = toast.loading(
      isEdit ? "Saving quotation terms & conditions..." : "Saving default terms & conditions..."
    );

    try {
      await persistQuotationTerms({
        isEdit,
        quoteId: initialData?._id || initialData?.id,
        termsContent,
      });

      setSavedTermsBaseline(termsContent);
      toast.dismiss(loadingId);
      toast.success(
        isEdit
          ? "Terms & conditions saved successfully for this quotation!"
          : "Default terms & conditions saved successfully! They will appear automatically for new quotations."
      );
    } catch (err: any) {
      toast.dismiss(loadingId);
      toast.error(err.message || "An error occurred while saving terms");
    } finally {
      setIsSavingDefaultTerms(false);
    }
  };

  // Close preview modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showPreviewModal) {
        setShowPreviewModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showPreviewModal]);

  // Fetch next Ref No if creating new
  useEffect(() => {
    if (!isEdit && !isRevise && !refNo) {
      fetch("/api/quotations")
        .then((res) => res.json())
        .then((data) => {
          if (data?.nextRefNo) {
            setRefNo(data.nextRefNo);
          }
        })
        .catch(() => {});
    }
  }, [isEdit, refNo]);

  const handleAddSoftwareRow = () => {
    setSoftwareRows((prev) => [...prev, { sl: prev.length + 1, scope: "", particulars: "" }]);
  };

  const handleRemoveSoftwareRow = (index: number) => {
    setSoftwareRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateSoftwareRow = (
    index: number,
    field: keyof SoftwareRow,
    value: any
  ) => {
    setSoftwareRows((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const currentQuotationData = buildQuotationPayload({
    id: initialData?._id || initialData?.id,
    refNo,
    quoteDate,
    clientName,
    organizationName,
    address,
    phone,
    email,
    subject,
    softwareColumns,
    softwareRows,
    grandTotal,
    inWords,
    termsContent,
    signatoryName,
    signatoryTitle,
    signatoryPhone,
  });

  const currentSnapshot = JSON.stringify({
    quoteDate,
    clientName: clientName.trim(),
    organizationName: organizationName.trim(),
    address: address.trim(),
    phone: phone.trim(),
    email: email.trim(),
    subject: subject.trim(),
    softwareRows,
    grandTotal,
    inWords: inWords.trim(),
    termsContent: (termsContent || "").trim(),
    signatoryName: signatoryName.trim(),
    signatoryTitle: signatoryTitle.trim(),
    signatoryPhone: signatoryPhone.trim(),
  });
  const initialSnapshotRef = useRef<string | null>(null);
  if ((isEdit || isRevise) && initialSnapshotRef.current === null) {
    initialSnapshotRef.current = currentSnapshot;
  }
  const isUnchanged = (isEdit || isRevise) && currentSnapshot === initialSnapshotRef.current;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      toast.error("Please enter Client Name");
      return;
    }
    if (!refNo.trim()) {
      toast.error("Please enter Reference Number");
      return;
    }
    if (phone.trim()) {
      if (!/^\d+$/.test(phone.trim())) {
        toast.error("Client Phone / Mobile must contain numeric digits only");
        return;
      }
      if (phone.trim().length < 6) {
        toast.error("Client Phone / Mobile must be at least 6 digits");
        return;
      }
    }
    if (email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        toast.error("Please enter a valid Client Email Address (e.g. client@example.com)");
        return;
      }
    }

    setIsSubmitting(true);
    const toastId = toast.loading(
      isEdit ? "Updating quotation..." : isRevise ? "Saving revised quotation..." : "Saving quotation..."
    );

    try {
      const { baseRef, revNumber } = parseRevisionRef(currentQuotationData.ref_no);
      const payload = {
        ...currentQuotationData,
        ...(isRevise
          ? {
              parent_id: reviseFromId,
              root_ref_no: baseRef,
              revision_number: revNumber,
              is_revised: false,
            }
          : {}),
      };

      const quoteId = initialData?._id || initialData?.id;
      const url = isEdit ? `/api/quotations/${quoteId}` : "/api/quotations";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to save quotation");
      }

      toast.dismiss(toastId);
      toast.success(
        isEdit
          ? "Quotation updated successfully!"
          : isRevise
          ? "Revised quotation saved successfully!"
          : "Quotation saved successfully!"
      );

      void queryClient.invalidateQueries({ queryKey: queryKeys.quotations.all });
      router.push("/dashboard/quotations");
      router.refresh();
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err.message || "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className={`w-full space-y-6 pb-20 ${showPreviewModal ? "print:hidden" : ""}`}>
      <DocumentFormHeader
        icon={<FileText className="w-5 h-5 text-[#0167D6]" />}
        title={isRevise ? `Revise Official Quotation (${refNo})` : isEdit ? "Edit Official Quotation" : "Create Official Quotation"}
        subtitle={isRevise && sourceRefNo ? <>Creating revision from <span className="font-mono font-semibold">{sourceRefNo}</span></> : "Generate custom branded quotation proposals on official Okobiz letterhead pad"}
        onBack={() => router.push("/dashboard/quotations")}
        onPreview={() => setShowPreviewModal(true)}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        isUnchanged={isUnchanged}
        unchangedTooltip={isEdit ? "No changes made to update" : "Make at least one change to save a revised quotation"}
        submitLabel={isEdit ? "Update Quotation" : isRevise ? "Save Revised Quotation" : "Save Quotation"}
      />

      <form onSubmit={handleSubmit} className="space-y-6 print:hidden">
        <DocumentClientDetailsSection
          variant="quotation"
          refNo={refNo}
          setRefNo={setRefNo}
          quoteDate={quoteDate}
          setQuoteDate={setQuoteDate}
          clientName={clientName}
          setClientName={setClientName}
          organizationName={organizationName}
          setOrganizationName={setOrganizationName}
          phone={phone}
          handlePhoneChange={handlePhoneChange}
          handlePhoneKeyDown={handlePhoneKeyDown}
          email={email}
          setEmail={setEmail}
          address={address}
          setAddress={setAddress}
          subject={subject}
          setSubject={setSubject}
        />

        <QuotationScopeSection
          softwareRows={softwareRows}
          handleAddSoftwareRow={handleAddSoftwareRow}
          handleUpdateSoftwareRow={handleUpdateSoftwareRow}
          handleRemoveSoftwareRow={handleRemoveSoftwareRow}
          grandTotal={grandTotal}
          setGrandTotal={setGrandTotal}
          inWords={inWords}
          setInWords={setInWords}
          isWordsManuallyEdited={isWordsManuallyEdited}
          setIsWordsManuallyEdited={setIsWordsManuallyEdited}
        />
        <QuotationTermsSignatorySection
          termsContent={termsContent}
          setTermsContent={setTermsContent}
          handleSaveTerms={handleSaveTerms}
          isSavingDefaultTerms={isSavingDefaultTerms}
          isTermsDirty={isTermsDirty}
          isEdit={isEdit}
          signatoryName={signatoryName}
          setSignatoryName={setSignatoryName}
          signatoryTitle={signatoryTitle}
          setSignatoryTitle={setSignatoryTitle}
          signatoryPhone={signatoryPhone}
          setSignatoryPhone={setSignatoryPhone}
        />
        <DocumentFormBottomBar
          onCancel={() => router.push("/dashboard/quotations")}
          onPreview={() => setShowPreviewModal(true)}
          isSubmitting={isSubmitting}
          isUnchanged={isUnchanged}
          unchangedTooltip={isEdit ? "No changes made to update" : "Make at least one change to save a revised quotation"}
          submitLabel={isEdit ? "Update Quotation" : isRevise ? "Save Revised Quotation" : "Save Quotation"}
        />
      </form>

      {/* Hidden Offscreen Render for PDF Export Generation */}
      <div className="hidden print:hidden">
        <div ref={printSheetHiddenRef}>
          <QuotationPrintSheet data={currentQuotationData} />
        </div>
      </div>
    </div>

      <DocumentPreviewModal
        open={showPreviewModal}
        title="Official Quotation Document Preview"
        icon={<Printer className="w-5 h-5 text-[#0167D6]" />}
        onClose={() => setShowPreviewModal(false)}
      >
        <QuotationPrintSheet data={currentQuotationData} />
      </DocumentPreviewModal>
    </>
  );
}

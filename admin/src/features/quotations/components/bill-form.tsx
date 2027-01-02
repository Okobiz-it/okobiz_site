"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/utils/query-client";
import { Receipt } from "lucide-react";
import { toast } from "@/lib/utils/toast";
import { BillPrintSheet, BillRow } from "./bill-print-sheet";
import { numberToWords } from "@/lib/quotation/number-to-words";
import { parseRevisionRef } from "@/lib/quotation/quotation-revisions";
import { DocumentClientDetailsSection } from "./DocumentClientDetailsSection";
import { BillExpenseSection } from "./BillExpenseSection";
import { DocumentPreviewModal } from "./DocumentPreviewModal";
import { DocumentFormHeader, DocumentFormBottomBar } from "./DocumentFormActionBar";

interface BillFormProps {
  initialData?: any;
  isEdit?: boolean;
  reviseFromId?: string;
  sourceRefNo?: string;
}

export function BillForm({
  initialData,
  isEdit = false,
  reviseFromId,
  sourceRefNo,
}: BillFormProps) {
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
    initialData?.subject || "Due Bill for Website Design & Development"
  );
  const [additionalNotes, setAdditionalNotes] = useState(initialData?.additional_notes || "");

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

  // Bill Rows (Expense Head & Amount)
  const [billRows, setBillRows] = useState<BillRow[]>(() => {
    if (Array.isArray(initialData?.bill_rows) && initialData.bill_rows.length > 0) {
      return initialData.bill_rows;
    }
    if (Array.isArray(initialData?.software_rows) && initialData.software_rows.length > 0) {
      return initialData.software_rows.map((r: any, idx: number) => ({
        sl: idx + 1,
        expense_head: r.expense_head || r.scope || "Website Design & Development",
        amount: r.amount || 0,
      }));
    }
    return [
      {
        sl: 1,
        expense_head: "Website Design & Development",
        amount: 5000,
      },
    ];
  });

  // Calculate Subtotal (Total of all bill expenses)
  const subTotal = billRows.reduce((sum, r) => {
    const val = typeof r.amount === "string" ? parseFloat(r.amount.replace(/[^0-9.-]/g, "")) : r.amount;
    return sum + (isNaN(val) ? 0 : val);
  }, 0);

  // Advance / Already Paid State
  const [hasAdvancePayment, setHasAdvancePayment] = useState<boolean>(
    Boolean(initialData?.has_advance_payment || (initialData?.advance_amount && Number(initialData.advance_amount) > 0))
  );
  const [advanceAmount, setAdvanceAmount] = useState<number>(() => {
    return initialData?.advance_amount !== undefined ? Number(initialData.advance_amount) : 0;
  });
  const [advanceLabel, setAdvanceLabel] = useState<string>(
    initialData?.advance_label || "Already Paid / Advance"
  );

  // Calculate Net Grand Total (Deduct advance if enabled)
  const grandTotal = Math.max(0, subTotal - (hasAdvancePayment ? advanceAmount : 0));

  // Amount In Words (Prioritizes Total Due Amount if advance paid, otherwise Total Amount)
  const [inWords, setInWords] = useState<string>(() => {
    if (hasAdvancePayment && advanceAmount > 0) {
      if (grandTotal <= 0) return "";
      return numberToWords(grandTotal).replace(" Taka Only", " Taka Only.");
    }
    if (subTotal <= 0) return "";
    if (
      initialData?.in_words &&
      initialData.in_words.trim().length > 0 &&
      !initialData.in_words.includes("Zero")
    ) {
      return initialData.in_words;
    }
    return numberToWords(subTotal).replace(" Taka Only", " Taka Only.");
  });

  // Automatically update inWords when effective payable amount changes (unless manually edited for the same amount)
  const [isWordsManuallyEdited, setIsWordsManuallyEdited] = useState(false);
  const prevEffectiveAmountRef = useRef<number>(
    hasAdvancePayment && advanceAmount > 0 ? grandTotal : subTotal
  );

  useEffect(() => {
    const effectiveAmount = hasAdvancePayment && advanceAmount > 0 ? grandTotal : subTotal;

    if (effectiveAmount !== prevEffectiveAmountRef.current) {
      prevEffectiveAmountRef.current = effectiveAmount;
      setIsWordsManuallyEdited(false);

      if (effectiveAmount <= 0) {
        setInWords("");
      } else {
        setInWords(numberToWords(effectiveAmount).replace(" Taka Only", " Taka Only."));
      }
      return;
    }

    if (effectiveAmount <= 0) {
      setInWords("");
    } else if (!isWordsManuallyEdited) {
      setInWords(numberToWords(effectiveAmount).replace(" Taka Only", " Taka Only."));
    }
  }, [hasAdvancePayment, advanceAmount, grandTotal, subTotal, isWordsManuallyEdited]);

  // Submission & Preview state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showPreviewModal, setShowPreviewModal] = useState<boolean>(false);

  // Fetch next Ref No if creating new
  useEffect(() => {
    if (!isEdit && !isRevise && !refNo) {
      fetch("/api/quotations")
        .then((res) => res.json())
        .then((data) => {
          if (data?.nextBillRefNo) {
            setRefNo(data.nextBillRefNo);
          } else if (data?.nextRefNo) {
            setRefNo(data.nextRefNo.replace("bizpos", "bill"));
          }
        })
        .catch(() => {});
    }
  }, [isEdit, refNo]);

  // Keyboard navigation for preview modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showPreviewModal) {
        setShowPreviewModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showPreviewModal]);

  // Row operations
  const handleAddRow = () => {
    setBillRows((prev) => [
      ...prev,
      {
        sl: prev.length + 1,
        expense_head: "",
        amount: 0,
      },
    ]);
  };

  const handleRemoveRow = (index: number) => {
    if (billRows.length === 1) {
      toast.error("A bill must contain at least one expense item");
      return;
    }
    setBillRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateRow = (index: number, field: keyof BillRow, value: any) => {
    setBillRows((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Live preview data
  const previewData = {
    id: initialData?._id || initialData?.id || "preview-bill",
    ref_no: refNo,
    quote_date: quoteDate,
    client_name: clientName,
    organization_name: organizationName,
    address,
    phone,
    email,
    subject,
    doc_type: "BILL",
    bill_rows: billRows,
    sub_total: subTotal,
    has_advance_payment: hasAdvancePayment,
    advance_amount: hasAdvancePayment ? advanceAmount : 0,
    advance_label: advanceLabel,
    grand_total: grandTotal,
    in_words: hasAdvancePayment && advanceAmount > 0 && grandTotal <= 0 ? "" : inWords,
    additional_notes: additionalNotes,
    company_phone: "+880 1973590937",
    company_email: "info@okobiz.com",
  };

  const currentSnapshot = JSON.stringify({
    quoteDate,
    clientName: clientName.trim(),
    organizationName: organizationName.trim(),
    address: address.trim(),
    phone: phone.trim(),
    email: email.trim(),
    subject: subject.trim(),
    billRows,
    hasAdvancePayment,
    advanceAmount: hasAdvancePayment ? advanceAmount : 0,
    advanceLabel: advanceLabel.trim(),
    grandTotal,
    inWords: hasAdvancePayment && advanceAmount > 0 && grandTotal <= 0 ? "" : inWords.trim(),
    additionalNotes: additionalNotes.trim(),
  });
  const initialSnapshotRef = useRef<string | null>(null);
  if ((isEdit || isRevise) && initialSnapshotRef.current === null) {
    initialSnapshotRef.current = currentSnapshot;
  }
  const isUnchanged = (isEdit || isRevise) && currentSnapshot === initialSnapshotRef.current;

  // Form submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!refNo.trim()) {
      toast.error("Bill Reference Number is required");
      return;
    }
    if (!clientName.trim()) {
      toast.error("Client Name is required");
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
    if (!subject.trim()) {
      toast.error("Bill Subject is required");
      return;
    }
    if (billRows.length === 0 || billRows.some((r) => !r.expense_head.trim())) {
      toast.error("Please provide a valid Expense Head for every item");
      return;
    }
    if (hasAdvancePayment && advanceAmount < 0) {
      toast.error("Advance amount cannot be negative");
      return;
    }

    setIsSubmitting(true);
    const loadingToastId = toast.loading(
      isEdit ? "Updating bill..." : isRevise ? "Saving revised bill..." : "Creating official bill..."
    );

    try {
      const { baseRef, revNumber } = parseRevisionRef(refNo);
      const payload = {
        ref_no: refNo,
        quote_date: quoteDate,
        client_name: clientName,
        organization_name: organizationName,
        address,
        phone,
        email,
        subject,
        doc_type: "BILL",
        ...(isRevise
          ? {
              parent_id: reviseFromId,
              root_ref_no: baseRef,
              revision_number: revNumber,
              is_revised: false,
            }
          : {}),
        bill_rows: billRows,
        software_rows: billRows.map((r, idx) => ({
          sl: idx + 1,
          scope: r.expense_head,
          particulars: "",
          amount: Number(r.amount) || 0,
        })),
        sub_total: subTotal,
        has_advance_payment: hasAdvancePayment,
        advance_amount: hasAdvancePayment ? advanceAmount : 0,
        advance_label: advanceLabel,
        grand_total: grandTotal,
        software_amount: grandTotal,
        in_words: hasAdvancePayment && advanceAmount > 0 && grandTotal <= 0 ? "" : inWords.trim(),
        additional_notes: additionalNotes,
        company_signatory_name: "Admin & Accounts",
        company_signatory_title: "Okobiz",
        status: initialData?.status || "SENT",
      };

      const url = isEdit ? `/api/quotations/${initialData._id || initialData.id}` : "/api/quotations";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();
      toast.dismiss(loadingToastId);

      if (resData.success) {
        toast.success(
          isEdit
            ? "Bill updated successfully"
            : isRevise
            ? "Revised bill saved successfully"
            : "Bill created successfully"
        );
        void queryClient.invalidateQueries({ queryKey: queryKeys.quotations.all });
        router.push("/dashboard/quotations/manage-bills");
        router.refresh();
      } else {
        toast.error(resData.message || "Failed to save bill");
      }
    } catch (err: any) {
      toast.dismiss(loadingToastId);
      toast.error(err.message || "An error occurred while saving the bill");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="w-full space-y-6 pb-20 print:hidden">
      <DocumentFormHeader
        icon={<Receipt className="w-5 h-5 text-[#0167D6]" />}
        title={isRevise ? `Revise Official Bill (${refNo})` : isEdit ? "Edit Official Bill" : "Create Official Bill"}
        subtitle={isRevise && sourceRefNo ? <>Creating revision from <span className="font-mono font-semibold">{sourceRefNo}</span></> : "Issue company bill vouchers on official Okobiz letterhead pad with automated amount calculations"}
        onBack={() => router.push("/dashboard/quotations/manage-bills")}
        onPreview={() => setShowPreviewModal(true)}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        isUnchanged={isUnchanged}
        unchangedTooltip={isEdit ? "No changes made to update" : "Make at least one change to save a revised bill"}
        submitLabel={isEdit ? "Update Bill" : isRevise ? "Save Revised Bill" : "Save Bill"}
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <DocumentClientDetailsSection
          variant="bill"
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

        <BillExpenseSection
          billRows={billRows}
          handleAddRow={handleAddRow}
          handleUpdateRow={handleUpdateRow}
          handleRemoveRow={handleRemoveRow}
          hasAdvancePayment={hasAdvancePayment}
          setHasAdvancePayment={setHasAdvancePayment}
          advanceAmount={advanceAmount}
          setAdvanceAmount={setAdvanceAmount}
          advanceLabel={advanceLabel}
          setAdvanceLabel={setAdvanceLabel}
          subTotal={subTotal}
          grandTotal={grandTotal}
          inWords={inWords}
          setInWords={setInWords}
          setIsWordsManuallyEdited={setIsWordsManuallyEdited}
        />

        <DocumentFormBottomBar
          onCancel={() => router.push("/dashboard/quotations/manage-bills")}
          onPreview={() => setShowPreviewModal(true)}
          isSubmitting={isSubmitting}
          isUnchanged={isUnchanged}
          unchangedTooltip={isEdit ? "No changes made to update" : "Make at least one change to save a revised bill"}
          submitLabel={isEdit ? "Update Bill" : isRevise ? "Save Revised Bill" : "Save Bill"}
        />
      </form>
    </div>

      <DocumentPreviewModal
        open={showPreviewModal}
        title="Official Bill Document Preview"
        icon={<Receipt className="w-5 h-5 text-[#0167D6]" />}
        onClose={() => setShowPreviewModal(false)}
      >
        <BillPrintSheet data={previewData} />
      </DocumentPreviewModal>
    </>
  );
}

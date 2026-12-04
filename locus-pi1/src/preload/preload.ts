// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

import { contextBridge, ipcRenderer, webUtils } from "electron";

contextBridge.exposeInMainWorld("api", {
  contractTemplates: {
    create: (data: import("../main/application/use-cases/CreateContractTemplate").CreateContractTemplateDTO) =>
      ipcRenderer.invoke("contract-templates:create", data),
    get: (id: string) => ipcRenderer.invoke("contract-templates:get", id),
    list: () => ipcRenderer.invoke("contract-templates:list"),
  },

  contracts: {
    assembleData: (params: import("../main/application/use-cases/AssembleContractData").AssembleContractDataInput) =>
      ipcRenderer.invoke("contracts:assemble-data", params),
    fillTemplate: (data: import("../main/application/use-cases/FillContractTemplate").FillContractTemplateInput) =>
      ipcRenderer.invoke("contracts:fill-template", data),
    generatePdf: (params: import("../main/application/use-cases/GenerateContractPdf").GenerateContractPdfInput) =>
      ipcRenderer.invoke("contracts:generate-pdf", params),
    exportPdf: (params: import("../main/ipc/contracts/contracts.ipc").ExportContractPdfParams) =>
      ipcRenderer.invoke("contracts:export-pdf", params),
    updateDates: (params: import("../main/application/use-cases/UpdateContractDates").UpdateContractDatesInput) =>
      ipcRenderer.invoke("contracts:update-dates", params),
    getDefaultTemplate: () =>
      ipcRenderer.invoke("contracts:get-default-template"),
    getBuiltinTemplates: () =>
      ipcRenderer.invoke("contracts:get-builtin-templates"),
    seedBuiltinTemplates: () =>
      ipcRenderer.invoke("contracts:seed-builtin-templates"),
  },

  inspections: {
    recordEntry: (data: import("../main/application/use-cases/RecordEntryInspection").RecordEntryInspectionDTO) =>
      ipcRenderer.invoke("inspections:record-entry", data),
    recordExit: (data: import("../main/application/use-cases/RecordExitInspection").RecordExitInspectionDTO) =>
      ipcRenderer.invoke("inspections:record-exit", data),
    get: (id: string) => ipcRenderer.invoke("inspections:get", id),
    list: (data: import("../main/application/use-cases/ListInspections").ListInspectionsDTO) =>
      ipcRenderer.invoke("inspections:list", data),
  },

  documentos: {
    upload: (
      data: import("../main/application/use-cases/tenant-documents/UploadTenantDocument").UploadTenantDocumentDTO
    ) => ipcRenderer.invoke("documentos:upload", data),
    listar: (data: { locatarioId: string }) =>
      ipcRenderer.invoke("documentos:listar", data),
    obter: (data: { id: string }) =>
      ipcRenderer.invoke("documentos:obter", data),
    baixar: (data: { id: string }) =>
      ipcRenderer.invoke("documentos:baixar", data),
    atualizarCategoria: (data: {
      id: string;
      categoria: import("../main/domain/entities/TenantDocument").DocumentCategory;
    }) => ipcRenderer.invoke("documentos:atualizar-categoria", data),
  },


  getPathForFile: (file: File) => webUtils.getPathForFile(file),

  auth: {
    register: (data: any) =>
      ipcRenderer.invoke("auth:register", data),

    login: (data: any) =>
      ipcRenderer.invoke("auth:login", data),

    logout: () =>
      ipcRenderer.invoke("auth:logout"),

    getCurrentUser: () =>
      ipcRenderer.invoke("auth:current-user"),

    hasUsers: () =>
      ipcRenderer.invoke("auth:has-users"),

    getSecurityQuestion: (email: string) =>
      ipcRenderer.invoke("auth:get-security-question", email),

    resetPassword: (data: any) =>
      ipcRenderer.invoke("auth:reset-password", data),
  },

  properties: {
    create: (data: any) => ipcRenderer.invoke("properties:create", data),
    get: (id: string) => ipcRenderer.invoke("properties:get", id),
    overview: (id: string) => ipcRenderer.invoke("properties:overview", id),
    list: () => ipcRenderer.invoke("properties:list"),
    search: (data: any) => ipcRenderer.invoke("properties:search", data),
    update: (id: string, data: any) =>
      ipcRenderer.invoke("properties:update", {
        id,
        ...data,
      }),

    delete: (id: string) =>
      ipcRenderer.invoke("properties:delete", id),
  },

  propertyMedia: {
    add: (data: any) =>
      ipcRenderer.invoke("property-media:add", data),

    list: (propertyId: string) =>
      ipcRenderer.invoke("property-media:list", propertyId),

    delete: (id: string) =>
      ipcRenderer.invoke("property-media:delete", id),
  },

  propertyHistory: {
    record: (
      data: import("../main/application/use-cases/RecordPropertyHistory")
        .RecordPropertyHistoryDTO
    ) =>
      ipcRenderer.invoke("property-history:record", data),
  },

  rentals: {
    create: (
      data: import("../main/application/use-cases/CreateRental")
        .CreateRentalDTO
    ) =>
      ipcRenderer.invoke("rentals:create", data),

    get: (id: string) =>
      ipcRenderer.invoke("rentals:get", id),

    list: () =>
      ipcRenderer.invoke("rentals:list"),

    listContractHistory: () =>
      ipcRenderer.invoke("rentals:list-contract-history"),

    updatePrerequisites: (
      data: import("../main/application/use-cases/UpdateRentalPrerequisites")
        .UpdateRentalPrerequisitesDTO
    ) =>
      ipcRenderer.invoke(
        "rentals:update-prerequisites",
        data
      ),

    releaseKeys: (id: string) =>
      ipcRenderer.invoke("rentals:release-keys", id),
    getTerminationSummary: (id: string) =>
      ipcRenderer.invoke("rentals:get-termination-summary", id),
    getOverview: (id: string) =>
      ipcRenderer.invoke("rentals:overview", id),
    terminate: (
      data: import("../main/application/use-cases/TerminateRental").TerminateRentalDTO | string
    ) =>
      ipcRenderer.invoke("rentals:terminate", data),
    cancel: (
      id: string,
      options?: import("../main/application/use-cases/CancelRental").CancelRentalOptions
    ) =>
      ipcRenderer.invoke("rentals:cancel", id, options),
  },

  owners: {
    create: (
      data: import("../main/application/use-cases/CreateContact")
        .CreateContactDTO
    ) =>
      ipcRenderer.invoke("owners:create", data),

    update: (
      data: import("../main/application/use-cases/UpdateContact")
        .UpdateContactDTO
    ) =>
      ipcRenderer.invoke("owners:update", data),

    get: (id: string) =>
      ipcRenderer.invoke("owners:get", id),

    list: () =>
      ipcRenderer.invoke("owners:list"),

    delete: (id: string) =>
      ipcRenderer.invoke("owners:delete", id),

    getPayoutReport: (
      params: import("../main/application/use-cases/GetOwnerPayoutReport").GetOwnerPayoutReportInput
    ) =>
      ipcRenderer.invoke("owners:get-payout-report", params),

    generatePayoutPdf: (
      params: import("../main/application/use-cases/GetOwnerPayoutReport").GetOwnerPayoutReportInput
    ) =>
      ipcRenderer.invoke("owners:generate-payout-pdf", params),

    exportPayoutPdf: (
      params: import("../main/ipc/contacts/contacts.ipc").ExportOwnerPayoutPdfParams
    ) =>
      ipcRenderer.invoke("owners:export-payout-pdf", params),
  },

  guarantors: {
    create: (
      data: import("../main/application/use-cases/CreateContact")
        .CreateContactDTO
    ) =>
      ipcRenderer.invoke("guarantors:create", data),

    update: (
      data: import("../main/application/use-cases/UpdateContact")
        .UpdateContactDTO
    ) =>
      ipcRenderer.invoke("guarantors:update", data),

    get: (id: string) =>
      ipcRenderer.invoke("guarantors:get", id),

    list: () =>
      ipcRenderer.invoke("guarantors:list"),

    delete: (id: string) =>
      ipcRenderer.invoke("guarantors:delete", id),
  },

  clients: {
    create: (
      data: import("../main/application/use-cases/CreateClient")
        .CreateClientDTO
    ) =>
      ipcRenderer.invoke("clients:create", data),

    get: (id: string) =>
      ipcRenderer.invoke("clients:get", id),

    profile: (id: string) =>
      ipcRenderer.invoke("clients:profile", id),

    list: () =>
      ipcRenderer.invoke("clients:list"),

    update: (
      data: import("../main/application/use-cases/UpdateClient")
        .UpdateClientDTO
    ) =>
      ipcRenderer.invoke("clients:update", data),

    delete: (id: string) =>
      ipcRenderer.invoke("clients:delete", id),

    terminateContract: (data: { clientId: string; notes?: string; hasDebts?: boolean }) =>
      ipcRenderer.invoke("clients:terminate-contract", data),

    getActiveContract: (tenantId: string) =>
      ipcRenderer.invoke("clients:get-active-contract", tenantId),
  },

  payments: {
    list: () => ipcRenderer.invoke("payments:list"),
    getByTenant: (tenantId: string) =>
      ipcRenderer.invoke("payments:get-by-tenant", tenantId),
    settleInstallment: (
      input: import("../main/application/use-cases/SettleRentalInstallment").SettleRentalInstallmentInput
    ) => ipcRenderer.invoke("payments:settle-installment", input),
    undo: (paymentId: string) => ipcRenderer.invoke("payments:undo", paymentId),
    getSettings: () => ipcRenderer.invoke("payments:get-settings"),
    updateSettings: (
      settings: import("../main/domain/repositories/IFinancialRepository").GlobalFinancialSettingsUpdate
    ) => ipcRenderer.invoke("payments:update-settings", settings),
    updateContractSettings: (
      contractId: string,
      settings: import("../main/domain/repositories/IFinancialRepository").ContractFinancialSettingsUpdate
    ) => ipcRenderer.invoke("payments:update-contract-settings", contractId, settings),
    getContractSettings: (contractId: string) =>
      ipcRenderer.invoke("payments:get-contract-settings", contractId),
    listInstallmentItems: (contractId: string, referenceMonth?: string) =>
      ipcRenderer.invoke("payments:list-installment-items", contractId, referenceMonth),
    createInstallmentItem: (
      input: import("../main/application/use-cases/CreateInstallmentItem").CreateInstallmentItemInput
    ) => ipcRenderer.invoke("payments:create-installment-item", input),
    voidInstallmentItem: (id: string, voidedBy?: string) =>
      ipcRenderer.invoke("payments:void-installment-item", id, voidedBy),
    openReceipt: (paymentId: string) => ipcRenderer.invoke("payments:open-receipt", paymentId),
  },

  visits: {
    create: (
      data: import("../main/application/use-cases/CreateVisit")
        .CreateVisitDTO
    ) =>
      ipcRenderer.invoke("visits:create", data),

    list: (
      filter?: import("../main/domain/repositories/IVisitRepository")
        .VisitFilter
    ) =>
      ipcRenderer.invoke("visits:list", filter),

    get: (id: string) =>
      ipcRenderer.invoke("visits:get", id),

    update: (
      data: import("../main/application/use-cases/UpdateVisit")
        .UpdateVisitDTO
    ) =>
      ipcRenderer.invoke("visits:update", data),

    delete: (id: string) =>
      ipcRenderer.invoke("visits:delete", id),

    upcoming: (limit?: number) =>
      ipcRenderer.invoke("visits:upcoming", limit),

    getAlerts: (
      options?: import("../main/application/use-cases/GetVisitAlerts")
        .GetVisitAlertsOptions
    ) =>
      ipcRenderer.invoke("visits:get-alerts", options),

    checkReminders: () =>
      ipcRenderer.invoke("visits:check-reminders"),

    dismissReminder: (data: {
      visitId: string;
      stage: import("../main/domain/entities/VisitReminder").VisitReminderStage;
    }) =>
      ipcRenderer.invoke("visits:dismiss-reminder", data),
  },

  notifications: {
    list: () => ipcRenderer.invoke("notifications:list"),
    markRead: (id: string) => ipcRenderer.invoke("notifications:mark-read", id),
    markAllRead: () => ipcRenderer.invoke("notifications:mark-all-read"),
    delete: (id: string) => ipcRenderer.invoke("notifications:delete", id),
    clear: () => ipcRenderer.invoke("notifications:clear"),
    open: (id: string) => ipcRenderer.invoke("notifications:open", id),
    onChanged: (callback: () => void) => {
      const subscription = () => callback();
      ipcRenderer.on("notifications:changed", subscription);
      return () => ipcRenderer.removeListener("notifications:changed", subscription);
    },
    onNativeUnavailable: (callback: () => void) => {
      const subscription = () => callback();
      ipcRenderer.on("notifications:native-unavailable", subscription);
      return () => ipcRenderer.removeListener("notifications:native-unavailable", subscription);
    },
  },

  overdue: {
    check: (options?: import("../main/application/use-cases/CheckOverdueRents").CheckOverdueRentsOptions) =>
      ipcRenderer.invoke("overdue:check", options),
    triggerAlerts: (options?: import("../main/application/use-cases/TriggerOverdueAlerts").TriggerOverdueAlertsInput) =>
      ipcRenderer.invoke("overdue:trigger-alerts", options),
    settleDebt: (input: import("../main/application/use-cases/SettleOverdueDebt").SettleOverdueDebtInput) =>
      ipcRenderer.invoke("overdue:settle-debt", input),
    listNotifications: (filter?: import("../main/domain/repositories/IOverdueNotificationRepository").OverdueNotificationFilter) =>
      ipcRenderer.invoke("overdue:list-notifications", filter),
  },

  repasses: {
    getReport: (
      params: import("../main/application/use-cases/GetOwnerPayoutReport").GetOwnerPayoutReportInput
    ) =>
      ipcRenderer.invoke("owners:get-payout-report", params),

    generatePdf: (
      params: import("../main/application/use-cases/GetOwnerPayoutReport").GetOwnerPayoutReportInput
    ) =>
      ipcRenderer.invoke("owners:generate-payout-pdf", params),

    exportPdf: (
      params: import("../main/ipc/contacts/contacts.ipc").ExportOwnerPayoutPdfParams
    ) =>
      ipcRenderer.invoke("owners:export-payout-pdf", params),
  },

  financialReports: {
    preview: (
      params: import("../main/application/use-cases/GetFinancialReport").GetFinancialReportInput
    ) => ipcRenderer.invoke("finance:report-preview", params),
    exportPdf: (
      params: import("../main/ipc/contacts/contacts.ipc").ExportFinancialReportParams
    ) => ipcRenderer.invoke("finance:report-export", params),
  },

  lateFee: {
    calculate: (data: { originalAmount: number; dueDate: string | Date; calculationDate?: string | Date }) =>
      ipcRenderer.invoke("late-fee:calculate", data),
  },
});
import { IOwnerRepository } from "../../domain/repositories/IOwnerRepository";
import { IPropertyRepository } from "../../domain/repositories/IPropertyRepository";
import { IPropertyHistoryRepository } from "../../domain/repositories/IPropertyHistoryRepository";
import { IClientRepository } from "../../domain/repositories/IClientRepository";
import { IFinancialRepository } from "../../domain/repositories/IFinancialRepository";
import { OwnerPayoutReport, OwnerPayoutItem } from "../../domain/entities/OwnerPayoutReport";

const DEFAULT_ADMIN_FEE_BASIS_POINTS = 1_000; // 10%

function calculateFeeCents(amountCents: number, feeBasisPoints: number): number {
  const safeAmountCents = Number.isFinite(amountCents) ? Math.round(amountCents) : 0;
  const safeFeeBasisPoints = Number.isFinite(feeBasisPoints) ? Math.round(feeBasisPoints) : 0;
  return Number((BigInt(safeAmountCents) * BigInt(safeFeeBasisPoints) + 5_000n) / 10_000n);
}

function parseMonthYearFromString(raw: string): { month: number; year: number } | null {
  const ref = raw.trim();
  if (!ref) return null;

  let month: number;
  let year: number;
  const slashMatch = ref.match(/^(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    month = parseInt(slashMatch[1], 10);
    year = parseInt(slashMatch[2], 10);
  } else {
    const dashMatch = ref.match(/^(\d{4})[-/](\d{1,2})$/);
    if (!dashMatch) return null;
    year = parseInt(dashMatch[1], 10);
    month = parseInt(dashMatch[2], 10);
  }

  if (month < 1 || month > 12 || year < 1900 || year > 2200) {
    return null;
  }
  return { month, year };
}

export interface GetOwnerPayoutReportInput {
  ownerId: string;
  propertyId?: string;
  referenceMonth?: string; // Formatos: "MM/YYYY", "M/YYYY", "YYYY-MM"
  month?: number;          // 1 a 12
  year?: number;           // Ex: 2026
  adminFeePercent?: number; // Padrão: 10%
  currentTimestamp?: number;
}

/**
 * Caso de uso: Gerar/Consolidar Relatório Mensal de Repasse ao Proprietário (HU-16 / RF18).
 * Consolida os pagamentos recebidos dos locatários para os imóveis de um proprietário em uma competência,
 * desconta a taxa de administração e apura o valor líquido de repasse.
 */
export class GetOwnerPayoutReport {
  constructor(
    private ownerRepository: IOwnerRepository,
    private propertyRepository: IPropertyRepository,
    private historyRepository: IPropertyHistoryRepository,
    private clientRepository?: IClientRepository,
    private financialRepository?: IFinancialRepository,
  ) {}

  async execute(input: GetOwnerPayoutReportInput): Promise<OwnerPayoutReport> {
    if (!input || typeof input !== "object") {
      throw new Error("Os parâmetros do relatório de repasse são obrigatórios.");
    }

    const ownerId = typeof input.ownerId === "string" ? input.ownerId.trim() : "";
    if (!ownerId) {
      throw new Error("O identificador do proprietário (ownerId) é obrigatório.");
    }

    if (
      input.currentTimestamp !== undefined
      && (typeof input.currentTimestamp !== "number"
        || !Number.isFinite(input.currentTimestamp)
        || input.currentTimestamp < 0)
    ) {
      throw new Error("O timestamp de referência informado é inválido.");
    }

    const owner = await this.ownerRepository.findById(ownerId);
    if (!owner) {
      throw new Error(`Proprietário com id "${ownerId}" não encontrado.`);
    }

    let feePercent: number;
    let feeBasisPoints: number;
    if (input.adminFeePercent !== undefined) {
      if (
        typeof input.adminFeePercent !== "number"
        || !Number.isFinite(input.adminFeePercent)
        || input.adminFeePercent < 0
        || input.adminFeePercent > 100
      ) {
        throw new Error("A taxa de administração deve ser um número válido entre 0% e 100%.");
      }
      feePercent = input.adminFeePercent;
      feeBasisPoints = Math.round(feePercent * 100);
    } else if (this.financialRepository) {
      const settings = await this.financialRepository.getGlobalSettings();
      feeBasisPoints = settings.adminFeeBasisPoints;
      feePercent = feeBasisPoints / 100;
    } else {
      feeBasisPoints = DEFAULT_ADMIN_FEE_BASIS_POINTS;
      feePercent = feeBasisPoints / 100;
    }

    // Resolver mês e ano
    const { month, year, normalizedReferenceMonth, monthStart, monthEnd } = this.parseReferenceMonth(input);

    // Buscar todos os imóveis pertencentes ao proprietário
    const allProperties = await this.propertyRepository.findAll();
    const ownerProperties = allProperties.filter(
      (property) => property.ownerId === ownerId && (!input.propertyId || property.id === input.propertyId),
    );
    if (input.propertyId && ownerProperties.length === 0) {
      throw new Error("O imóvel selecionado não pertence ao proprietário informado.");
    }

    const items: OwnerPayoutItem[] = [];
    let totalGrossCents = 0;
    let totalAdminFeeCents = 0;
    let totalNetCents = 0;

    for (const property of ownerProperties) {
      const history = await this.historyRepository.findByPropertyId(property.id);

      // Pagamentos efetivamente recebidos (não estornados) dentro da competência mensal
      const matchedPayments = history.payments.filter((payment) => {
        if (payment.reversedAt != null) return false;
        if (typeof payment.referenceMonth === "string" && payment.referenceMonth.trim()) {
          const parsedPaymentRef = parseMonthYearFromString(payment.referenceMonth);
          if (parsedPaymentRef) {
            const normalizedPaymentRef = `${String(parsedPaymentRef.month).padStart(2, "0")}/${parsedPaymentRef.year}`;
            return normalizedPaymentRef === normalizedReferenceMonth;
          }
        }

        // Checagem 1: timestamp do pagamento dentro do mês de referência
        const paidAtDate = new Date(payment.paidAt);
        const inTimestampRange =
          (paidAtDate.getUTCFullYear() === year && paidAtDate.getUTCMonth() + 1 === month) ||
          (payment.paidAt >= monthStart && payment.paidAt <= monthEnd);

        // Checagem 2: descrição menciona explicitamente a competência de referência
        const desc = (payment.description || "").toLowerCase();
        const refNormalized = normalizedReferenceMonth.toLowerCase();
        const shortYear = String(year).slice(-2);
        const hasExplicitRef =
          desc.includes(refNormalized) ||
          desc.includes(`${month}/${year}`) ||
          desc.includes(`${month}/${shortYear}`) ||
          desc.includes(`${String(month).padStart(2, "0")}/${shortYear}`) ||
          this.matchesMonthNameInPortuguese(desc, month, year);

        return inTimestampRange || hasExplicitRef;
      });

      for (const payment of matchedPayments) {
        // Encontrar contrato vinculado
        const contract =
          history.contracts.find((c) => c.id === payment.contractId) ??
          history.contracts.find((c) => c.propertyId === property.id && c.status === "ACTIVE") ??
          history.contracts[0] ??
          null;

        let tenantName = "Locatário";
        const tenantId = contract ? contract.tenantId : null;

        if (tenantId && this.clientRepository) {
          const client = await this.clientRepository.findById(tenantId);
          if (client) {
            tenantName = client.name;
          }
        }

        const grossCents = Math.round(payment.amountCents ?? Math.round(payment.amount * 100));
        const feeBaseCents = Math.round(payment.rentAmountCents ?? payment.principalAmountCents ?? grossCents);
        const adminFeeCents = calculateFeeCents(feeBaseCents, feeBasisPoints);
        const netCents = grossCents - adminFeeCents;

        totalGrossCents += grossCents;
        totalAdminFeeCents += adminFeeCents;
        totalNetCents += netCents;

        items.push({
          paymentId: payment.id,
          propertyId: property.id,
          propertyTitle: property.title,
          propertyAddress: property.address,
          contractId: contract ? contract.id : null,
          contractReference: contract ? contract.reference : `LOC-${property.id.slice(0, 5)}`,
          tenantId,
          tenantName,
          paidAt: payment.paidAt,
          description: payment.description,
          grossAmount: grossCents / 100,
          adminFeePercent: feePercent,
          adminFeeAmount: adminFeeCents / 100,
          netAmount: netCents / 100,
        });
      }
    }

    // Ordenar itens por data de pagamento
    items.sort((a, b) => b.paidAt - a.paidAt);

    const totalGrossAmount = totalGrossCents / 100;
    const totalAdminFeeAmount = totalAdminFeeCents / 100;
    const totalNetAmount = totalNetCents / 100;

    const issuedAt = input.currentTimestamp ?? Date.now();

    return {
      id: `repasse-${owner.id}-${year}-${String(month).padStart(2, "0")}`,
      owner: {
        id: owner.id,
        name: owner.name,
        cpfCnpj: owner.cpfCnpj ?? null,
        phone: owner.phone ?? null,
        email: owner.email ?? null,
      },
      referenceMonth: normalizedReferenceMonth,
      year,
      month,
      issuedAt,
      adminFeePercent: feePercent,
      totalPropertiesCount: ownerProperties.length,
      totalPaymentsCount: items.length,
      totalGrossAmount,
      totalAdminFeeAmount,
      totalNetAmount,
      items,
    };
  }

  private parseReferenceMonth(input: GetOwnerPayoutReportInput): {
    month: number;
    year: number;
    normalizedReferenceMonth: string;
    monthStart: number;
    monthEnd: number;
  } {
    let month: number | undefined = input.month;
    let year: number | undefined = input.year;

    if (input.referenceMonth !== undefined && input.referenceMonth !== null) {
      if (typeof input.referenceMonth !== "string") {
        throw new Error("Competência de referência inválida. Use o formato MM/YYYY ou YYYY-MM.");
      }
      const ref = input.referenceMonth.trim();
      if (ref.length > 0) {
        const parsed = parseMonthYearFromString(ref);
        if (!parsed) {
          throw new Error(`Competência de referência inválida: "${ref}". Use o formato MM/YYYY ou YYYY-MM.`);
        }
        month = parsed.month;
        year = parsed.year;
      }
    }

    if (month === undefined || year === undefined) {
      const refDate = new Date(input.currentTimestamp ?? Date.now());
      if (month === undefined) month = refDate.getUTCMonth() + 1;
      if (year === undefined) year = refDate.getUTCFullYear();
    }

    if (typeof month !== "number" || !Number.isInteger(month) || month < 1 || month > 12) {
      throw new Error(`Mês de referência inválido: ${month}. O mês deve estar entre 1 e 12.`);
    }

    if (typeof year !== "number" || !Number.isInteger(year) || year < 1900 || year > 2200) {
      throw new Error(`Ano de referência inválido: ${year}.`);
    }

    const normalizedReferenceMonth = `${String(month).padStart(2, "0")}/${year}`;
    const monthStart = Date.UTC(year, month - 1, 1, 0, 0, 0, 0);
    const monthEnd = Date.UTC(year, month, 0, 23, 59, 59, 999);

    return { month, year, normalizedReferenceMonth, monthStart, monthEnd };
  }

  private matchesMonthNameInPortuguese(desc: string, month: number, year: number): boolean {
    const monthNames = [
      ["janeiro", "jan"],
      ["fevereiro", "fev"],
      ["marco", "março", "mar"],
      ["abril", "abr"],
      ["maio", "mai"],
      ["junho", "jun"],
      ["julho", "jul"],
      ["agosto", "ago"],
      ["setembro", "set"],
      ["outubro", "out"],
      ["novembro", "nov"],
      ["dezembro", "dez"],
    ];
    const names = monthNames[month - 1] || [];
    const hasMonth = names.some((n) => desc.includes(n));
    const hasYear = desc.includes(String(year)) || desc.includes(String(year).slice(-2));
    return hasMonth && hasYear;
  }
}

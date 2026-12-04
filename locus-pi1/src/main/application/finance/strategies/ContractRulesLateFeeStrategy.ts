import {
  DEFAULT_FINANCIAL_LATE_RULES,
  FinancialCharges,
  FinancialInstallment,
  FinancialLateRules,
  calcularEncargos,
} from "../../../domain/entities/FinancialCharges";
import { ContractFinancialSettings } from "../../../domain/entities/FinancialSettings";
import { ILateFeeStrategy, LateFeeStrategyContext } from "../../../domain/entities/ILateFeeStrategy";

export class ContractRulesLateFeeStrategy implements ILateFeeStrategy {
  readonly name = "contract-rules";

  constructor(
    private readonly contractSettings: ContractFinancialSettings | null,
    private readonly fallbackRules: FinancialLateRules = DEFAULT_FINANCIAL_LATE_RULES,
  ) {}

  calculate(installment: FinancialInstallment, context: LateFeeStrategyContext): FinancialCharges {
    const effectiveRules: FinancialLateRules =
      this.contractSettings && this.contractSettings.useOwnRules
        ? {
            graceDays: this.contractSettings.graceDays,
            fineRateBasisPoints: this.contractSettings.fineRateBasisPoints,
            monthlyInterestBasisPoints: this.contractSettings.monthlyInterestBasisPoints,
          }
        : (context.rules ?? this.fallbackRules);

    return calcularEncargos(installment, effectiveRules, context.calculationDate);
  }
}
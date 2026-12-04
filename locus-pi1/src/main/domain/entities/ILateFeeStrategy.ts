import { FinancialCharges, FinancialInstallment, FinancialLateRules } from "./FinancialCharges";

export interface LateFeeStrategyContext {
  rules: FinancialLateRules;
  calculationDate: string | number | Date;
}

export interface ILateFeeStrategy {
  readonly name: string;
  calculate(installment: FinancialInstallment, context: LateFeeStrategyContext): FinancialCharges;
}